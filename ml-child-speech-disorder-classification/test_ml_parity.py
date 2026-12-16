"""
Automated ML Parity & Clinical Integrity Test Suite for Aprixia Childhood Apraxia of Speech (CAS) Screening.

Empirically verifies:
1. Model Artifact Integrity: dimensions, classes, coefficients, scalers, and TD references.
2. 856-Dimensional Feature Vector: 88 openSMILE eGeMAPSv02 functionals + 768 HuBERT Layer 9 contextual representations.
3. Model Inference Score Parity on Real Clinical Benchmark Audio:
   - sample_cas_child_03F.wav (Confirmed CAS: expected risk > 99.0%, Elevated CAS Risk)
   - sample_non_cas_speech_delay_01M.wav (Speech Sound Delay: expected risk < 1.0%, Low Risk)
   - sample_typically_developing_01M.wav (Typically Developing: expected risk < 1.0%, Low Risk)
4. Acoustic Speech Profile (Radar): 3 clinical domains (Pitch / Prosody, Voice Quality, Vowel Formants).
5. Audio Analysis Payload Generation:
   - Waveform downsampling to <= 2000 points
   - 64-band log-mel spectrogram (0-8000 Hz, power-to-dB, max 0 dB)
   - Pitch contour extraction (librosa.pyin) downsampled to <= 1000 points, JSON-safe
   - Acoustic features summary card
6. Server-side Validation: rejection of recordings < 200ms.
7. Aggregation Metrics: mean, median, min, max, token inconsistency, and clinical thresholds.
8. Streamlit App Syntax & Caption Verification.
"""

import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Dict, List

import joblib
import numpy as np
import soundfile as sf

# Ensure ml-child-speech-disorder-classification is on sys.path
BASE_DIR = Path(__file__).parent.resolve()
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from ml_engine import CASMLEngine, calculate_aggregate_metrics, INFERENCE_LOCK


class TestMLParityAndIntegrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        """Initializes and prewarms CASMLEngine singleton once for all tests."""
        cls.ml_engine = CASMLEngine.get_instance(base_dir=BASE_DIR)
        cls.samples_dir = BASE_DIR / "samples"

    # =========================================================================
    # 1. MODEL ARTIFACT INTEGRITY & 856-DIMENSIONAL FEATURE VECTOR VERIFICATION
    # =========================================================================

    def test_01_model_artifact_files_exist(self):
        """Verify that all 7 required model artifacts exist and have non-zero size."""
        expected_artifacts = [
            "cas_classifier.joblib",
            "cas_scaler.joblib",
            "cas_feature_cols.joblib",
            "clean_dimensions.joblib",
            "td_baselines.joblib",
            "td_mean_egemaps.joblib",
            "td_std_egemaps.joblib",
        ]
        for artifact_name in expected_artifacts:
            artifact_path = BASE_DIR / artifact_name
            self.assertTrue(artifact_path.exists(), f"Missing artifact: {artifact_name}")
            self.assertGreater(artifact_path.stat().st_size, 0, f"Empty artifact: {artifact_name}")

    def test_02_classifier_structure_and_dimensions(self):
        """Verify classifier is trained LogisticRegression with 856 coefficients."""
        clf = joblib.load(BASE_DIR / "cas_classifier.joblib")
        self.assertTrue(hasattr(clf, "predict_proba"), "Classifier must support predict_proba")
        self.assertTrue(hasattr(clf, "coef_"), "Classifier must have coef_ attribute")
        self.assertEqual(clf.coef_.shape, (1, 856), f"Expected coef_ shape (1, 856), got {clf.coef_.shape}")
        self.assertEqual(len(clf.classes_), 2, f"Expected 2 binary classes, got {clf.classes_}")
        self.assertEqual(list(clf.classes_), [0, 1], f"Expected classes [0, 1], got {clf.classes_}")
        self.assertTrue(hasattr(clf, "intercept_"), "Classifier must have intercept_")
        self.assertEqual(len(clf.intercept_), 1, "Expected single intercept scalar")

    def test_03_scaler_structure_and_dimensions(self):
        """Verify scaler is StandardScaler with 856-dimensional mean and scale vectors."""
        scaler = joblib.load(BASE_DIR / "cas_scaler.joblib")
        self.assertTrue(hasattr(scaler, "transform"), "Scaler must support transform")
        self.assertTrue(hasattr(scaler, "mean_"), "Scaler must have mean_ attribute")
        self.assertTrue(hasattr(scaler, "scale_"), "Scaler must have scale_ attribute")
        self.assertEqual(scaler.mean_.shape, (856,), f"Expected mean_ shape (856,), got {scaler.mean_.shape}")
        self.assertEqual(scaler.scale_.shape, (856,), f"Expected scale_ shape (856,), got {scaler.scale_.shape}")
        self.assertTrue(np.all(scaler.scale_ > 0), "All feature scales must be strictly positive")

    def test_04_feature_columns_exact_856_split(self):
        """Verify feature columns: exactly 88 eGeMAPSv02 functionals + 768 HuBERT Layer 9 embeddings."""
        feature_cols = joblib.load(BASE_DIR / "cas_feature_cols.joblib")
        self.assertEqual(len(feature_cols), 856, f"Expected 856 feature columns, got {len(feature_cols)}")

        # First 88 features must be eGeMAPSv02 openSMILE functionals
        egemaps_cols = feature_cols[:88]
        self.assertIn("F0semitoneFrom27.5Hz_sma3nz_amean", egemaps_cols)
        self.assertIn("equivalentSoundLevel_dBp", egemaps_cols)
        self.assertIn("jitterLocal_sma3nz_amean", egemaps_cols)
        self.assertIn("shimmerLocaldB_sma3nz_amean", egemaps_cols)
        self.assertIn("HNRdBACF_sma3nz_amean", egemaps_cols)

        # Last 768 features must be HuBERT Layer 9 contextual embeddings in order (0 to 767)
        hubert_cols = feature_cols[88:]
        self.assertEqual(len(hubert_cols), 768, f"Expected 768 HuBERT features, got {len(hubert_cols)}")
        expected_hubert_cols = [f"hubert_L9_{i}" for i in range(768)]
        self.assertEqual(hubert_cols, expected_hubert_cols, "HuBERT Layer 9 column names/order mismatch")

    def test_05_clean_dimensions_and_td_baselines(self):
        """Verify clean_dimensions mapping and td_baselines alignment across 3 clinical domains."""
        clean_dims = joblib.load(BASE_DIR / "clean_dimensions.joblib")
        td_baselines = joblib.load(BASE_DIR / "td_baselines.joblib")

        expected_domains = ["Pitch / Prosody", "Voice Quality", "Vowel Formants"]
        for domain in expected_domains:
            self.assertIn(domain, clean_dims, f"Domain {domain} missing from clean_dimensions")
            self.assertIn(domain, td_baselines, f"Domain {domain} missing from td_baselines")

        self.assertIn("Pitch Level", clean_dims["Pitch / Prosody"])
        self.assertIn("Pitch Variability", clean_dims["Pitch / Prosody"])
        self.assertIn("Jitter / Shimmer", clean_dims["Voice Quality"])
        self.assertIn("Harmonics Clarity", clean_dims["Voice Quality"])
        self.assertIn("Formant 1", clean_dims["Vowel Formants"])
        self.assertIn("Formant 2", clean_dims["Vowel Formants"])

        # Verify baseline values are within expected pediatric normative bounds [0.5, 1.2]
        for domain, sub_dict in td_baselines.items():
            for sub, val in sub_dict.items():
                self.assertGreaterEqual(val, 0.5, f"Baseline for {domain} -> {sub} ({val}) below 0.5")
                self.assertLessEqual(val, 1.2, f"Baseline for {domain} -> {sub} ({val}) above 1.2")

    # =========================================================================
    # 2. CASMLENGINE SINGLETON & CONCURRENCY CONTROL VERIFICATION
    # =========================================================================

    def test_06_singleton_identity(self):
        """Verify that CASMLEngine.get_instance() always returns the identical singleton instance."""
        instance_2 = CASMLEngine.get_instance(base_dir=BASE_DIR)
        self.assertIs(self.ml_engine, instance_2, "CASMLEngine.get_instance() must return the identical singleton instance")

    def test_07_inference_lock_exists(self):
        """Verify that INFERENCE_LOCK is initialized and usable as a context manager."""
        self.assertIsNotNone(INFERENCE_LOCK)
        with INFERENCE_LOCK:
            # Lock context enters and exits cleanly
            pass

    # =========================================================================
    # 3. EMPIRICAL BENCHMARK INFERENCE & CLINICAL SCORE PARITY
    # =========================================================================

    def test_08_inference_sample_cas_child_03f(self):
        """
        Empirical verification on sample_cas_child_03F.wav (Confirmed CAS child):
        - Ground truth: CAS positive (UltraSuite UPX 03F)
        - Expected score: > 99.0% (calibrated CAS elevated risk)
        - Risk classification: Elevated CAS Risk
        - Duration: ~3.56 s
        """
        audio_file = self.samples_dir / "sample_cas_child_03F.wav"
        self.assertTrue(audio_file.exists(), f"Missing benchmark sample: {audio_file}")
        with open(audio_file, "rb") as f:
            audio_bytes = f.read()

        res, err = self.ml_engine.extract_audio_features_and_predict(audio_bytes, audio_file.name)
        self.assertIsNone(err, f"Unexpected error during inference: {err}")
        self.assertIsNotNone(res)

        # Check duration
        self.assertGreaterEqual(res["duration"], 3.0, f"Duration {res['duration']:.2f}s below 3.0s")
        self.assertLessEqual(res["duration"], 4.0, f"Duration {res['duration']:.2f}s above 4.0s")

        # Check empirical score (> 99.0%)
        score = res["score"]
        self.assertGreater(score, 99.0, f"CAS benchmark score {score:.4f}% is below 99.0% threshold")
        self.assertLessEqual(score, 100.0, f"Score {score:.4f}% exceeds 100%")

        # Check speech profile
        profile = self.ml_engine.calculate_speech_profile(res["ege_df"])
        self.assertIn("Pitch / Prosody", profile)
        self.assertIn("Voice Quality", profile)
        self.assertIn("Vowel Formants", profile)

        # CAS speech typically manifests marked formant and pitch deviations
        self.assertGreater(profile["Vowel Formants"]["Formant 2"], 1.5, "Expected high Formant 2 deviation for CAS")

    def test_09_inference_sample_non_cas_speech_delay_01m(self):
        """
        Empirical verification on sample_non_cas_speech_delay_01M.wav (Speech Sound Delay child):
        - Ground truth: Non-CAS speech sound delay (UltraSuite UXSSD 01M)
        - Expected score: < 1.0% (Low Risk / Typical Speech Sound Development)
        - Duration: ~11.47 s
        """
        audio_file = self.samples_dir / "sample_non_cas_speech_delay_01M.wav"
        self.assertTrue(audio_file.exists(), f"Missing benchmark sample: {audio_file}")
        with open(audio_file, "rb") as f:
            audio_bytes = f.read()

        res, err = self.ml_engine.extract_audio_features_and_predict(audio_bytes, audio_file.name)
        self.assertIsNone(err, f"Unexpected error during inference: {err}")
        self.assertIsNotNone(res)

        # Check duration
        self.assertGreaterEqual(res["duration"], 10.5, f"Duration {res['duration']:.2f}s below 10.5s")
        self.assertLessEqual(res["duration"], 12.5, f"Duration {res['duration']:.2f}s above 12.5s")

        # Check empirical score (< 1.0%)
        score = res["score"]
        self.assertLess(score, 1.0, f"Non-CAS SSD score {score:.4f}% is above 1.0% threshold")
        self.assertGreaterEqual(score, 0.0, f"Score {score:.4f}% is negative")

    def test_10_inference_sample_typically_developing_01m(self):
        """
        Empirical verification on sample_typically_developing_01M.wav (Typically Developing child):
        - Ground truth: Control / Typically developing (UltraSuite UXTD 01M)
        - Expected score: < 1.0% (Low Risk / Typical Speech Sound Development)
        - Duration: ~9.47 s
        """
        audio_file = self.samples_dir / "sample_typically_developing_01M.wav"
        self.assertTrue(audio_file.exists(), f"Missing benchmark sample: {audio_file}")
        with open(audio_file, "rb") as f:
            audio_bytes = f.read()

        res, err = self.ml_engine.extract_audio_features_and_predict(audio_bytes, audio_file.name)
        self.assertIsNone(err, f"Unexpected error during inference: {err}")
        self.assertIsNotNone(res)

        # Check duration
        self.assertGreaterEqual(res["duration"], 8.5, f"Duration {res['duration']:.2f}s below 8.5s")
        self.assertLessEqual(res["duration"], 10.5, f"Duration {res['duration']:.2f}s above 10.5s")

        # Check empirical score (< 1.0%)
        score = res["score"]
        self.assertLess(score, 1.0, f"TD control score {score:.4f}% is above 1.0% threshold")
        self.assertGreaterEqual(score, 0.0, f"Score {score:.4f}% is negative")

    # =========================================================================
    # 4. AUDIO ANALYSIS PAYLOAD GENERATION VALIDATION
    # =========================================================================

    def test_11_audio_analysis_payload_structure(self):
        """Verify that generate_audio_analysis_payload creates fully RFC 8259-compliant structures."""
        audio_file = self.samples_dir / "sample_cas_child_03F.wav"
        with open(audio_file, "rb") as f:
            audio_bytes = f.read()

        res, _ = self.ml_engine.extract_audio_features_and_predict(audio_bytes, audio_file.name)
        payload = self.ml_engine.generate_audio_analysis_payload(res["audio"], res["sr"], res["ege_df"])

        # Basic metadata
        self.assertIn("duration", payload)
        self.assertIn("sample_rate", payload)
        self.assertEqual(payload["sample_rate"], 16000)

        # 1. Waveform downsampling verification (max 2000 points)
        waveform = payload["waveform"]
        self.assertIn("time", waveform)
        self.assertIn("amplitude", waveform)
        self.assertIn("total_samples", waveform)
        self.assertEqual(len(waveform["time"]), len(waveform["amplitude"]))
        self.assertLessEqual(len(waveform["time"]), 2000, f"Waveform exceeds 2000 points: {len(waveform['time'])}")
        self.assertGreaterEqual(len(waveform["time"]), 500, f"Waveform downsampled too aggressively: {len(waveform['time'])}")
        self.assertEqual(waveform["total_samples"], len(res["audio"]))

        # 2. 64-band log-mel spectrogram verification
        spectrogram = payload["spectrogram"]
        self.assertEqual(spectrogram["n_mels"], 64)
        self.assertEqual(spectrogram["fmax"], 8000)
        self.assertEqual(len(spectrogram["frequencies"]), 64)
        self.assertEqual(len(spectrogram["db_matrix"]), 64)
        self.assertEqual(len(spectrogram["times"]), len(spectrogram["db_matrix"][0]))

        # Power to dB check: values should be <= 0.0 (since ref=np.max) and finite
        matrix = np.array(spectrogram["db_matrix"])
        self.assertFalse(np.isnan(matrix).any(), "Spectrogram matrix contains NaN")
        self.assertFalse(np.isinf(matrix).any(), "Spectrogram matrix contains Inf")
        self.assertLessEqual(matrix.max(), 0.01, f"Spectrogram max dB should be ~0.0 dB, got {matrix.max()}")

        # 3. Pitch contour extraction verification (librosa.pyin)
        pitch = payload["pitch_contour"]
        self.assertIn("times", pitch)
        self.assertIn("f0_hz", pitch)
        self.assertEqual(len(pitch["times"]), len(pitch["f0_hz"]))
        self.assertLessEqual(len(pitch["times"]), 1000, f"Pitch contour exceeds 1000 points: {len(pitch['times'])}")

        # Check voiced points are valid pitch frequencies (60 to 500 Hz)
        voiced_f0 = [v for v in pitch["f0_hz"] if v is not None]
        self.assertGreater(len(voiced_f0), 0, "Pitch contour should detect voiced segments in real speech audio")
        for f0 in voiced_f0:
            self.assertGreaterEqual(f0, 60.0, f"Pitch value {f0} Hz below 60 Hz")
            self.assertLessEqual(f0, 500.0, f"Pitch value {f0} Hz above 500 Hz")

        # 4. Acoustic features inspection card
        features = payload["acoustic_features"]
        expected_keys = [
            "f0_mean_hz", "f0_sd_hz", "jitter_pct", "shimmer_db", "hnr_db", "f1_mean_hz", "f2_mean_hz"
        ]
        for key in expected_keys:
            self.assertIn(key, features, f"Missing acoustic feature: {key}")
            self.assertIsNotNone(features[key], f"Feature {key} should have numeric value for real speech")

        # 5. Full JSON serialization test (verifies no NaNs, Infs, or non-serializable objects)
        json_str = json.dumps(payload)
        self.assertGreater(len(json_str), 0)
        deserialized = json.loads(json_str)
        self.assertEqual(deserialized["duration"], payload["duration"])

    # =========================================================================
    # 5. SERVER-SIDE AUDIO VALIDATION & MINIMUM DURATION CHECK (< 200 ms)
    # =========================================================================

    def test_12_duration_rejection_under_200ms(self):
        """Verify that audio under 200 ms is strictly rejected with a clear clinical error."""
        with tempfile.TemporaryDirectory() as tmp_dir:
            # Create 100 ms synthetic sine wave (0.10s < 0.20s threshold)
            sr = 16000
            t = np.linspace(0, 0.10, int(sr * 0.10), endpoint=False)
            short_audio = (0.5 * np.sin(2 * np.pi * 440 * t)).astype(np.float32)

            short_wav = Path(tmp_dir) / "short_test.wav"
            sf.write(str(short_wav), short_audio, sr)

            with open(short_wav, "rb") as f:
                short_bytes = f.read()

            res, err = self.ml_engine.extract_audio_features_and_predict(short_bytes, "short_test.wav")
            self.assertIsNone(res, "Inference should return None for recordings < 200ms")
            self.assertIsNotNone(err)
            self.assertIn("too short", err.lower())
            self.assertIn("200ms", err)

    # =========================================================================
    # 6. AGGREGATION METRICS & CLINICAL DECISION THRESHOLDS
    # =========================================================================

    def test_13_calculate_aggregate_metrics_empty(self):
        """Verify aggregation on empty list returns clean 'No Data' status."""
        metrics = calculate_aggregate_metrics([])
        self.assertEqual(metrics["n_utterances"], 0)
        self.assertEqual(metrics["mean_score"], 0.0)
        self.assertEqual(metrics["risk_label"], "No Data")

    def test_14_calculate_aggregate_metrics_single_cas(self):
        """Verify aggregation on single high-risk score."""
        metrics = calculate_aggregate_metrics([99.99])
        self.assertEqual(metrics["n_utterances"], 1)
        self.assertEqual(metrics["mean_score"], 99.99)
        self.assertEqual(metrics["token_inconsistency"], 0.0)
        self.assertEqual(metrics["risk_label"], "Elevated CAS Risk")
        self.assertIn("Comprehensive Motor Speech Evaluation", metrics["action_text"])

    def test_15_calculate_aggregate_metrics_borderline(self):
        """Verify aggregation on borderline scores [45.0, 55.0]."""
        metrics = calculate_aggregate_metrics([45.0, 55.0])
        self.assertEqual(metrics["n_utterances"], 2)
        self.assertEqual(metrics["mean_score"], 50.0)
        self.assertEqual(metrics["median_score"], 50.0)
        self.assertEqual(metrics["min_score"], 45.0)
        self.assertEqual(metrics["max_score"], 55.0)
        self.assertEqual(metrics["token_inconsistency"], 5.0)
        self.assertEqual(metrics["risk_label"], "Borderline / Monitoring Needed")
        self.assertIn("Active Clinical Monitoring", metrics["action_text"])

    def test_16_calculate_aggregate_metrics_low_risk(self):
        """Verify aggregation on low risk scores [0.01, 0.05, 0.12]."""
        metrics = calculate_aggregate_metrics([0.01, 0.05, 0.12])
        self.assertEqual(metrics["n_utterances"], 3)
        self.assertEqual(metrics["mean_score"], 0.06)
        self.assertEqual(metrics["risk_label"], "Low Risk / Typical Speech Sound Development")
        self.assertIn("Consistent with Typical Pediatric Norms", metrics["action_text"])

    def test_17_calculate_aggregate_metrics_mixed_cohort(self):
        """
        Verify multi-utterance statistical consistency across our 3 benchmark files.
        Scores: [99.9996, 0.0003, 0.0164]
        Excluding any failed recordings.
        """
        scores = [99.9996, 0.0003, 0.0164]
        metrics = calculate_aggregate_metrics(scores)
        self.assertEqual(metrics["n_utterances"], 3)
        self.assertEqual(metrics["min_score"], round(0.0003, 2))
        self.assertEqual(metrics["max_score"], round(99.9996, 2))
        self.assertGreater(metrics["token_inconsistency"], 40.0, "High variance across CAS vs non-CAS expected")

    # =========================================================================
    # 7. STREAMLIT APP INTEGRITY & CAPTION VERIFICATION
    # =========================================================================

    def test_18_streamlit_app_compiles_and_caption_clarified(self):
        """Verify that app.py compiles cleanly and contains the clarified model caption."""
        app_path = BASE_DIR / "app.py"
        self.assertTrue(app_path.exists(), "app.py does not exist")

        with open(app_path, "r", encoding="utf-8") as f:
            content = f.read()

        # Verify python syntax by compiling
        compiled = compile(content, str(app_path), "exec")
        self.assertIsNotNone(compiled, "app.py failed to compile")

        # Verify that the informal Random Forest caption was updated to Logistic Regression
        self.assertIn("Calibrated Logistic Regression", content, "app.py caption must specify Calibrated Logistic Regression")
        self.assertIn("856-dim feature space", content, "app.py caption must specify 856-dim feature space")


if __name__ == "__main__":
    unittest.main(verbosity=2)
