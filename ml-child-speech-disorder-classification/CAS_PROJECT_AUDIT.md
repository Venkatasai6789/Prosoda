# CAS Project Audit Report: Phase 1 Codebase & Data Integrity Audit

**Project:** Childhood Apraxia of Speech (CAS) Research System  
**Audited Target:** `C:\Users\pvenk\Downloads\Apraxia\ml-child-speech-disorder-classification` & Google Colab Pipeline  
**Date of Audit:** 2026-11-05  
**Auditor:** Antigravity AI Research & Software Engineering Specialist  
**Status:** PHASE 1 COMPLETED (Read-Only Audit — Zero Files Modified or Overwritten)

---

## 1. Executive Summary & Audit Scope

This audit evaluates the codebase, data artifacts, and feature extraction pipelines associated with the Childhood Apraxia of Speech (CAS) research project.

### Core Audit Principles Enforced
1. **Scientific Grounding:** No fabricated recordings, synthetic participant labels, randomly generated features, or invented test results.
2. **Diagnostic Distinction:** General Speech Sound Disorder (SSD) labels are strictly decoupled from Childhood Apraxia of Speech (CAS).
3. **Immutability:** Existing scripts, notebooks, and metadata files remain completely unmodified during this audit.
4. **Zero Model Training:** No classifiers were trained or altered.

---

## 2. Inventory of Existing Python Scripts and Notebooks

The local repository contains 4 Jupyter notebooks, 1 Streamlit web application script, and demographic metadata files.

| File Name | Size (Bytes) | Cells / Lines | Primary Role & Status |
| :--- | :---: | :---: | :--- |
| `01-UPX_metadata.ipynb` | 2,497,248 | 45 cells | Audio segmentation, diarization, and metadata creation for UPX dataset. |
| `02-UXSSD_metadata.ipynb` | 2,420,005 | 41 cells | Audio segmentation, diarization, and metadata creation for UXSSD dataset. |
| `03-UXTD_metadata.ipynb` | 111,472 | 40 cells | Audio segmentation, diarization, and metadata creation for UXTD dataset. |
| `04-final_code.ipynb` | 121,391 | 148 cells | Master metadata merging, feature extraction, model benchmarking (SVM, CatBoost, MLP), LOSO validation, and speech profile calculation. |
| `app.py` | 15,953 | 576 lines | Streamlit screening prototype. Renders majority-vote predictions and interactive Plotly polar radar charts for acoustic speech profiles. |
| `README.md` | 17,895 | 406 lines | Repository documentation detailing the COMP6019 master project methodology. |
| `requirements.txt` | 6,656 | 134 packages | Frozen virtual environment package specifications. |

---

## 3. Audio Preprocessing & Segmentation Implementation

The segmentation pipeline isolates child speech from therapy sessions containing both child and clinician audio.

### Evidence from `01-UPX_metadata.ipynb` (Cell 17), `02-UXSSD_metadata.ipynb` (Cell 19), `03-UXTD_metadata.ipynb` (Cell 21):
- **Annotation Source:** Official HTK `.lab` speaker annotations accompanying UltraSuite recordings.
- **Timestamp Conversion:** HTK timestamps (in units of $100\text{ ns}$) are converted to discrete audio samples:
  $$\text{sample} = \text{round}\left(\frac{\text{HTK\_timestamp} \times \text{sample\_rate}}{10{,}000{,}000}\right)$$
- **Channel Downmixing:** Multi-channel / stereo audio is converted to mono via channel averaging:
  ```python
  if audio.ndim > 1:
      audio = np.mean(audio, axis=1)
  ```
- **Boundary Margin Trimming:** A fixed margin of $20\text{ ms}$ (`margin_ms=20`) is trimmed from each boundary to prevent clinician speech bleed:
  $$\text{start} = \text{start\_sample} + \text{margin\_samples}, \quad \text{end} = \text{end\_sample} - \text{margin\_samples}$$
