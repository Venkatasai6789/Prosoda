"""
Diagnostic script: Quantifies the domain shift and feature drift
between Clean UltraSuite audio and Hardware-recorded (INMP441) audio.
"""

import sys
from pathlib import Path
import numpy as np
import pandas as pd
import librosa
import opensmile
import torch
from transformers import AutoFeatureExtractor, HubertModel
import joblib

BASE_DIR = Path(__file__).parent.resolve()
PROJECT_ROOT = BASE_DIR.parent.resolve()
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

SAMPLES_DIR = BASE_DIR / "samples"
UPLOADS_DIR = PROJECT_ROOT / "backend" / "uploads"

def main():
    print("=" * 60)
    print("APRAXIA CAS MODEL: ACOUSTIC DOMAIN SHIFT DIAGNOSTIC")
    print("=" * 60)

    clean_file = SAMPLES_DIR / "sample_cas_child_03F.wav"
    hw_files = list(UPLOADS_DIR.glob("**/*HardwareClip*.wav"))

    if not clean_file.exists():
        print(f"Error: Clean sample not found at {clean_file}")
        return
    if not hw_files:
        print("Error: No hardware audio found in backend/uploads")
        return

    hw_file = hw_files[0]
    print(f"Comparing:")
    print(f"  Clean Benchmark: {clean_file.name}")
    print(f"  Hardware Audio:  {hw_file.name}")
    print("-" * 60)

    # 1. Load Audio Waveforms
    y_clean, sr_clean = librosa.load(clean_file, sr=16000, mono=True)
    y_hw, sr_hw = librosa.load(hw_file, sr=16000, mono=True)

    # 2. Time-Domain Metrics
    rms_clean = float(np.sqrt(np.mean(y_clean ** 2)))
    rms_hw = float(np.sqrt(np.mean(y_hw ** 2)))
    dc_clean = float(np.mean(y_clean))
    dc_hw = float(np.mean(y_hw))
    peak_clean = float(np.max(np.abs(y_clean)))
    peak_hw = float(np.max(np.abs(y_hw)))

    print("Time-Domain Discrepancies:")
    print(f"  RMS Energy:    Clean = {rms_clean:.5f} | Hardware = {rms_hw:.5f} (Ratio: {rms_hw/rms_clean:.2f}x)")
    print(f"  DC Offset:     Clean = {dc_clean:.6f} | Hardware = {dc_hw:.6f}")
    print(f"  Peak Amp:      Clean = {peak_clean:.5f} | Hardware = {peak_hw:.5f}")
    print("-" * 60)

    # 3. openSMILE eGeMAPSv02 Feature Drift
    smile = opensmile.Smile(
        feature_set=opensmile.FeatureSet.eGeMAPSv02,
        feature_level=opensmile.FeatureLevel.Functionals
    )
    ege_clean = smile.process_signal(y_clean, 16000).reset_index(drop=True)
    ege_hw = smile.process_signal(y_hw, 16000).reset_index(drop=True)

    key_features = [
        "F0semitoneFrom27.5Hz_sma3nz_amean",
        "jitterLocal_sma3nz_amean",
        "shimmerLocaldB_sma3nz_amean",
        "HNRdBACF_sma3nz_amean",
        "F1frequency_sma3nz_amean",
        "F2frequency_sma3nz_amean",
        "equivalentSoundLevel_dBp",
        "spectralFlux_sma3_amean"
    ]

    print("openSMILE Acoustic Functional Drift:")
    for feat in key_features:
        if feat in ege_clean.columns and feat in ege_hw.columns:
            val_c = float(ege_clean[feat].values[0])
            val_h = float(ege_hw[feat].values[0])
            diff = val_h - val_c
            pct = (diff / (abs(val_c) + 1e-6)) * 100
            print(f"  {feat[:30]:<30}: Clean={val_c:10.4f} | HW={val_h:10.4f} | Delta={diff:+10.4f} ({pct:+6.1f}%)")

    print("-" * 60)

    # 4. Check Scaler Z-Scores in Trained Model Space
    scaler = joblib.load(BASE_DIR / "cas_scaler.joblib")
    feature_cols = joblib.load(BASE_DIR / "cas_feature_cols.joblib")
    classifier = joblib.load(BASE_DIR / "cas_classifier.joblib")

    # Extract HuBERT L9
    extractor = AutoFeatureExtractor.from_pretrained("facebook/hubert-base-ls960")
    model = HubertModel.from_pretrained("facebook/hubert-base-ls960").eval()

    inputs_c = extractor(y_clean, sampling_rate=16000, return_tensors="pt", padding=True)
    inputs_h = extractor(y_hw, sampling_rate=16000, return_tensors="pt", padding=True)

    with torch.no_grad():
        out_c = model(inputs_c.input_values, output_hidden_states=True)
        out_h = model(inputs_h.input_values, output_hidden_states=True)

    hl9_c = out_c.hidden_states[9].squeeze(0).mean(dim=0).cpu().numpy()
    hl9_h = out_h.hidden_states[9].squeeze(0).mean(dim=0).cpu().numpy()

    # Build vectors
    row_c = {col: ege_clean[col].values[0] for col in ege_clean.columns}
    row_h = {col: ege_hw[col].values[0] for col in ege_hw.columns}
    for d in range(768):
        row_c[f"hubert_L9_{d}"] = float(hl9_c[d])
        row_h[f"hubert_L9_{d}"] = float(hl9_h[d])

    X_c = np.array([[row_c[col] for col in feature_cols]])
    X_h = np.array([[row_h[col] for col in feature_cols]])

    X_c_scaled = scaler.transform(X_c)
    X_h_scaled = scaler.transform(X_h)

    prob_c = float(classifier.predict_proba(X_c_scaled)[0, 1]) * 100.0
    prob_h = float(classifier.predict_proba(X_h_scaled)[0, 1]) * 100.0

    print("Classifier Predictions on Raw Audio:")
    print(f"  Clean Sample Probability:    {prob_c:.2f}% (Risk: {'Elevated' if prob_c>=65 else 'Low'})")
    print(f"  Hardware Sample Probability: {prob_h:.2f}% (Risk: {'Elevated' if prob_h>=65 else 'Low'})")
    print(f"  Absolute Prediction Delta:   {abs(prob_c - prob_h):.2f}%")
    print("=" * 60)

if __name__ == "__main__":
    main()
