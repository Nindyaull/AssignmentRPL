const API_BASE = '/api/v1/pengajuan-beasiswa';
const STEP_CONFIG = [
  {
    title: 'Data Pribadi Mahasiswa',
    description: 'Mulai dengan melengkapi identitas diri Anda.',
    names: ['nama', 'nim', 'email', 'telepon', 'tempatLahir', 'tanggalLahir', 'jenisKelamin', 'nik', 'alamatDomisili'],
  },
  {
    title: 'Informasi Akademik & Beasiswa',
    description: 'Isi informasi program studi dan beasiswa yang diajukan.',
    names: ['prodi', 'semester', 'ipk', 'jenisBeasiswa', 'penghasilanOrtu'],
  },
  {
    title: 'Alasan Pengajuan',
    description: 'Ceritakan alasan dan motivasi Anda mengajukan beasiswa.',
    names: ['alasan'],
  },
];

const form = document.querySelector('#application-form');
const loading = document.querySelector('#form-loading');
const formContent = document.querySelector('#form-content');
const panelsHost = document.querySelector('#field-panels');
const alertBox = document.querySelector('#form-alert');
const previousButton = document.querySelector('#previous-button');
const nextButton = document.querySelector('#next-button');
const submitButton = document.querySelector('#submit-button');
const successCard = document.querySelector('#success-card');
const stepperCard = document.querySelector('#stepper-card');

let formFields = [];
let currentStep = 0;
let isSubmitting = false;

function setAlert(message, type = 'error') {
  alertBox.textContent = message;
  alertBox.className = `form-alert ${type === 'success' ? 'form-alert-success' : ''}`;
  alertBox.hidden = !message;
}

function createField(field) {
  const wrapper = document.createElement('div');
  wrapper.className = `field${field.type === 'textarea' ? ' field-full' : ''}`;
  wrapper.dataset.field = field.name;

  const label = document.createElement('label');
  label.htmlFor = `field-${field.name}`;
  label.append(document.createTextNode(field.label));
  if (field.required) {
    const mark = document.createElement('span');
    mark.className = 'required-mark';
    mark.textContent = ' *';
    label.append(mark);
  }
  wrapper.append(label);

  let control;
  if (field.type === 'select') {
    control = document.createElement('select');
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = field.placeholder ?? 'Pilih pilihan';
    control.append(placeholder);
    for (const optionValue of field.options ?? []) {
      const option = document.createElement('option');
      option.value = optionValue;
      option.textContent = optionValue;
      control.append(option);
    }
  } else if (field.type === 'textarea') {
    control = document.createElement('textarea');
    control.rows = field.rows ?? 4;
    control.placeholder = field.placeholder ?? 'Masukkan keterangan...';
  } else {
    control = document.createElement('input');
    control.type = field.type;
    if (field.type === 'number') {
      if (field.step !== undefined) control.step = String(field.step);
      if (field.min !== undefined) control.min = String(field.min);
      if (field.max !== undefined) control.max = String(field.max);
    }
    if (field.inputMode) control.inputMode = field.inputMode;
    if (field.placeholder && field.type !== 'date') control.placeholder = field.placeholder;
    if (field.type === 'date') {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      control.max = `${now.getFullYear()}-${month}-${day}`;
    }
  }

  if ((field.type === 'textarea' || field.type === 'text' || field.type === 'email' || field.type === 'tel') && field.maxLength !== undefined) {
    control.maxLength = field.maxLength;
  }
  if (field.name === 'nim') control.pattern = '[0-9]{8}';
  if (field.name === 'nik') control.pattern = '[0-9]{16}';
  if (field.name === 'telepon') control.pattern = '\\+?[0-9]{10,15}';

  control.id = `field-${field.name}`;
  control.name = field.name;
  control.dataset.fieldName = field.name;
  control.required = Boolean(field.required);
  control.autocomplete = field.autocomplete ?? 'off';
  wrapper.append(control);

  if (field.hint) {
    const hint = document.createElement('p');
    hint.className = 'field-hint';
    hint.textContent = field.hint;
    wrapper.append(hint);
  }

  const error = document.createElement('p');
  error.className = 'field-error';
  error.dataset.errorFor = field.name;
  wrapper.append(error);
  return wrapper;
}

function renderFormFields(fields) {
  panelsHost.replaceChildren();
  STEP_CONFIG.forEach((step, index) => {
    const panel = document.createElement('section');
    panel.className = 'field-panel';
    panel.dataset.stepPanel = String(index);
    const grid = document.createElement('div');
    grid.className = 'field-grid';
    for (const name of step.names) {
      const field = fields.find((item) => item.name === name);
      if (field) grid.append(createField(field));
    }
    panel.append(grid);
    panelsHost.append(panel);
  });
}

function clearFieldErrors() {
  form.querySelectorAll('[data-error-for]').forEach((element) => { element.textContent = ''; });
  form.querySelectorAll('[data-field-name]').forEach((element) => { element.removeAttribute('aria-invalid'); });
  setAlert('');
}