- **Minimum Segment Duration:** Filtered to reject segments shorter than $100\text{ ms}$ (`min_seg_ms=100`).
- **Segment Concatenation & Export:** Retained `CHILD` segments are concatenated and exported using `soundfile.write(output_path, child_audio, sr)`.

---

## 4. eGeMAPS Feature Extraction Implementation

### Evidence from `04-final_code.ipynb` (Cell 35) & `app.py` (Line 160):
- **Extraction Tool:** `opensmile` Python library (v2.6.0).
- **Feature Set:** `opensmile.FeatureSet.eGeMAPSv02` (extended Geneva Minimalistic Acoustic Parameter Set).
- **Feature Level:** `opensmile.FeatureLevel.Functionals` (summary statistics: mean, standard deviation, percentiles, slopes).
- **Feature Dimensionality:** Exactly 88 acoustic features per recording covering:
  - Frequency & Pitch (F0 semitone, jitter, formant frequencies F1-F3).
  - Energy & Loudness (Loudness mean, shimmer, peak slopes).
  - Spectral Dynamics (Alpha ratio, Hammarberg index, spectral flux, MFCCs 1-4).
- **Outlier & Correlation Handling in Baseline Notebook:**
  - In `04-final_code.ipynb` (Cell 72), Windsorization clips features to $[1\text{st percentile}, 90\text{th percentile}]$ of the training partition.
  - Pearson correlation threshold of $|r| > 0.95$ drops redundant pairs while explicitly protecting key profiling features (`loudness_sma3_amean`, `spectralFlux_sma3_amean`, `mfcc3_sma3_amean`, etc.).

---

## 5. Wav2Vec 2.0 Embedding Extraction Implementation

### Evidence from `04-final_code.ipynb` (Cell 108) & `app.py` (Line 146):
- **Pretrained Checkpoint:** `facebook/wav2vec2-base-960h` via Hugging Face `transformers`.
- **Audio Resampling:** Audio is loaded and resampled to $16{,}000\text{ Hz}$ via `librosa.load(file_path, sr=16000)`.
- **Forward Pass:** Loaded on evaluation mode (`model.eval()`), executing inference under `torch.no_grad()`.
- **Temporal Pooling:** Mean-pooling applied across time frames of the final transformer hidden state:
  ```python
  embedding = outputs.last_hidden_state.mean(dim=1).squeeze().cpu().numpy()
  ```
- **Embedding Dimensionality:** Exactly 768 continuous floating-point dimensions per audio file.
- **Limitation:** In the baseline repository, only the final layer's mean representation is used. Intermediate transformer layers are not examined.

---

## 6. Dataset and Metadata Files Audit

### Local Demographic Metadata Files Present:
1. `UPX_info.csv`: 20 participant records (`SPEAKER-ID`, `GENDER`, `AGE-Y`, `AGE-M`, `AGE`, `SSD SUBTYPE`).
2. `UXSSD_info.csv`: 8 participant records (`SPEAKER-ID`, `GENDER`, `AGE-Y`, `AGE-M`, `AGE`).
3. `UXTD_info.csv`: 58 participant records (`SPEAKER-ID`, `GROUP`, `GENDER`, `AGE-Y`, `AGE-M`, `AGE`, `RECORDING DATE`).

### Critical Diagnostic Finding (CAS vs. SSD):
An inspection of `UPX_info.csv` reveals specific speech sound disorder subtypes:
- `phonological delay`: 7 participants
- `childhood apraxia of speech`: 4 participants (`03F`, `07M`, `08M`, `10M`)
- `articulation disorder`: 3 participants
- `inconsistent phonological disorder`: 2 participants
- `phonological disorder`: 2 participants
- `vowel disorder`: 2 participants

**Key Observation in Baseline Pipeline:**  
In `04-final_code.ipynb` (Cell 7), the author explicitly dropped the subtype column:
```python
upx_metadata_clean = upx_metadata_clean.drop(columns=["SSD SUBTYPE"])
```
This collapsed all UPX speech disorders into a single generic `SSD` class (label `1`).

