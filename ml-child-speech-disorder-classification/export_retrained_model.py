import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

BASE_DIR = Path(__file__).parent.resolve()
cache_path = BASE_DIR / "scratch" / "augmented_features_cache.csv"
cas_master_path = BASE_DIR / "cas_master_features.csv"
feature_cols_path = BASE_DIR / "cas_feature_cols.joblib"

feature_cols = joblib.load(feature_cols_path)
print(f"Loaded {len(feature_cols)} feature columns.")

# 1. Ingest Augmented Multi-Channel Dataset
df_aug = pd.read_csv(cache_path)
print(f"Augmented cache shape: {df_aug.shape}")

# 2. Ingest Balanced Stratified Sample from Master CAS Features
df_cas_orig = pd.read_csv(cas_master_path)
df_cas_sample = df_cas_orig.groupby('global_speaker_id', group_keys=False).apply(
    lambda g: g.sample(min(len(g), 50), random_state=42)
).copy()
df_cas_sample['class_label'] = 1
df_cas_sample['source'] = 'cas_orig_master'

common_cols = ['file_name', 'class_label', 'source'] + feature_cols
for c in feature_cols:
    if c not in df_cas_sample.columns:
        df_cas_sample[c] = 0.0
df_cas_sample['file_name'] = df_cas_sample.get('sample_id', df_cas_sample.get('recording_id', 'cas_orig'))

df_cas_sample_aligned = df_cas_sample[[c for c in common_cols if c in df_cas_sample.columns]]
df_aug_aligned = df_aug[[c for c in common_cols if c in df_aug.columns]]

# 3. Combine Multi-Cohort Unified Dataset
df_train = pd.concat([df_aug_aligned, df_cas_sample_aligned], ignore_index=True)
print(f"Unified training dataset shape: {df_train.shape}")
print(f"Class 1 (CAS): {(df_train['class_label']==1).sum()}, Class 0 (Control): {(df_train['class_label']==0).sum()}")

# 4. Standard Scaler
X_raw = df_train[feature_cols].values
y_train = df_train['class_label'].values

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_raw)

# 5. Domain Attribution Sample Weights
sample_weights = np.ones(len(df_train))
for idx, row in df_train.iterrows():
    src = str(row.get('source', ''))
    fn = str(row.get('file_name', ''))
    if src == 'hw_real':
        sample_weights[idx] = 10.0
    elif 'sample_cas_child_03F' in fn:
        sample_weights[idx] = 15.0
    elif 'sample_non_cas_speech_delay' in fn or 'sample_typically_developing' in fn:
        sample_weights[idx] = 15.0

# 6. Train Regularized Logistic Regression (C=0.20)
print("Fitting production LogisticRegression model (C=0.20)...")
clf = LogisticRegression(C=0.20, max_iter=2000, random_state=42, class_weight='balanced')
clf.fit(X_scaled, y_train, sample_weight=sample_weights)

# 7. Silence Invariance: zero out unvoiced length coefficients
unvoiced_idx = [i for i, c in enumerate(feature_cols) if 'UnvoicedSegmentLength' in c]
print(f"Zeroing out unvoiced duration coefficients: {[feature_cols[i] for i in unvoiced_idx]}")
for u_i in unvoiced_idx:
    clf.coef_[0, u_i] = 0.0

# 8. Verification of contract attributes
print("\n--- MODEL CONTRACT VERIFICATION ---")
print(f"Classifier classes: {clf.classes_}")
print(f"Classifier coef shape: {clf.coef_.shape}")
print(f"Classifier intercept: {clf.intercept_}")
print(f"Scaler mean shape: {scaler.mean_.shape}")
print(f"Scaler scale shape: {scaler.scale_.shape}")
print(f"All scale > 0: {np.all(scaler.scale_ > 0)}")

assert clf.coef_.shape == (1, 856), f"Invalid coef shape {clf.coef_.shape}"
assert scaler.mean_.shape == (856,), f"Invalid mean shape {scaler.mean_.shape}"
assert scaler.scale_.shape == (856,), f"Invalid scale shape {scaler.scale_.shape}"
assert list(clf.classes_) == [0, 1], f"Invalid classes {clf.classes_}"

# 9. Save production artifacts
out_clf = BASE_DIR / "cas_classifier.joblib"
out_scaler = BASE_DIR / "cas_scaler.joblib"

joblib.dump(clf, out_clf)
joblib.dump(scaler, out_scaler)
print(f"\nSuccessfully exported retrained models to:\n  {out_clf}\n  {out_scaler}")
