const settingsDialog = document.getElementById('viewer-settings');
const modeInput = document.getElementById('interaction-mode');
const databaseSettings = document.getElementById('local-database-settings');
const databaseLabel = document.getElementById('selected-database');
const settingsError = document.getElementById('settings-error');
const settingsForm = document.getElementById('settings-form');
let databaseFile = '';

function renderSourceSettings() {
  databaseSettings.hidden = modeInput.value !== 'local';
  databaseLabel.textContent = databaseFile || 'Файл не выбран';
}

document.getElementById('open-settings').addEventListener('click', async () => {
  settingsError.textContent = '';
  settingsDialog.showModal();
  try {
    const { mode, file } = await window.viewerApi.getSource();
    modeInput.value = mode;
    databaseFile = file;
    renderSourceSettings();
  } catch {
    settingsError.textContent = 'Не удалось загрузить настройки.';
  }
});

modeInput.addEventListener('change', renderSourceSettings);
document.getElementById('close-settings').addEventListener('click', () => settingsDialog.close());

document.getElementById('choose-database').addEventListener('click', async () => {
  settingsError.textContent = '';
  try {
    const result = await window.viewerApi.chooseDatabase();
    if (!result) return;
    if (result.error) {
      settingsError.textContent = result.error;
      return;
    }
    databaseFile = result.file;
    renderSourceSettings();
  } catch {
    settingsError.textContent = 'Не удалось выбрать файл базы.';
  }
});

settingsForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  settingsError.textContent = '';
  const submit = event.submitter;
  submit.disabled = true;
  try {
    const result = await window.viewerApi.saveSource(modeInput.value, databaseFile);
    if (result.error) {
      settingsError.textContent = result.error;
      return;
    }
    settingsDialog.close();
    if (result.changed) window.location.reload();
  } catch {
    settingsError.textContent = 'Не удалось сохранить настройки.';
  } finally {
    submit.disabled = false;
  }
});