### Status of the 19 Extracted Recordings in Current Sample:
The 19 recordings currently processed on Colab encompass 6 children:
- `UPX_01F` (5 recordings) — Subtype: *inconsistent phonological disorder*
- `UPX_04M` (3 recordings) — Subtype: *phonological delay*
- `UXSSD_01M` (2 recordings) — Label: *general SSD*
- `UXSSD_03F` (3 recordings) — Label: *general SSD*
- `UXTD_01M` (3 recordings) — Label: *Typically Developing (TD)*
- `UXTD_03F` (3 recordings) — Label: *Typically Developing (TD)*

**Diagnostic Conclusion:**  
There are **zero confirmed CAS participants** in the current 19-recording sample. The 4 confirmed CAS participants from UPX (`03F`, `07M`, `08M`, `10M`) have not yet been extracted. Consequently, this sample is strictly for pipeline verification and representation analysis, not CAS classifier training.

### Google Colab Output Files:
The following files are located in `/content/child_only_audio/`:
- `child_master_with_metadata.csv` (19 rows, 869 columns: 856 features + 13 metadata fields)
- `child_egemaps_features.csv` (19 rows, 88 features)
- `child_wav2vec_embeddings.csv` (19 rows, 768 dimensions)
- `audio_quality_report.csv` (19 rows; 16 clean, 3 flagged for clipping)
- `participant_metadata.csv` (6 participants)

---

## 7. Dependency Inventory & Environment Status

### Local Windows Environment (`.venv`):
- **Python Version:** 3.11.9 (64-bit)
- **PyTorch Stack:** `torch==2.15.0+cpu`, `torchaudio==2.11.1+cpu`, `torchvision==0.29.2+cpu` (CPU-only build, verified)
- **Transformers:** `transformers==5.22.1`
- **Acoustic & Audio:** `opensmile==2.6.0`, `librosa==0.11.0`, `soundfile==0.14.0`
- **Machine Learning:** `scikit-learn==1.9.1`, `catboost==1.2.10`, `imbalanced-learn==0.14.2`
- **Data Engineering:** `numpy==1.26.4` (pinned NumPy 1.x ABI compliant), `pyarrow==17.0.0`, `pandas==3.0.6`
- **UI & Presentation:** `streamlit==1.66.1`, `plotly==7.1.0`

### Upcoming Dependencies for Pretrained Encoder Comparison (Colab):
- `fairseq` (optional, if native checkpoints are referenced)
- PyTorch GPU runtime with CUDA support (provided natively in Google Colab T4/A100 runtimes)
- Hugging Face `accelerate` and cached model weights for:
  - `facebook/hubert-base-ls960`
  - `microsoft/wavlm-base-plus`
  - `facebook/data2vec-audio-base-960h`

---

## 8. Duplicate or Inconsistent Processing Code

1. **Diarization Function Differences:**
   - `01-UPX_metadata.ipynb` (Cell 17) includes comprehensive tracking keys:
     `status`, `target_label`, `sample_rate`, `raw_duration_sec`, `child_duration_sec`, `n_child_segments`, `has_target_label`, `n_target_segments_raw`, `n_target_segments_kept`, `has_child`, `has_slt`.
   - `02-UXSSD_metadata.ipynb` (Cell 19) and `03-UXTD_metadata.ipynb` (Cell 21) use a modified version that tracks `segment_info` instead and drops `n_target_segments_raw` and `n_target_segments_kept`.
   - Recommendation: Standardize on a single, shared modular script (`segmentation.py`) for consistent segment tracking across datasets.

