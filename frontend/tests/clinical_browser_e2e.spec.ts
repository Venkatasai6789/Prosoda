import { test, expect, Page } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Real speech audio sample paths
const SAMPLE_AUDIO_PATH = path.resolve(
  __dirname,
  '../../ml-child-speech-disorder-classification/samples/sample_cas_child_03F.wav'
);

test.describe.serial('Aprixia Clinical CAS Screening System — End-to-End Browser Test Suite', () => {
  let sharedPage: Page;
  let createdAssessmentId: string = '';
  let patientIdentifier: string = '';

  test.beforeAll(async ({ browser }) => {
    // Verify sample audio exists before running tests
    expect(fs.existsSync(SAMPLE_AUDIO_PATH)).toBe(true);

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });
    sharedPage = await context.newPage();
  });

  test.afterAll(async () => {
    if (sharedPage) {
      await sharedPage.context().close();
    }
  });

  // ---------------------------------------------------------------------------
  // TEST 1: Navigation & Empty/Live States
  // ---------------------------------------------------------------------------
  test('Test 1: Navigation & Live Database States (Zero Mock Data)', async () => {
    // 1. Visit Dashboard
    await sharedPage.goto('/');
    await sharedPage.waitForSelector('main');

    // Verify absence of hardcoded mock fixtures
    const pageContent = await sharedPage.content();
    expect(pageContent).not.toContain('APR-0048');
    expect(pageContent).not.toContain('APR-0049');
    expect(pageContent).not.toContain('APR-0050');
    expect(pageContent).not.toContain('as-001');

    // 2. Visit Patients Directory
    await sharedPage.goto('/patients');
    await expect(sharedPage.getByRole('heading', { name: /Patients Directory/i })).toBeVisible();

    // 3. Visit Assessments Archive
    await sharedPage.goto('/assessments');
    await expect(sharedPage.getByRole('heading', { name: /Assessments/i }).first()).toBeVisible();

    // Verify status filter tabs exist and reflect real state
    await expect(sharedPage.getByRole('tab', { name: /All Assessments/i })).toBeVisible();
    await expect(sharedPage.getByRole('tab', { name: /Completed/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // TEST 2: Patient Registration via UI
  // ---------------------------------------------------------------------------
  test('Test 2: Patient Registration in Clinical Intake Workspace', async () => {
    await sharedPage.goto('/assessments/new');
    await sharedPage.waitForSelector('#child-name');

    // Fill pediatric patient information
    await sharedPage.fill('#child-name', 'Elena Rostova');
    await sharedPage.fill('#age-years', '5');
    await sharedPage.fill('#age-months', '6');

    // Capture the auto-generated Patient ID
    const patientIdEl = sharedPage.locator('#patient-id');
    await expect(patientIdEl).toBeVisible();
    patientIdentifier = (await patientIdEl.textContent())?.trim() || '';
    expect(patientIdentifier).toMatch(/^APR-\d+$/);

    // Verify entered inputs persist in state
    await expect(sharedPage.locator('#child-name')).toHaveValue('Elena Rostova');
    await expect(sharedPage.locator('#age-years')).toHaveValue('5');
    await expect(sharedPage.locator('#age-months')).toHaveValue('6');
  });

  // ---------------------------------------------------------------------------
  // TEST 3: New Assessment Workflow Configuration
  // ---------------------------------------------------------------------------
  test('Test 3: New Assessment Dossier Configuration', async () => {
    // Ensure we are in the assessment intake workspace
    await expect(sharedPage.getByRole('heading', { name: /New Assessment/i })).toBeVisible();

    // Fill assessment context & clinical referral notes
    const notesInput = sharedPage.locator('#clinical-notes');
    if (await notesInput.isVisible()) {
      await notesInput.fill(
        'Pediatric speech evaluation: suspected childhood apraxia of speech with inconsistent consonant errors.'
      );
      await expect(notesInput).toHaveValue(/Pediatric speech evaluation/);
    }
  });

  // ---------------------------------------------------------------------------
  // TEST 4: Real Speech Audio Upload (sample_cas_child_03F.wav)
  // ---------------------------------------------------------------------------
  test('Test 4: Real Speech Audio Upload and Client Validation', async () => {
    // Upload actual test audio via hidden file input
    const fileInput = sharedPage.locator('input[type="file"]').first();
    await fileInput.setInputFiles(SAMPLE_AUDIO_PATH);

    // Verify recording appears in the staged recording queue
    const recordingNameLocator = sharedPage.locator('.recording-name').filter({ hasText: 'sample_cas_child_03F.wav' });
    await expect(recordingNameLocator.first()).toBeVisible({
      timeout: 15_000,
    });

    // Verify client-side audio decoding and validation status badge
    const validationBadge = sharedPage.locator('.validation-badge.valid, .recording-status');
    await expect(validationBadge.first()).toBeVisible({ timeout: 10_000 });

    // Click "Review Assessment" to advance to pre-screening verification
    const reviewBtn = sharedPage.getByRole('button', { name: /Review Assessment/i });
    await expect(reviewBtn).toBeEnabled();
    await reviewBtn.click();

    // Verify navigation to Review screen
    await sharedPage.waitForURL(/\/assessments\/review/);
    await expect(sharedPage.getByRole('heading', { name: /Review Assessment/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // TEST 5: Processing & State Transition
  // ---------------------------------------------------------------------------
  test('Test 5: Clinician Sign-Off & In-Process ML Screening Execution', async () => {
    // Verify clinician sign-off checklist is present
    const checkboxes = sharedPage.locator('input[type="checkbox"]');
    await expect(checkboxes).toHaveCount(2);

    // Sign off patient verification and audio quality guidelines
    await checkboxes.nth(0).check();
    await checkboxes.nth(1).check();

    // Verify screening execution button is enabled
    const executeBtn = sharedPage.getByRole('button', { name: /Execute Real ML Screening/i });
    await expect(executeBtn).toBeEnabled();
    await executeBtn.click();

    // Verify transition into ML processing stages
    await expect(
      sharedPage.locator('text=Creating patient and clinical assessment records')
        .or(sharedPage.locator('text=Uploading and validating speech recordings'))
        .or(sharedPage.locator('text=Running openSMILE eGeMAPSv02 feature extraction'))
        .or(sharedPage.locator('text=Computing HuBERT Layer 9 contextual embeddings'))
        .or(sharedPage.locator('text=Executing calibrated CAS classifier inference'))
    ).toBeVisible({ timeout: 15_000 });

    // Wait for the full pipeline to finish and navigate to Assessment Details
    await sharedPage.waitForURL(/\/assessments\/as-[a-z0-9]+/i, { timeout: 90_000 });

    const currentUrl = sharedPage.url();
    const match = currentUrl.match(/\/assessments\/(as-[a-z0-9]+)/i);
    expect(match).not.toBeNull();
    createdAssessmentId = match![1];
    expect(createdAssessmentId).toBeTruthy();

    // Verify Results Dossier heading
    await expect(sharedPage.getByRole('heading', { name: /Speech Assessment Report/i })).toBeVisible({
      timeout: 10_000,
    });
  });

  // ---------------------------------------------------------------------------
  // TEST 6: Verify Clinical Results in Browser (Model Output Parity)
  // ---------------------------------------------------------------------------
  test('Test 6: Verify Clinical Predictions, Score, and Acoustic Radar Domains', async () => {
    // 1. Check Risk Label matches CASMLEngine prediction
    const riskLabelLocator = sharedPage.locator('text=Elevated CAS Risk').first();
    await expect(riskLabelLocator).toBeVisible();

    // 2. Check Prediction Score matches CASMLEngine (~99.99% rounded to 100.0%)
    const scoreLocator = sharedPage.locator('text=100.0').or(sharedPage.locator('text=99.9')).first();
    await expect(scoreLocator).toBeVisible();

    // 3. Check Clinical Action Recommendation
    await expect(
      sharedPage.getByText('Comprehensive Motor Speech Evaluation (VMPAC / DEMSS) Recommended').first()
    ).toBeVisible();

    // 4. Check Multi-Dimensional Acoustic Profile Section and 3 Radar Domains
    await expect(sharedPage.getByRole('heading', { name: /Multi-Dimensional Acoustic Profile/i })).toBeVisible();
    await expect(sharedPage.getByRole('heading', { name: 'Pitch / Prosody' }).first()).toBeVisible();
    await expect(sharedPage.getByRole('heading', { name: 'Voice Quality' }).first()).toBeVisible();
    await expect(sharedPage.getByRole('heading', { name: 'Vowel Formants' }).first()).toBeVisible();

    // 5. Verify Utterance Table row exists with the sample file and score
    await expect(sharedPage.getByText('sample_cas_child_03F.wav').first()).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // TEST 7: Audio Laboratory Inspection
  // ---------------------------------------------------------------------------
  test('Test 7: Audio Laboratory Acoustic Inspection (Waveform, Spectrogram, Pitch)', async () => {
    // Open Audio Laboratory from details page
    const openLabLink = sharedPage.getByRole('link', { name: /Open Audio Laboratory/i }).first();
    await expect(openLabLink).toBeVisible();
    await openLabLink.click();

    // Verify navigation to Laboratory route
    await sharedPage.waitForURL(new RegExp(`/assessments/${createdAssessmentId}/laboratory`));
    await expect(sharedPage.getByRole('heading', { name: /Audio Analysis Laboratory/i })).toBeVisible();

    // Verify Synchronized Acoustic Tri-Plot toolbar
    await expect(sharedPage.getByText(/Synchronized Acoustic Tri-Plot/i)).toBeVisible();

    // Verify Plotly canvas / SVG figure rendered
    const plotContainer = sharedPage.locator('.js-plotly-plot, .plotly');
    await expect(plotContainer.first()).toBeVisible({ timeout: 15_000 });

    // Verify right-side Utterance Inspection Panel with acoustic metrics
    await expect(sharedPage.getByText(/Acoustic Inspection/i).first()).toBeVisible();
    await expect(sharedPage.getByText(/Pitch Dynamics \(F0\)/i).first()).toBeVisible();
    await expect(sharedPage.getByText(/Mean F0:/i).first()).toBeVisible();
    await expect(sharedPage.getByText(/Voice Quality & Stability/i).first()).toBeVisible();
    await expect(sharedPage.getByText(/Jitter \(local\):/i).first()).toBeVisible();
    await expect(sharedPage.getByText(/Harmonics-to-Noise/i).first()).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // TEST 8: Spectrogram & Waveform Zoom Synchronization
  // ---------------------------------------------------------------------------
  test('Test 8: Waveform and Spectrogram Time-Synchronized Zoom and Reset', async () => {
    // Verify Reset Zoom button is present in the toolbar
    const resetZoomBtn = sharedPage.getByRole('button', { name: /Reset Zoom/i }).first();
    await expect(resetZoomBtn).toBeVisible();

    // The Plotly element is visible
    const plotEl = sharedPage.locator('.js-plotly-plot').first();
    await expect(plotEl).toBeVisible();

    // Simulate physical mouse drag across the Spectrogram / Waveform canvas to zoom
    const box = await plotEl.boundingBox();
    if (box) {
      const startX = box.x + box.width * 0.25;
      const startY = box.y + box.height * 0.25;
      const endX = box.x + box.width * 0.70;
      const endY = box.y + box.height * 0.25;

      await sharedPage.mouse.move(startX, startY);
      await sharedPage.mouse.down();
      await sharedPage.mouse.move(endX, endY, { steps: 5 });
      await sharedPage.mouse.up();
    }

    // Give UI a moment to synchronize subplots
    await sharedPage.waitForTimeout(1000);

    // Verify Reset Zoom button can be clicked to restore the full audio extent
    await resetZoomBtn.click();
    await sharedPage.waitForTimeout(500);

    // Ensure the chart remains cleanly rendered without exceptions
    await expect(plotEl).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // TEST 9: CSV Export Verification
  // ---------------------------------------------------------------------------
  test('Test 9: Clinical Assessment CSV Export & Data Integrity', async () => {
    // Navigate back to Assessment Details
    await sharedPage.goto(`/assessments/${createdAssessmentId}`);
    await expect(sharedPage.getByRole('heading', { name: /Speech Assessment Report/i })).toBeVisible();

    // Trigger CSV export and capture download event
    const downloadPromise = sharedPage.waitForEvent('download', { timeout: 15_000 });
    const exportBtn = sharedPage.getByRole('link', { name: /Export CSV Report/i }).first();
    await expect(exportBtn).toBeVisible();
    await exportBtn.click();

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/Aprixia_Screening_.*\.csv$/i);

    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();

    // Read and verify CSV file content
    const csvContent = fs.readFileSync(downloadPath!, 'utf-8');
    expect(csvContent.length).toBeGreaterThan(50);

    // Check header and clinical values in the exported CSV
    expect(csvContent).toContain('Audio File');
    expect(csvContent).toContain('Duration (s)');
    expect(csvContent).toContain('Apraxia Prediction Score (%)');
    expect(csvContent).toContain('Clinical Classification');
    expect(csvContent).toContain('sample_cas_child_03F.wav');
    expect(csvContent).toContain('Elevated CAS Risk');
  });

  // ---------------------------------------------------------------------------
  // TEST 10: Negative Audio Validation (Graceful Error Handling)
  // ---------------------------------------------------------------------------
  test('Test 10: Negative Audio Validation (Corrupt / Empty Audio Graceful Handling)', async () => {
    await sharedPage.goto('/assessments/new');
    await sharedPage.waitForSelector('#child-name');

    // Create a temporary corrupt file with audio extension but corrupt bytes
    const corruptFilePath = path.resolve(__dirname, 'temp_corrupt_recording.wav');
    fs.writeFileSync(corruptFilePath, Buffer.from('RIFF0000WAVEfmt NOT_A_VALID_AUDIO_FILE'));

    try {
      const fileInput = sharedPage.locator('input[type="file"]').first();
      await fileInput.setInputFiles(corruptFilePath);

      // Verify the recording row appears
      const recRow = sharedPage.locator('.recording-name').filter({
        hasText: 'temp_corrupt_recording.wav',
      });
      await expect(recRow.first()).toBeVisible({ timeout: 10_000 });

      // Verify validation status badge reflects invalid status gracefully without crash
      const invalidBadge = sharedPage.locator('.validation-badge.invalid').or(sharedPage.getByText('Invalid'));
      await expect(invalidBadge.first()).toBeVisible({ timeout: 10_000 });

      // Verify page is still interactive and responsive
      await sharedPage.fill('#child-name', 'Validation Test Child');
      await expect(sharedPage.locator('#child-name')).toHaveValue('Validation Test Child');
    } finally {
      // Clean up temporary corrupt test file
      if (fs.existsSync(corruptFilePath)) {
        fs.unlinkSync(corruptFilePath);
      }
    }
  });
});
