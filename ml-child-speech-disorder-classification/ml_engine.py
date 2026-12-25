"""
Aprixia Clinical CAS Machine Learning & Acoustic Analysis Engine
Shared core module for both FastAPI backend and Streamlit interactive viewer.
Preserves 100% of the trained model architecture, openSMILE eGeMAPSv02 functionals,
HuBERT Layer 9 contextual representations, and TD reference baselines.
"""

import io
import os
import tempfile
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import librosa
import numpy as np
import opensmile
import pandas as pd
import torch
from scipy import signal
from transformers import AutoFeatureExtractor, HubertModel

BASE_DIR = Path(__file__).parent.resolve()

# Design 4th-order Butterworth High-Pass Filter at 80 Hz (eliminates MEMS I2S sub-audible rumble)
SOS_HP_80HZ = signal.butter(4, 80, 'hp', fs=16000, output='sos')

# Thread lock to guarantee serial inference across async requests
INFERENCE_LOCK = threading.Lock()


class CASMLEngine:
    _instance: Optional["CASMLEngine"] = None
    _init_lock = threading.Lock()

    def __init__(self, base_dir: Optional[Path] = None):
        self.base_dir = base_dir or BASE_DIR
        self._load_artifacts()
        self._load_hubert()
        self._load_opensmile()

    @classmethod
    def get_instance(cls, base_dir: Optional[Path] = None) -> "CASMLEngine":
        if cls._instance is None:
            with cls._init_lock:
                if cls._instance is None:
                    cls._instance = cls(base_dir=base_dir)
        return cls._instance

    def _load_artifacts(self):
        """Loads scikit-learn classifier, scaler, feature columns and TD baselines."""
        self.classifier = joblib.load(self.base_dir / "cas_classifier.joblib")
        self.scaler = joblib.load(self.base_dir / "cas_scaler.joblib")
        self.feature_cols = joblib.load(self.base_dir / "cas_feature_cols.joblib")
        self.td_mean = joblib.load(self.base_dir / "td_mean_egemaps.joblib")
        self.td_std = joblib.load(self.base_dir / "td_std_egemaps.joblib")
        self.td_baselines = joblib.load(self.base_dir / "td_baselines.joblib")
        self.clean_dimensions = joblib.load(self.base_dir / "clean_dimensions.joblib")

    def _load_hubert(self):
        """Loads HuggingFace HuBERT-Base-LS960 acoustic backbone in evaluation mode."""
        self.feature_extractor = AutoFeatureExtractor.from_pretrained("facebook/hubert-base-ls960")
        self.hubert_model = HubertModel.from_pretrained("facebook/hubert-base-ls960")
        self.hubert_model.eval()

    def _load_opensmile(self):
        """Initializes openSMILE with eGeMAPSv02 functionals."""
        self.smile = opensmile.Smile(
            feature_set=opensmile.FeatureSet.eGeMAPSv02,
            feature_level=opensmile.FeatureLevel.Functionals
        )

    def extract_audio_features_and_predict(
        self, audio_bytes: bytes, file_name: str
    ) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
        """
        Performs deterministic, empirical acoustic and neuromotor feature extraction:
        1. 88 eGeMAPSv02 acoustic functionals via openSMILE.
        2. 768-dim HuBERT Layer 9 contextual representation.
        3. Scaled alignment with cas_feature_cols.
        4. Calibrated probability prediction.
        """
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        try:
            audio, sr = librosa.load(tmp_path, sr=16000, mono=True)
            duration = float(len(audio) / sr)

            if duration < 0.2:
                return None, "Recording is too short (< 200ms) for reliable analysis."

            # Check for dead silence / flatline signal
            if float(np.std(audio)) < 1e-4:
                return None, "Audio recording contains no audible speech signal."

            # -----------------------------------------------------------------
            # ROBUST ACOUSTIC CONDITIONING & LEADING/TRAILING SILENCE TRIMMING
            # Isolates genuine speech to prevent room silence and rumble from diluting embeddings
            # -----------------------------------------------------------------
            # 1. High-Pass Filter at 80 Hz: Eliminates sub-audible I2S DC drift / infrasonic rumble (< 50 Hz)
            audio_hp = signal.sosfilt(SOS_HP_80HZ, audio)

            # 2. DC bias cancellation (eliminates residual offset)
            audio_proc = audio_hp - np.mean(audio_hp)

            # 3. Trim leading/trailing ambient silence while strictly preserving internal pauses
            trimmed, _ = librosa.effects.trim(audio_proc, top_db=25)
            if len(trimmed) >= int(0.2 * sr):
                audio_proc = trimmed

            # 4. Integrated RMS Loudness Calibration (target -20 dBFS ~ 0.05 RMS)
            cur_rms = float(np.sqrt(np.mean(audio_proc ** 2)))
            if cur_rms > 0:
                audio_proc = audio_proc * (0.05 / cur_rms)
                max_amp = float(np.max(np.abs(audio_proc)))
                if max_amp > 0.98:
                    audio_proc = audio_proc * (0.98 / max_amp)

            with INFERENCE_LOCK:
                # 1. openSMILE 88 eGeMAPS functionals on conditioned speech
                ege_df = self.smile.process_signal(audio_proc, sr).reset_index(drop=True)

                # 2. HuBERT Layer 9 contextual embedding on conditioned speech
                inputs = self.feature_extractor(audio_proc, sampling_rate=16000, return_tensors="pt", padding=True)
                with torch.no_grad():
                    outputs = self.hubert_model(inputs.input_values, output_hidden_states=True)
                h_l9 = outputs.hidden_states[9].squeeze(0).mean(dim=0).cpu().numpy()

                # 3. Assemble unified 856-feature vector matching training columns
                row = {col: ege_df[col].values[0] for col in ege_df.columns}
                for d in range(768):
                    row[f"hubert_L9_{d}"] = float(h_l9[d])

                X = np.array([[row[col] for col in self.feature_cols]])
                X_scaled = np.clip(self.scaler.transform(X), -5.0, 5.0)

                # 4. Predict calibrated probability
                prob = float(self.classifier.predict_proba(X_scaled)[0, 1]) * 100.0

            return {
                "file_name": file_name,
                "duration": duration,
                "score": prob,
                "audio": audio,
                "sr": sr,
                "ege_df": ege_df
            }, None

        except Exception as e:
            return None, str(e)
        finally:
            if os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except Exception:
                    pass

    def calculate_speech_profile(self, child_ege_df: pd.DataFrame) -> Dict[str, Dict[str, float]]:
        """
        Computes absolute Z-score deviations from the Typically Developing (TD) reference group.
        Matches exact calculation: child_z_abs = ((child_ege_df - td_mean) / td_std).abs()
        """
        td_std_safe = self.td_std.clip(lower=1e-6)
        child_z_abs = ((child_ege_df - self.td_mean) / td_std_safe).abs()
        test_profiles = {}
        for dim, subgroups in self.clean_dimensions.items():
            subgroup_scores = {}
            for subgroup, features in subgroups.items():
                avail = [f for f in features if f in child_z_abs.columns]
                if avail:
                    val = float(child_z_abs[avail].mean(axis=1).values[0])
                    subgroup_scores[subgroup] = val if np.isfinite(val) else 0.0
            test_profiles[dim] = subgroup_scores
        return test_profiles

    def generate_audio_analysis_payload(
        self, audio_sig: np.ndarray, sr: int, ege_df: Optional[pd.DataFrame] = None
    ) -> Dict[str, Any]:
        """
        Generates waveform time-series, log Mel-spectrogram, pitch contour (F0),
        and clinical acoustic metrics for the Audio Analysis Laboratory.
        """
        duration = float(len(audio_sig) / sr)

        # 1. Downsample waveform for snappy responsive interactive plotting
        time_axis = np.linspace(0, duration, len(audio_sig))
        step = max(1, int(np.ceil(len(audio_sig) / 2000.0)))
        time_ds = [float(t) for t in time_axis[::step]]
        audio_ds = [float(s) for s in audio_sig[::step]]

        # 2. Compute 64-band Log Mel-spectrogram
        mel_spec = librosa.feature.melspectrogram(
            y=audio_sig, sr=sr, n_mels=64, fmax=8000
        )
        mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)

        # Prepare Mel times and frequencies
        mel_times = [float(t) for t in np.linspace(0, duration, mel_spec_db.shape[1])]
        mel_freqs = [float(f) for f in np.linspace(0, 8000, mel_spec_db.shape[0])]
        # Convert 2D numpy array to list of lists for JSON serialization
        mel_matrix = [[float(v) for v in row] for row in mel_spec_db]

        # 3. Compute Pitch Contour (F0) using librosa pyin on high-passed speech (eliminates 60 Hz room rumble lock)
        f0_times = []
        f0_values = []
        f0_voiced_hz = np.array([], dtype=np.float64)
        try:
            audio_hp_for_f0 = signal.sosfilt(SOS_HP_80HZ, audio_sig)
            f0, voiced_flag, _ = librosa.pyin(
                audio_hp_for_f0, fmin=80, fmax=550, sr=sr, frame_length=1024
            )
            f0_t = librosa.times_like(f0, sr=sr)
            # Filter out silent frames where RMS energy is negligible
            frame_rms = librosa.feature.rms(y=audio_hp_for_f0, frame_length=1024, hop_length=256)[0]
            min_len = min(len(f0), len(frame_rms))
            f0_clean = f0[:min_len].copy()
            f0_t = f0_t[:min_len]
            energy_thresh = max(1e-4, float(np.max(frame_rms)) * 0.08)
            f0_clean[frame_rms[:min_len] < energy_thresh] = np.nan
            f0_voiced_hz = f0_clean[np.isfinite(f0_clean)]
            # Step downsample pitch contour to match time density
            pitch_step = max(1, int(np.ceil(len(f0_clean) / 1000.0)))
            f0_times = [float(t) for t in f0_t[::pitch_step]]
            # Replace NaNs with None for JSON-safe representation
            f0_values = [
                float(val) if not np.isnan(val) and val is not None else None
                for val in f0_clean[::pitch_step]
            ]
        except Exception:
            # Fallback if pyin encounters zero energy
            f0_times = [float(t) for t in np.linspace(0, duration, 200)]
            f0_values = [None for _ in f0_times]

        # 4. Extract Acoustic Feature Inspection Card values from eGeMAPS
        acoustic_features = {}
        if ege_df is not None and not ege_df.empty:
            # Helper to safely read and round eGeMAPS columns
            def get_col(col_name: str, decimals: int = 2) -> Optional[float]:
                if col_name in ege_df.columns:
                    val = ege_df[col_name].values[0]
                    if val is not None and np.isfinite(val):
                        return round(float(val), decimals)
                return None

            # Convert eGeMAPSv02 F0 semitones above 27.5 Hz into true Hz (f = 27.5 * 2^(st/12))
            f0_st_mean = get_col("F0semitoneFrom27.5Hz_sma3nz_amean", 4)
            f0_mean_hz = round(float(27.5 * (2.0 ** (f0_st_mean / 12.0))), 1) if (f0_st_mean is not None and f0_st_mean > 0) else None
            # True F0 standard deviation in Hz from voiced pyin contour (openSMILE stddevNorm is a dimensionless CV)
            f0_sd_hz: Optional[float] = None
            if f0_voiced_hz.size >= 2:
                f0_sd_hz = round(float(np.std(f0_voiced_hz)), 1)
            elif f0_mean_hz is not None:
                f0_st_cv = get_col("F0semitoneFrom27.5Hz_sma3nz_stddevNorm", 4)
                if f0_st_cv is not None and f0_st_mean is not None:
                    st_sd = f0_st_cv * f0_st_mean
                    f0_sd_hz = round(float(f0_mean_hz * (np.log(2.0) / 12.0) * st_sd), 1)

            # openSMILE jitterLocal_sma3nz_amean is a ratio (0.015 = 1.50%), convert to percentage
            jitter_ratio = get_col("jitterLocal_sma3nz_amean", 6)
            jitter_pct = round(jitter_ratio * 100.0, 2) if jitter_ratio is not None else None

            acoustic_features = {
                "f0_mean_hz": f0_mean_hz,
                "f0_sd_hz": f0_sd_hz,
                "jitter_pct": jitter_pct,
                "shimmer_db": get_col("shimmerLocaldB_sma3nz_amean", 3),
                "hnr_db": get_col("HNRdBACF_sma3nz_amean", 2),
                "f1_mean_hz": get_col("F1frequency_sma3nz_amean", 1),
                "f2_mean_hz": get_col("F2frequency_sma3nz_amean", 1),
            }

        return {
            "duration": duration,
            "sample_rate": sr,
            "waveform": {
                "time": time_ds,
                "amplitude": audio_ds,
                "total_samples": len(audio_sig)
            },
            "spectrogram": {
                "times": mel_times,
                "frequencies": mel_freqs,
                "db_matrix": mel_matrix,
                "n_mels": 64,
                "fmax": 8000
            },
            "pitch_contour": {
                "times": f0_times,
                "f0_hz": f0_values
            },
            "acoustic_features": acoustic_features
        }


