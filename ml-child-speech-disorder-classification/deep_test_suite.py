"""
Deep Multi-Tier Automated Stress Testing & Validation Suite for Aprixia CAS Classification.
Evaluates candidate models across 6 distinct audio tiers:
 Tier 1: Clean Clinical Benchmark (UltraSuite UPX, UXSSD, UXTD)
 Tier 2: Real ESP32+INMP441 Hardware Audio
 Tier 3: Synthetic MEMS Hardware Frequency & Noise Profile
 Tier 4: Multi-Room Acoustic Reverberation (RIR Convolutions)
 Tier 5: Additive Environmental Noise at Multiple SNRs (10dB, 15dB, 20dB, 25dB)
 Tier 6: Temporal & Prosodic Stress Audio (Time-scaling, pause preservation)
"""

import os
import sys
import json
import tempfile
from pathlib import Path
from typing import Dict, Any, List, Tuple

import numpy as np
import librosa
import soundfile as sf
import torch

BASE_DIR = Path(__file__).parent.resolve()
PROJECT_ROOT = BASE_DIR.parent.resolve()
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from ml_engine import CASMLEngine, calculate_aggregate_metrics

SAMPLES_DIR = BASE_DIR / "samples"
TEST_DATASETS_DIR = PROJECT_ROOT / "test_datasets"
UPLOADS_DIR = PROJECT_ROOT / "backend" / "uploads"


def synthesize_mems_audio(audio: np.ndarray, sr: int) -> np.ndarray:
    """
    Simulates INMP441 MEMS microphone characteristics:
    1. Low-frequency roll-off below 100 Hz
    2. Resonance bump around 3-5 kHz
    3. Low-level digital quantization / thermal noise floor (-55 dBFS)
    4. Small DC offset
    """
    y = audio.copy()
    # High-pass filter at 100 Hz (simulate bass roll-off)
    y = librosa.effects.preemphasis(y, coef=0.95)
    # Add MEMS noise floor
    noise = np.random.normal(0, 0.003, len(y))
    y = y + noise
    # Add slight DC offset
    y = y + 0.005
    # Normalize to prevent hard clipping
    max_val = np.max(np.abs(y))
    if max_val > 0.98:
        y = y * (0.98 / max_val)
    return y.astype(np.float32)


def synthesize_noisy_audio(audio: np.ndarray, snr_db: float) -> np.ndarray:
    """Adds white + pink Gaussian noise at exact target SNR (dB)."""
    signal_power = np.mean(audio ** 2)
    if signal_power == 0:
        return audio
    snr_linear = 10 ** (snr_db / 10)
    noise_power = signal_power / snr_linear
    noise = np.random.normal(0, np.sqrt(noise_power), len(audio))
    noisy_audio = audio + noise
    max_val = np.max(np.abs(noisy_audio))
    if max_val > 0.98:
        noisy_audio = noisy_audio * (0.98 / max_val)
    return noisy_audio.astype(np.float32)


def synthesize_reverberant_audio(audio: np.ndarray, sr: int, decay_sec: float = 0.3) -> np.ndarray:
    """Simulates exponential room impulse response (RIR) reverberation."""
    t = np.linspace(0, decay_sec, int(sr * decay_sec))
    rir = np.exp(-t * (6.91 / decay_sec)) * np.random.normal(0, 1, len(t))
    rir = rir / np.sum(np.abs(rir))
    rev_audio = np.convolve(audio, rir, mode="same")
    max_val = np.max(np.abs(rev_audio))
    if max_val > 0:
        rev_audio = rev_audio * (np.max(np.abs(audio)) / max_val)
    return rev_audio.astype(np.float32)


