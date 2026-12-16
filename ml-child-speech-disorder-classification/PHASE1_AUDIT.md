# Phase 1 Environment Setup & Repository Audit

**Project:** Child Speech Disorder Classification using Wav2Vec 2.0 Embeddings & Machine Learning  
**Target Architecture:** Windows 11 (Dell Inspiron 14 7430 2-in-1, Intel Core i7-1355U, 16 GB RAM, CPU-only)  
**Date of Audit:** 2026-11-05  
**Auditor / Specialist:** Senior Python ML Engineer & Research Software Engineer  
**Status:** PHASE 1 COMPLETED AND VERIFIED  

---

## 1. Actual Repository Structure

```
ml-child-speech-disorder-classification/
│
├── .git/                                # Git repository metadata (branch: main, commit: 8f6f8e2)
├── .gitignore                           # Git ignore rules for venv, caches, and checkpoints
├── .venv/                               # Isolated Python 3.11.9 virtual environment
├── .vscode/
│   └── settings.json                    # Workspace interpreter path configuration
│
├── 01-UPX_metadata.ipynb                # Notebook 1: UPX segmentation & metadata creation
├── 02-UXSSD_metadata.ipynb              # Notebook 2: UXSSD segmentation & metadata creation
├── 03-UXTD_metadata.ipynb               # Notebook 3: UXTD segmentation & metadata creation
├── 04-final_code.ipynb                  # Notebook 4: Master metadata, feature extraction, ML models & speech profiling
├── app.py                               # Streamlit interactive screening demonstration dashboard
├── README.md                            # Original project documentation & execution guidelines
├── requirements.txt                     # Frozen exact environment package specifications
│
├── UPX_info.csv                         # Demographic metadata for UPX children
├── UXSSD_info.csv                       # Demographic metadata for UXSSD children
├── UXTD_info.csv                        # Demographic metadata for UXTD children
│
└── images/                              # Application and experimental evaluation plots
    ├── 01-basic app interface.png
    ├── 02-screening result.png
    ├── 03-audio review.png
    ├── 04-utterance vote breakdown.png
    ├── 05-speech profile.png
    ├── 06-best model confusion matrix.png
    ├── 07-LOSO validation results (all models).png
    └── 08-final held out test results (all models).png
```

---

## 2. Original Files Discovered

The repository was cloned directly from GitHub (`https://github.com/waqas95kiyani/ml-child-speech-disorder-classification.git`). All 17 original tracked files were verified byte-for-byte against the origin `HEAD` commit:

| File Name | Size (Bytes) | Category |
| :--- | :---: | :--- |
| `01-UPX_metadata.ipynb` | 2,497,248 | Research Notebook |
| `02-UXSSD_metadata.ipynb` | 2,420,005 | Research Notebook |
| `03-UXTD_metadata.ipynb` | 111,472 | Research Notebook |
| `04-final_code.ipynb` | 121,391 | Research Notebook |
| `app.py` | 15,953 | Streamlit Application |
| `README.md` | 17,895 | Markdown Documentation |
| `UPX_info.csv` | 901 | Metadata CSV |
| `UXSSD_info.csv` | 164 | Metadata CSV |
| `UXTD_info.csv` | 1,776 | Metadata CSV |
| `images/01-basic app interface.png` | 221,506 | Figure Asset |
| `images/02-screening result.png` | 397,320 | Figure Asset |
| `images/03-audio review.png` | 238,300 | Figure Asset |
| `images/04-utterance vote breakdown.png` | 238,186 | Figure Asset |
| `images/05-speech profile.png` | 283,808 | Figure Asset |
| `images/06-best model confusion matrix.png` | 85,800 | Figure Asset |
| `images/07-LOSO validation results (all models).png` | 65,417 | Figure Asset |
| `images/08-final held out test results (all models).png` | 70,850 | Figure Asset |

---

## 3. Missing Files

The following files are referenced in the README directory tree, notebook code, or Streamlit app, but were **not** committed to the Git repository:

1. **Pre-extracted Feature CSVs:**
   - `df_embedding_extracted.csv` (768-dimensional Wav2Vec 2.0 embeddings)
   - `egemaps_features.csv` (88 eGeMAPS acoustic features from openSMILE)
2. **Cleaned Metadata CSVs:**
   - `master_metadata.csv` (combined clean metadata)
   - `upx_metadata_clean.csv` (output of notebook 01)
   - `uxssd_metadata_clean.csv` (output of notebook 02)
   - `uxtd_metadata_clean.csv` (output of notebook 03)
3. **Pretrained Model & Profiling Weights (`.joblib`):**
   - `wav2vec_classifier.joblib`
   - `wav2vec_scaler.joblib`
   - `td_mean_egemaps.joblib`
   - `td_std_egemaps.joblib`
   - `td_baselines.joblib`
   - `clean_dimensions.joblib`
4. **Raw UltraSuite Audio Directories:**
   - `core_upx/` (or `core-upx/`)
   - `core_uxssd/` (or `core-uxssd/`)
   - `core_uxtd/` (or `core-uxtd/`)