function updateStepper() {
  const step = STEP_CONFIG[currentStep];
  document.querySelector('#step-count').textContent = `Langkah ${currentStep + 1} dari ${STEP_CONFIG.length}`;
  document.querySelector('#step-name').textContent = step.title.replace('Informasi ', '').replace(' Mahasiswa', '');
  document.querySelector('#step-progress').style.width = `${((currentStep + 1) / STEP_CONFIG.length) * 100}%`;
  document.querySelector('#panel-number').textContent = String(currentStep + 1);
  document.querySelector('#panel-title').textContent = step.title;
  document.querySelector('#panel-description').textContent = step.description;

  form.querySelectorAll('[data-step-panel]').forEach((panel, index) => {
    panel.hidden = index !== currentStep;
  });
  document.querySelectorAll('.step-item').forEach((item, index) => {
    item.classList.toggle('active', index === currentStep);
    item.classList.toggle('done', index < currentStep);
  });
  previousButton.hidden = currentStep === 0;
  nextButton.hidden = currentStep === STEP_CONFIG.length - 1;
  submitButton.hidden = currentStep !== STEP_CONFIG.length - 1;
  clearFieldErrors();
}

function stepIsValid() {
  const activePanel = form.querySelector(`[data-step-panel="${currentStep}"]`);
  const controls = [...activePanel.querySelectorAll('input, select, textarea')];
  for (const control of controls) {
    if (!control.checkValidity()) {
      control.reportValidity();
      control.focus();
      return false;
    }
  }
  return true;
}

function formPayload() {
  const payload = {};
  for (const field of formFields) {
    const control = form.querySelector(`[name="${field.name}"]`);
    if (!control || control.value.trim() === '') continue;
    payload[field.name] = field.type === 'number' ? Number(control.value) : control.value.trim();
  }
  return payload;
}

function showServerErrors(errors = {}) {
  const firstInvalidName = Object.keys(errors)[0];
  const stepIndex = STEP_CONFIG.findIndex((step) => step.names.includes(firstInvalidName));
  if (stepIndex >= 0) {
    currentStep = stepIndex;
    updateStepper();
  }
  for (const [name, message] of Object.entries(errors)) {
    const control = form.querySelector(`[name="${name}"]`);
    const error = form.querySelector(`[data-error-for="${name}"]`);
    if (control) control.setAttribute('aria-invalid', 'true');
    if (error) error.textContent = message;
  }
  if (firstInvalidName) form.querySelector(`[name="${firstInvalidName}"]`)?.focus();
  setAlert('Periksa kembali data yang ditandai.');
}

async function loadForm() {
  try {
    const response = await fetch(`${API_BASE}/form`);
    if (!response.ok) throw new Error('Struktur formulir tidak dapat dimuat.');
    const schema = await response.json();
    formFields = schema.fields;
    renderFormFields(formFields);
    loading.hidden = true;
    formContent.hidden = false;
    stepperCard.hidden = false;
    updateStepper();
  } catch (error) {
    loading.replaceChildren();
    const message = document.createElement('p');
    message.textContent = `${error.message} Pastikan server berjalan, lalu muat ulang halaman.`;
    loading.append(message);
  }
}

async function submitApplication(event) {
  event.preventDefault();
  if (isSubmitting || !stepIsValid()) return;

  isSubmitting = true;
  submitButton.disabled = true;
  submitButton.textContent = 'Mengirim...';
  clearFieldErrors();

  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formPayload()),
    });
    const result = await response.json();
    if (!response.ok) {
      if (result.errors) showServerErrors(result.errors);
      else setAlert(result.message ?? 'Pengajuan belum dapat dikirim.');
      return;
    }

    formContent.hidden = true;
    stepperCard.hidden = true;
    form.hidden = true;
    successCard.hidden = false;
    document.querySelector('#receipt-number').textContent = `PB-${String(result.id).padStart(5, '0')}`;
    document.querySelector('#success-message').textContent = `Pengajuan atas nama ${result.nama} telah diterima dengan status ${result.status}.`;
    successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch {
    setAlert('Tidak dapat terhubung ke server. Periksa koneksi dan coba kembali.');
  } finally {
    isSubmitting = false;
    submitButton.disabled = false;
    submitButton.innerHTML = 'Kirim Pengajuan <span aria-hidden="true">→</span>';
  }
}

nextButton.addEventListener('click', () => {
  if (!stepIsValid()) return;
  currentStep = Math.min(currentStep + 1, STEP_CONFIG.length - 1);
  updateStepper();
  document.querySelector('#form-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

previousButton.addEventListener('click', () => {
  currentStep = Math.max(currentStep - 1, 0);
  updateStepper();
});

form.addEventListener('submit', submitApplication);
form.addEventListener('input', (event) => {
  const name = event.target.dataset.fieldName;
  if (!name) return;
  event.target.removeAttribute('aria-invalid');
  const error = form.querySelector(`[data-error-for="${name}"]`);
  if (error) error.textContent = '';
});

document.querySelector('#new-application-button').addEventListener('click', () => {
  form.reset();
  form.hidden = false;
  formContent.hidden = false;
  successCard.hidden = true;
  stepperCard.hidden = false;
  currentStep = 0;
  updateStepper();
  document.querySelector('#pengajuan').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('#nav-toggle').addEventListener('click', () => {
  const button = document.querySelector('#nav-toggle');
  const links = document.querySelector('#nav-links');
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  links.classList.toggle('open', !expanded);
});

document.querySelectorAll('#nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelector('#nav-links').classList.remove('open');
    document.querySelector('#nav-toggle').setAttribute('aria-expanded', 'false');
  });
});

loadForm();