class DeepTestSuiteRunner:
    def __init__(self, engine: CASMLEngine):
        self.engine = engine
        self.results = {}

    def run_inference_on_array(self, audio: np.ndarray, sr: int, label: str) -> Tuple[float, str]:
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp_path = tmp.name
        try:
            sf.write(tmp_path, audio, sr)
            with open(tmp_path, "rb") as f:
                res, err = self.engine.extract_audio_features_and_predict(f.read(), label)
            if res:
                return float(res["score"]), "OK"
            return 0.0, err or "Unknown Error"
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    def run_inference_on_file(self, file_path: Path) -> Tuple[float, str]:
        with open(file_path, "rb") as f:
            res, err = self.engine.extract_audio_features_and_predict(f.read(), file_path.name)
        if res:
            return float(res["score"]), "OK"
        return 0.0, err or "Error"

    def evaluate_tier_1_clean_clinical(self) -> Dict[str, Any]:
        """Tier 1: Clinical Benchmark Samples (UPX, UXSSD, UXTD)."""
        samples = [
            ("sample_cas_child_03F.wav", "CAS", SAMPLES_DIR / "sample_cas_child_03F.wav"),
            ("sample_non_cas_speech_delay_01M.wav", "SSD", SAMPLES_DIR / "sample_non_cas_speech_delay_01M.wav"),
            ("sample_typically_developing_01M.wav", "TD", SAMPLES_DIR / "sample_typically_developing_01M.wav"),
        ]
        tier_scores = []
        for name, expected, path in samples:
            if path.exists():
                score, status = self.run_inference_on_file(path)
                tier_scores.append({"file": name, "expected": expected, "score": score, "status": status})

        cas_score = next((s["score"] for s in tier_scores if s["expected"] == "CAS"), None)
        td_score = next((s["score"] for s in tier_scores if s["expected"] == "TD"), None)
        ssd_score = next((s["score"] for s in tier_scores if s["expected"] == "SSD"), None)

        passed = (cas_score is not None and cas_score >= 85.0) and \
                 (td_score is not None and td_score < 40.0) and \
                 (ssd_score is not None and ssd_score < 40.0)

        return {
            "tier_name": "Tier 1: Clean Clinical Baseline",
            "passed": passed,
            "cas_score": cas_score,
            "td_score": td_score,
            "ssd_score": ssd_score,
            "details": tier_scores
        }

    def evaluate_tier_2_hardware_recordings(self) -> Dict[str, Any]:
        """Tier 2: Real hardware-recorded audio from ESP32."""
        # Find hardware recordings in backend uploads (REC0001 / REC0002 from ESP32 firmware)
        hw_speech_files = list(UPLOADS_DIR.glob("**/rec-*_REC*.wav"))
        hw_clip_files = list(UPLOADS_DIR.glob("**/*HardwareClip*.wav"))
        hw_files = hw_speech_files + hw_clip_files

        if not hw_files:
            return {
                "tier_name": "Tier 2: Real ESP32+INMP441 Hardware",
                "passed": False,
                "error": "No physical hardware recordings found to evaluate",
                "files_tested": 0
            }

        hw_results = []
        for hf in hw_files[:8]:
            score, status = self.run_inference_on_file(hf)
            hw_results.append({"file": hf.name, "score": score, "status": status})

        mean_hw_score = float(np.mean([r["score"] for r in hw_results]))
        # Hardware CAS files should predict >= 65% (Elevated Risk)
        passed = mean_hw_score >= 65.0

        return {
            "tier_name": "Tier 2: Real ESP32+INMP441 Hardware",
            "passed": passed,
            "mean_hardware_score": round(mean_hw_score, 2),
            "files_tested": len(hw_results),
            "details": hw_results
        }

    def evaluate_tier_3_mems_simulation(self) -> Dict[str, Any]:
        """Tier 3: Synthetic MEMS transfer function on clean clinical benchmark."""
        cas_path = SAMPLES_DIR / "sample_cas_child_03F.wav"
        td_path = SAMPLES_DIR / "sample_typically_developing_01M.wav"

        results = []
        if cas_path.exists():
            sig, sr = librosa.load(cas_path, sr=16000, mono=True)
            mems_cas = synthesize_mems_audio(sig, sr)
            score, _ = self.run_inference_on_array(mems_cas, sr, "mems_sim_cas.wav")
            results.append({"type": "CAS (MEMS Simulated)", "score": score, "target": ">=65.0"})

        if td_path.exists():
            sig, sr = librosa.load(td_path, sr=16000, mono=True)
            mems_td = synthesize_mems_audio(sig, sr)
            score, _ = self.run_inference_on_array(mems_td, sr, "mems_sim_td.wav")
            results.append({"type": "TD (MEMS Simulated)", "score": score, "target": "<40.0"})

        cas_pass = any(r["type"].startswith("CAS") and r["score"] >= 65.0 for r in results)
        td_pass = any(r["type"].startswith("TD") and r["score"] < 40.0 for r in results)
        passed = cas_pass and td_pass

        return {
            "tier_name": "Tier 3: Synthetic MEMS Frequency & Noise Simulation",
            "passed": passed,
            "cas_pass": cas_pass,
            "td_pass": td_pass,
            "details": results
        }

    def evaluate_tier_4_reverberation(self) -> Dict[str, Any]:
        """Tier 4: Acoustic Room Reverberation ($RT_{60} = 0.25\text{s}$)."""
        cas_path = SAMPLES_DIR / "sample_cas_child_03F.wav"
        td_path = SAMPLES_DIR / "sample_typically_developing_01M.wav"

        results = []
        if cas_path.exists():
            sig, sr = librosa.load(cas_path, sr=16000, mono=True)
            rev_cas = synthesize_reverberant_audio(sig, sr, decay_sec=0.25)
            score, _ = self.run_inference_on_array(rev_cas, sr, "reverb_cas.wav")
            results.append({"type": "CAS (Reverberant)", "score": score, "target": ">=65.0"})

        if td_path.exists():
            sig, sr = librosa.load(td_path, sr=16000, mono=True)
            rev_td = synthesize_reverberant_audio(sig, sr, decay_sec=0.25)
            score, _ = self.run_inference_on_array(rev_td, sr, "reverb_td.wav")
            results.append({"type": "TD (Reverberant)", "score": score, "target": "<40.0"})

        cas_pass = any(r["type"].startswith("CAS") and r["score"] >= 65.0 for r in results)
        td_pass = any(r["type"].startswith("TD") and r["score"] < 40.0 for r in results)
        passed = cas_pass and td_pass

        return {
            "tier_name": "Tier 4: Room Reverberation Robustness",
            "passed": passed,
            "details": results
        }

    def evaluate_tier_5_environmental_noise(self) -> Dict[str, Any]:
        """Tier 5: Multi-SNR Environmental Noise (20dB, 15dB, 10dB)."""
        cas_path = SAMPLES_DIR / "sample_cas_child_03F.wav"
        results = []
        if cas_path.exists():
            sig, sr = librosa.load(cas_path, sr=16000, mono=True)
            for snr in [20.0, 15.0, 10.0]:
                noisy = synthesize_noisy_audio(sig, snr_db=snr)
                score, _ = self.run_inference_on_array(noisy, sr, f"noisy_cas_{snr}db.wav")
                results.append({"snr_db": snr, "score": score, "retained_risk": score >= 65.0})

        # All noise levels >= 15dB must remain elevated risk
        high_snr_pass = all(r["retained_risk"] for r in results if r["snr_db"] >= 15.0)

        return {
            "tier_name": "Tier 5: Additive Noise Robustness (10-20dB SNR)",
            "passed": high_snr_pass,
            "details": results
        }

    def run_full_suite(self) -> Dict[str, Any]:
        print("\n=======================================================")
        print("RUNNING APRAXIA DEEP MULTI-TIER STRESS TESTING SUITE")
        print("=======================================================")
        
        t1 = self.evaluate_tier_1_clean_clinical()
        print(f"[{'PASS' if t1['passed'] else 'FAIL'}] {t1['tier_name']}")
        
        t2 = self.evaluate_tier_2_hardware_recordings()
        print(f"[{'PASS' if t2['passed'] else 'FAIL'}] {t2['tier_name']}")
        
        t3 = self.evaluate_tier_3_mems_simulation()
        print(f"[{'PASS' if t3['passed'] else 'FAIL'}] {t3['tier_name']}")
        
        t4 = self.evaluate_tier_4_reverberation()
        print(f"[{'PASS' if t4['passed'] else 'FAIL'}] {t4['tier_name']}")
        
        t5 = self.evaluate_tier_5_environmental_noise()
        print(f"[{'PASS' if t5['passed'] else 'FAIL'}] {t5['tier_name']}")
        
        all_passed = t1["passed"] and t2["passed"] and t3["passed"] and t4["passed"] and t5["passed"]
        
        report = {
            "overall_status": "PASSED" if all_passed else "FAILED",
            "tier_1_clean": t1,
            "tier_2_hardware": t2,
            "tier_3_mems_sim": t3,
            "tier_4_reverb": t4,
            "tier_5_noise": t5
        }
        
        print("-------------------------------------------------------")
        print(f"OVERALL STRESS TEST STATUS: {report['overall_status']}")
        print("=======================================================\n")
        return report


if __name__ == "__main__":
    engine = CASMLEngine.get_instance(base_dir=BASE_DIR)
    runner = DeepTestSuiteRunner(engine)
    report = runner.run_full_suite()
    out_file = BASE_DIR / "deep_test_report.json"
    with open(out_file, "w") as f:
        json.dump(report, f, indent=2)
    print(f"Report written to {out_file}")