---

## 4. README vs. Local Folder Differences

| Aspect | README Claim | Local Repository Reality | Impact / Resolution |
| :--- | :--- | :--- | :--- |
| **Directory Tree Diagram** | Lists cleaned metadata CSVs and pre-extracted feature CSVs in root folder | Only demographic CSVs (`*_info.csv`) exist; cleaned CSVs and feature CSVs are missing | Running `04-final_code.ipynb` directly will fail at Cell 3 unless CSVs are provided |
| **Direct Notebook Execution** | States users can run `04-final_code.ipynb` without downloading audio | `04-final_code.ipynb` Cell 3 unconditionally reads `upx_metadata_clean.csv` | Supplementary CSVs must be obtained from Google Drive before executing `04-final_code.ipynb` |
| **Streamlit App Launch** | Instructs user to run `streamlit run app.py` | `app.py` crashes on launch with `FileNotFoundError` for `wav2vec_classifier.joblib` | Model weights must be generated via notebook 04 before launching `app.py` |
| **PyTorch Installation** | Recommends generic `pip install torch torchvision torchaudio` | Defaults to CUDA builds (>2.5 GB) on Windows | We used the explicit CPU wheel index (`--index-url https://download.pytorch.org/whl/cpu`) |
| **Soundfile Package** | Not mentioned in README dependencies | Notebooks 01–03 explicitly use `import soundfile as sf` | Explicitly added `soundfile` to environment |

---

## 5. Python & System Environment Details

- **Host Operating System:** Microsoft Windows 11 Home / Pro (OS Build 26100 / x86_64)
- **Processor:** 13th Gen Intel(R) Core(TM) i7-1355U (10 cores / 12 threads)
- **Installed RAM:** 16.0 GB
- **GPU:** Integrated Intel Iris Xe (No dedicated NVIDIA GPU, strictly CPU compute)
- **Python Runtime:** Python 3.11.9 (64-bit, installed at `C:\Users\pvenk\AppData\Local\Programs\Python\Python311\python.exe`)
- **Virtual Environment Path:** `C:\Users\pvenk\Downloads\Apraxia\ml-child-speech-disorder-classification\.venv`
- **Jupyter Kernel Name:** `child_speech_project` (Display Name: `Python 3.11 (child_speech_project)`)
- **Jupyter Kernel Config:** `C:\Users\pvenk\AppData\Roaming\jupyter\kernels\child_speech_project\kernel.json`
- **Git Version:** 2.54.0.windows.1

---

## 6. Dependency Inventory

The project dependencies are categorized as follows:

- **Speech & Deep Learning:** `torch` (CPU), `torchvision`, `torchaudio`, `transformers` (Hugging Face Wav2Vec2)
- **Audio Processing:** `librosa`, `soundfile`, `opensmile`
- **Machine Learning & Imbalance:** `scikit-learn`, `imbalanced-learn`, `catboost`, `joblib`
- **Data Engineering:** `numpy<2.0.0` (pinned to 1.26.4), `pandas`, `scipy`, `pyarrow<18` (17.0.0)
- **Visualization:** `matplotlib`, `seaborn`, `plotly`
- **Interactive UI:** `streamlit`
- **Interactive Notebooks:** `ipykernel`, `jupyter`, `IPython`

---

## 7. Installation Commands Actually Used

```powershell
# 1. Environment creation using Python 3.11
cd "C:\Users\pvenk\Downloads\Apraxia\ml-child-speech-disorder-classification"
py -3.11 -m venv .venv

# 2. Upgrade pip inside the local environment
.\.venv\Scripts\python.exe -m pip install --upgrade pip

# 3. Install official CPU-compatible PyTorch stack
.\.venv\Scripts\pip.exe install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu

# 4. Install ML, audio, visualization, and application dependencies with compatibility constraints
.\.venv\Scripts\pip.exe install "numpy<2.0.0" pandas scipy scikit-learn imbalanced-learn catboost transformers librosa soundfile opensmile joblib matplotlib seaborn plotly streamlit ipykernel jupyter

# 5. Surgical compatibility fix for openSMILE + audformat / pyarrow under NumPy 1.x
.\.venv\Scripts\pip.exe install "pyarrow<18"

# 6. Register Jupyter kernel for notebook execution
.\.venv\Scripts\python.exe -m ipykernel install --user --name child_speech_project --display-name "Python 3.11 (child_speech_project)"

# 7. Freeze exact state
.\.venv\Scripts\pip.exe freeze > requirements.txt
```

---

## 8. Installed Package Versions (Key Libraries)

