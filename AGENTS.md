# Repository Guidelines

## Project Structure

- `editor_app/` is the Electron SQLite editor. `pharmmain/` contains the database selection screen, and `pharmsub/` contains the interaction editor.
- `viewer_app/` is the Electron API client. `docmain/` contains the welcome screen, and `docsub/` contains the interaction checker. `theme.js` and `database-version.js` serve both screens.
- Each app has its own `package.json` and lockfile. `main.js` runs in Electron’s main process, and `preload.js` exposes IPC methods to the renderer. Keep screen-specific HTML, CSS, JavaScript, and `img/` assets with their screens.

## Build and Development

Use Node.js 22.12 or newer. From either app directory, run `npm ci` to install locked dependencies, then `npm start` to launch Electron. The editor’s install step prepares its native dependencies.

From the repository root, build and start the viewer container:

```sh
docker build -t medapp-viewer ./viewer_app
docker run --rm -p 127.0.0.1:6080:6080 medapp-viewer
```

Open `http://127.0.0.1:6080/vnc.html?autoconnect=1&resize=scale`. Keep the port bound to loopback because the noVNC display has no password.

## Coding Style

Use CommonJS in Electron main and preload code and plain JavaScript in the renderer. Match the edited file’s indentation. Shared viewer scripts and CSS generally use two spaces, while editor scripts and page markup generally use four. Use camelCase for JavaScript names and kebab-case for CSS classes. Keep user-facing copy in Russian where the surrounding interface uses Russian. The repository has no configured formatter or linter.

## Testing

There is no configured test suite or coverage target. The viewer’s `npm test` is a failing placeholder. Run `node --check <changed-file.js>` and `git diff --check`. Smoke-test the changed workflow in Electron. Use a disposable SQLite database for editor changes. For viewer API or UI changes, check success and failure states, narrow windows, and both themes when relevant.

## Commits and Pull Requests

Recent commits use short prefixes such as `feat(viewer):`, `fix(viewer):`, and `build:`. Use an imperative summary, such as `fix(viewer): show catalog errors`. In the pull request, describe the change and how you verified it, link related issues when available, and include screenshots for visible changes.
