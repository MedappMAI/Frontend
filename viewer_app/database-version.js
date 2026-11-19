async function showDatabaseVersion() {
  const label = document.getElementById('database-version');
  const tooltip = document.getElementById('database-loaded-at');

  try {
    const { version, loaded_at, localFile } = await window.viewerApi.getDatabaseVersion();
    if (localFile) {
      label.textContent = `Локальная база данных · ${localFile}`;
      return;
    }
    if (typeof version !== 'string' || !version.trim()) throw new Error('Invalid database version');
    label.textContent = `Версия базы данных ${version}`;

    const date = typeof loaded_at === 'string' ? new Date(loaded_at) : new Date(NaN);
    if (Number.isNaN(date.getTime())) return;

    const formatted = new Intl.DateTimeFormat('ru-RU', {
      timeZone: '+03:00',
      dateStyle: 'short',
      timeStyle: 'medium'
    }).format(date);
    tooltip.dateTime = date.toISOString();
    tooltip.textContent = `Загружено ${formatted}`;
    tooltip.hidden = false;
    label.tabIndex = 0;
    label.setAttribute('aria-describedby', tooltip.id);
  } catch {
    label.textContent = 'Версия базы данных недоступна';
  }
}

showDatabaseVersion();
