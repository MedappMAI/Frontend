const fs = require('node:fs');
const path = require('node:path');
const local = require('./local-interactions');

const apiOrigin = 'http://185.246.118.249:8000';

async function fetchApi(route, params) {
  const url = new URL(route, apiOrigin);
  if (params) url.search = params.toString();
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new Error('Не удалось подключиться к серверу API.');
  }

  const result = await response.json().catch(() => null);
  if (!response.ok && !(response.status === 404 && result?.detail?.missing)) {
    throw new Error(`Сервер API вернул ошибку (HTTP ${response.status}).`);
  }
  return result;
}

function registerInteractionSource({ app, BrowserWindow, dialog, ipcMain }) {
  const preferencesPath = path.join(app.getPath('userData'), 'interaction-source.json');
  let settings = { mode: 'api', file: '' };
  let pickedFile = '';
  try {
    const saved = JSON.parse(fs.readFileSync(preferencesPath, 'utf8'));
    if (typeof saved.file === 'string' && ['api', 'local'].includes(saved.mode)) settings = saved;
  } catch (error) {
    if (error.code !== 'ENOENT') console.error(error);
  }

  ipcMain.handle('viewer-source:get', () => settings);
  ipcMain.handle('viewer-source:choose', async (event) => {
    const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), {
      properties: ['openFile'],
      filters: [{ name: 'SQLite', extensions: ['db', 'sqlite', 'sqlite3'] }]
    });
    if (result.canceled) return null;
    try {
      if (!fs.statSync(result.filePaths[0]).isFile()) throw new Error();
      local.validateDatabase(result.filePaths[0]);
    } catch {
      return { error: 'Не удалось открыть файл базы взаимодействий SQLite.' };
    }
    pickedFile = result.filePaths[0];
    return { file: pickedFile };
  });
  ipcMain.handle('viewer-source:save', (_event, mode, file) => {
    if (!['api', 'local'].includes(mode)) return { error: 'Выберите источник данных.' };
    if (mode === 'local' && (!file || (file !== settings.file && file !== pickedFile))) {
      return { error: 'Выберите файл базы данных.' };
    }
    const next = { mode, file: file === pickedFile && file ? file : settings.file };
    const changed = next.mode !== settings.mode || (mode === 'local' && next.file !== settings.file);
    try {
      fs.writeFileSync(preferencesPath + '.tmp', JSON.stringify(next));
      fs.renameSync(preferencesPath + '.tmp', preferencesPath);
    } catch {
      return { error: 'Не удалось сохранить настройки.' };
    }
    settings = next;
    return { changed };
  });

  ipcMain.handle('viewer-api:objects', () => settings.mode === 'local'
    ? local.listObjects(settings.file)
    : fetchApi('/v1/object/all'));
  ipcMain.handle('viewer-api:check', (_event, names) => {
    if (!Array.isArray(names) || !names.length || !names.every((name) => typeof name === 'string')) {
      throw new Error('Укажите препараты или диагнозы.');
    }
    if (settings.mode === 'local') return local.checkInteractions(settings.file, names);
    const params = new URLSearchParams(names.map((name) => ['objects', name]));
    return fetchApi('/v1/interaction/check', params);
  });
  ipcMain.handle('viewer-api:database-version', () => settings.mode === 'local'
    ? { localFile: path.basename(settings.file) }
    : fetchApi('/v1/database/version'));
}

module.exports = { registerInteractionSource };