| Package | Version | Status |
| :--- | :---: | :--- |
| `python` | 3.11.9 | Verified (x64) |
| `torch` | 2.15.0+cpu | Verified (CPU-only, `cuda.is_available() == False`) |
| `torchvision` | 0.29.2+cpu | Verified |
| `torchaudio` | 2.11.1+cpu | Verified |
| `transformers` | 5.22.1 | Verified |
| `librosa` | 0.11.0 | Verified |
| `soundfile` | 0.14.0 | Verified |
| `opensmile` | 2.6.0 | Verified (`eGeMAPSv02` functionals functional) |
| `numpy` | 1.26.4 | Verified (NumPy 1.x ABI compliant) |
| `pyarrow` | 17.0.0 | Verified (Audformat bridge functional) |
| `pandas` | 3.0.6 | Verified |
| `scipy` | 1.17.1 | Verified |
| `scikit-learn` | 1.9.1 | Verified |
| `imbalanced-learn` | 0.14.2 | Verified |
| `catboost` | 1.2.10 | Verified |
| `joblib` | 1.6.0 | Verified |
| `matplotlib` | 3.11.2 | Verified |
| `seaborn` | 0.13.2 | Verified |
| `plotly` | 7.1.0 | Verified |
| `streamlit` | 1.66.1 | Verified |
| `ipykernel` | 7.4.0 | Verified |

---

## 9. Validation Test Results

A full automated verification test suite was executed against `.\.venv\Scripts\python.exe`:

- **Interpreter Verification:** `C:\Users\pvenk\Downloads\Apraxia\ml-child-speech-disorder-classification\.venv\Scripts\python.exe` (Python 3.11.9)
- **PyTorch Import & CPU Validation:** Imported successfully. `torch.cuda.is_available()` returned `False` (as expected). Tensor generation and math operations on CPU succeeded.
- **Transformers Import:** `from transformers import Wav2Vec2Processor, Wav2Vec2Model` imported cleanly without errors.
- **Audio Processing Imports:** `librosa` and `soundfile` loaded audio backends without DLL errors.
- **openSMILE Feature Extractor:** `opensmile.Smile(feature_set=opensmile.FeatureSet.eGeMAPSv02, feature_level=opensmile.FeatureLevel.Functionals)` initialized and configured successfully.
- **CatBoost Import:** `from catboost import CatBoostClassifier` succeeded.
- **Streamlit & Plotly:** Both imported cleanly and are ready to serve the demonstration app.
- **Jupyter Kernel Spec:** `jupyter kernelspec list` confirms `child_speech_project` is registered and maps to the `.venv` interpreter.
- **Model Training / Inference:** Confirmed **NOT executed** during Phase 1 to preserve strict scope.

---

## 10. Errors Encountered & Exact Resolutions

### Issue 1: Missing Python 3.11 Runtime
- **Symptom:** Host machine initially only had Python 3.14 installed. ML packages (`catboost`, `numba`, `scipy`) lack precompiled binary wheels on Windows for Python 3.14.
- **Resolution:** Python 3.11.9 was installed. The virtual environment was isolated via `py -3.11 -m venv .venv`.

### Issue 2: PyTorch CUDA Default on Windows
- **Symptom:** Standard `pip install torch` downloads ~2.8 GB CUDA wheels on Windows.
- **Resolution:** Targeted the official PyTorch CPU wheel index `https://download.pytorch.org/whl/cpu`.

### Issue 3: PyArrow / NumPy 2.x Conflict in openSMILE
- **Symptom:** Installing the latest `pyarrow` (26.0.1) caused `opensmile` initialization to fail with `pyarrow requires NumPy 2.0 or newer, found 1.26.4`.
- **Resolution:** Surgically installed `pyarrow<18` (`pyarrow==17.0.0`), which is natively compiled for NumPy 1.x. Validation immediately passed.

---

## 11. Required Supplementary Dataset Files

To proceed with Phase 2 (model verification and pipeline demonstration) without needing to download and segment the multi-gigabyte raw UltraSuite audio dataset, the following pre-extracted files are required from the author's Google Drive:

- **Source URL:** [Author's Google Drive Large Feature Files](https://drive.google.com/drive/folders/1b0xOoeCAfuvdx8_zl7M6oMR1QHbl9NkX?usp=sharing)
- **Target Files:**
  1. `df_embedding_extracted.csv`
  2. `egemaps_features.csv`
  3. `master_metadata.csv` (or the 3 cleaned metadata files: `upx_metadata_clean.csv`, `uxssd_metadata_clean.csv`, `uxtd_metadata_clean.csv`)

---

## 12. Exact Next Steps for Phase 2

1. **Obtain Supplementary CSV Files:** Download or place the required feature CSVs into the project root directory.
2. **Execute Model Training Pipeline (`04-final_code.ipynb`):**
   - Run data validation and feature integrity checks.
   - Run the speaker-independent validation and test evaluation using the pre-extracted features.
   - Train and serialize the final SVM classifier and profiling baselines into the 6 `.joblib` files.
3. **Launch & Verify Streamlit Application (`app.py`):**
   - Verify that `app.py` loads the newly generated `.joblib` artifacts and initializes `facebook/wav2vec2-base-960h`.
   - Perform a sample test screening using a verified test audio clip.
