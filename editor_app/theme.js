const root = document.documentElement;
let darkTheme = window.editorTheme.isDark();
root.classList.toggle('dark-theme', darkTheme);

document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle input');
    toggle.checked = darkTheme;

    toggle.addEventListener('change', () => {
        darkTheme = toggle.checked;
        root.classList.toggle('dark-theme', darkTheme);
        window.editorTheme.setDark(darkTheme);
    });
});