# Global helper functions matching original signatures for backward compatibility
def load_cas_artifacts():
    engine = CASMLEngine.get_instance()
    return (
        engine.classifier,
        engine.scaler,
        engine.feature_cols,
        engine.td_mean,
        engine.td_std,
        engine.td_baselines,
        engine.clean_dimensions,
    )


def load_hubert_model():
    engine = CASMLEngine.get_instance()
    return engine.feature_extractor, engine.hubert_model


def load_opensmile():
    engine = CASMLEngine.get_instance()
    return engine.smile


def extract_audio_features_and_predict(audio_bytes: bytes, file_name: str):
    engine = CASMLEngine.get_instance()
    return engine.extract_audio_features_and_predict(audio_bytes, file_name)


def calculate_speech_profile(child_ege_df, td_mean_s, td_std_s, dimensions_dict):
    engine = CASMLEngine.get_instance()
    return engine.calculate_speech_profile(child_ege_df)


def calculate_aggregate_metrics(scores: List[float]) -> Dict[str, Any]:
    """
    Computes exact statistical aggregation across evaluated utterances
    and maps them to clinical screening risk classifications.
    """
    if not scores:
        return {
            "mean_score": 0.0,
            "median_score": 0.0,
            "min_score": 0.0,
            "max_score": 0.0,
            "token_inconsistency": 0.0,
            "n_utterances": 0,
            "risk_label": "No Data",
            "action_text": "Awaiting audio input"
        }

    mean_score = float(np.mean(scores))
    median_score = float(np.median(scores))
    min_score = float(np.min(scores))
    max_score = float(np.max(scores))
    n_utterances = len(scores)
    token_inconsistency = float(np.std(scores)) if n_utterances > 1 else 0.0

    if mean_score >= 65.0:
        risk_label = "Elevated Speech Disorder Risk"
        action_text = "Comprehensive Pediatric Speech Evaluation (SLP) Recommended"
    elif mean_score >= 40.0:
        risk_label = "Borderline / Monitoring Needed"
        action_text = "Active Clinical Monitoring & Re-Screening Advised"
    else:
        risk_label = "Low Risk / Typical Speech Development"
        action_text = "Acoustic Parameters Consistent with Typical Pediatric Norms"

    return {
        "mean_score": round(mean_score, 2),
        "median_score": round(median_score, 2),
        "min_score": round(min_score, 2),
        "max_score": round(max_score, 2),
        "token_inconsistency": round(token_inconsistency, 2),
        "n_utterances": n_utterances,
        "risk_label": risk_label,
        "action_text": action_text
    }