2. **Inference vs. Training Mismatch in `app.py`:**
   - In the training notebooks (`01`–`04`), audio is segmented using clinical annotation labels (`CHILD` vs `SLT`) with $20\text{ ms}$ boundary trimming and $100\text{ ms}$ minimum filtering.
   - In `app.py` (Line 146), user-uploaded audio files are passed directly to `librosa.load(audio_path, sr=16000)` without Voice Activity Detection (VAD) or clinician speech isolation. If an uploaded recording contains clinician speech or background noise, features will be corrupted.

---

## 9. Potential Data Leakage Risks in Baseline Pipeline

1. **Synthetic Oversampling (SMOTE) at Utterance Level:**
   - In `04-final_code.ipynb` (Cell 81 & 84), SMOTE is applied to create synthetic utterance vectors.
   - Applying SMOTE in high-dimensional feature spaces ($768$ or $88$ dims) creates artificial points that do not represent genuine physiological child speech productions.
   - Enforced Policy: SMOTE must **not** be used in the CAS research pipeline.

2. **Cross-Validation Scope:**
   - The baseline notebook implemented Leave-One-Speaker-Out (LOSO) cross-validation via `LeaveOneGroupOut()`, correctly grouping multiple utterances by `global_speaker_id`.
   - Within each fold, outlier clipping and correlation filtering were fitted on the training split only (`X_train.quantile(...)`), preventing normalization leakage.
   - However, the final test set in `04-final_code.ipynb` assumed 16 matched speakers from 86 total children. For smaller cohorts, grouped nested cross-validation or participant-isolated partitions must be maintained.

---

## 10. Completed Work vs. Remaining Milestones

### Completed Work:
- [x] Repository audit and Python 3.11 environment configuration on Windows.
- [x] Extraction and quality audit of 19 child-only audio recordings from UltraSuite samples.
- [x] eGeMAPS functional extraction (88 features) verified across all 19 recordings.
- [x] Pretrained Wav2Vec 2.0 embedding extraction (768 dimensions) completed and validated.
- [x] Feature fusion generating master metadata file `(19, 869)`.
- [x] Pearson correlation analysis on eGeMAPS features (47 pairs $\ge 0.90$).
- [x] Exploratory PCA on eGeMAPS (11 components capture 90% variance; 13 components capture 95% variance).

### Remaining Work:
- [ ] Implement and plot exploratory PCA on Wav2Vec 2.0 embeddings (accounting for $N=19$ rank constraint).
- [ ] Pretrained Speech Encoder Comparison in Google Colab (evaluating `facebook/wav2vec2-base-960h`, `facebook/hubert-base-ls960`, `microsoft/wavlm-base-plus`, `facebook/data2vec-audio-base-960h`).
- [ ] Extract and segment the 4 confirmed CAS participants from the UPX corpus (`03F`, `07M`, `08M`, `10M`).
- [ ] Sourcing and verifying additional genuine CAS recordings and clinical ground-truth annotations.
- [ ] Layer-wise representation comparison across encoder architectures.

---

## 11. Recommended Next Implementation Task

### Next Step: Pretrained Speech Encoder Comparison in Google Colab

Before training any classification models, conduct a controlled representation comparison across four candidate self-supervised speech encoders on the verified child audio recordings:

1. **Models to Compare:**
   - `facebook/wav2vec2-base-960h` (Baseline)
   - `facebook/hubert-base-ls960` (High Priority)
   - `microsoft/wavlm-base-plus` (High Priority)
   - `facebook/data2vec-audio-base-960h` (Comparison Baseline)

2. **Experimental Protocol:**
   - Execute on Google Colab GPU runtime.
   - Load each checkpoint in evaluation mode with fixed seeds.
   - Resample identical child speech recordings to each model's native input rate ($16{,}000\text{ Hz}$).
   - Extract representations across multiple transformer layers (e.g., lower, middle, and final layers) rather than assuming only the last layer is optimal.
   - Compare pooling strategies (mean pooling vs. attentive/statistics pooling).
   - Verify dimensionality, numerical stability (NaN/Inf checks), and processing efficiency.
   - Generate reproducible representation comparison tables and variance metrics.
