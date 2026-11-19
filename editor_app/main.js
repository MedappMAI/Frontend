const sqlite = require('node:sqlite');
const { app, BrowserWindow, ipcMain, dialog } = require('electron/main');
const path = require("path");
const fs = require("node:fs");

const iconPath = path.join(__dirname, "assets", "icon.png");
let darkTheme = false;

let db = new sqlite.DatabaseSync(":memory:");
let dbPath = null;

const createWindow = () => {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        icon: iconPath,
        webPreferences: {
            preload: path.join(__dirname, "preload.js")
        }
    });
    win.setMenuBarVisibility(false);

    win.loadFile('pharmmain/index.html');
};

app.whenReady().then(() => {
    app.dock?.setIcon(iconPath);
    const themePath = path.join(app.getPath('userData'), 'editor-theme');
    try {
        darkTheme = fs.readFileSync(themePath, 'utf8') === 'dark';
    } catch (error) {
        if (error.code !== 'ENOENT') console.error(error);
    }

    ipcMain.on('editor-theme:get', (event) => {
        event.returnValue = darkTheme;
    });
    ipcMain.on('editor-theme:set', (_event, enabled) => {
        if (typeof enabled !== 'boolean') return;
        darkTheme = enabled;
        try {
            fs.writeFileSync(themePath, enabled ? 'dark' : 'light');
        } catch (error) {
            console.error(error);
        }
    });

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

ipcMain.handle("select-object-type", async(event, message) =>
{
    const options = ["class", "substance", "disease", "Отмена (не добавлять)"];
    const cancelButton = options.length - 1;

    const res = await dialog.showMessageBox({
        message: message,
        type: "question",
        buttons: options,
        defaultId: cancelButton,
        cancelId: cancelButton
    });

    if(res.response == cancelButton)
    {
        return { canceled: true };
    }

    return { selectedType: options[res.response], canceled: false };
});

ipcMain.handle("open-database", async() =>
{
    const res = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
            { name: 'База данных SQLite', extensions: ['db'] }
        ]
    });

    if(res.canceled || res.filePaths.length == 0)
    {
        return false;
    }
    const path = res.filePaths[0];

    if(db != null)
    {
        db.close();
        db = null;
    }

    const connectedDb = new sqlite.DatabaseSync(path);
    const data = connectedDb.serialize();
    connectedDb.close();
    db = new sqlite.DatabaseSync(":memory:");
    db.deserialize(data);
  
    dbPath = path;
    return true;
});

ipcMain.handle("new-database", async() =>
{
    if(db != null)
    {
        db.close();
        db = null;
    }

    db = new sqlite.DatabaseSync(":memory:");
    db.exec('CREATE TABLE "interactions" ("id" INTEGER, "comment" TEXT, "level" TEXT, PRIMARY KEY("id" AUTOINCREMENT))');
    db.exec('CREATE TABLE "interactions_objects" ("interaction_id" INTEGER, "object_id" INTEGER)');
    db.exec('CREATE TABLE "object_classes" ("id_object" INTEGER, "id_class" INTEGER)');
    db.exec('CREATE TABLE "objects" ("id" INTEGER, "name" TEXT, "type" TEXT, PRIMARY KEY("id" AUTOINCREMENT))');
    
    dbPath = null;
});

ipcMain.handle("save-database", async() =>
{
    if(db == null)
    {
        return false;
    }

    if(dbPath == null || !fs.existsSync(dbPath))
    {
        const res = await dialog.showSaveDialog({
            filters: [
                { name: 'База данных SQLite', extensions: ['db'] }
            ]
        });

        if(res.canceled || res.filePath.length == 0)
        {
            return false;
        }
        dbPath = res.filePath;
    }

    fs.writeFileSync(dbPath, Buffer.from(db.serialize()));
    return true;
});

ipcMain.handle("get-all-interactions", async() =>
{
    if(db == null)
    {
        return [];
    }

    const sql = db.createTagStore();
    const res = sql.all`SELECT * FROM interactions ORDER BY id`;
    return res;
});

ipcMain.handle("get-interaction-components", async(events, id) =>
{
    if(db == null)
    {
        return [];
    }

    const sql = db.createTagStore();
    const res = sql.all`SELECT DISTINCT objects.* FROM objects INNER JOIN interactions_objects ON interactions_objects.object_id = objects.id WHERE interactions_objects.interaction_id = ${id}`;
    return res;
});

ipcMain.handle("get-object-by-name", async(events, name) =>
{
    if(db == null)
    {
        return [];
    }

    const sql = db.createTagStore();
    const res = sql.get`SELECT * FROM objects WHERE name = ${name}`;
    return res;
});

ipcMain.handle("set-comment", async(event, id, comment) =>
{
    if(db == null)
    {
        return false;
    }

    const sql = db.createTagStore();
    sql.run`UPDATE interactions SET comment = ${comment} WHERE id = ${id}`;
    return true;
});

ipcMain.handle("set-level", async(event, id, level) =>
{
    if(db == null)
    {
        return false;
    }

    const sql = db.createTagStore();
    sql.run`UPDATE interactions SET level = ${level} WHERE id = ${id}`;
    return true;
});

ipcMain.handle("create-interaction", async(event, comment, level) =>
{
    if(db == null)
    {
        return null;
    }

    const sql = db.createTagStore();
    sql.run`INSERT INTO interactions (comment, level) VALUES (${comment}, ${level})`;
    const newID = sql.get`SELECT seq FROM sqlite_sequence WHERE name = 'interactions'`.seq;
    const newInteraction = sql.get`SELECT * FROM interactions WHERE id = ${newID}`;
    return newInteraction;
});

ipcMain.handle("create-interaction-with-id", async(event, id, comment, level) =>
{
    if(db == null)
    {
        return null;
    }

    const sql = db.createTagStore();
    sql.run`INSERT INTO interactions (id, comment, level) VALUES (${id}, ${comment}, ${level})`;
    const newInteraction = sql.get`SELECT * FROM interactions WHERE id = ${id}`;
    return newInteraction;
});

ipcMain.handle("create-object", async(event, name, type) =>
{
    if(db == null)
    {
        return null;
    }

    const sql = db.createTagStore();
    sql.run`INSERT INTO objects (name, type) VALUES (${name}, ${type})`;
    const newID = sql.get`SELECT seq FROM sqlite_sequence WHERE name = 'objects'`.seq;
    const newObject = sql.get`SELECT * FROM objects WHERE id = ${newID}`;
    return newObject;
});

ipcMain.handle("create-interaction-object", async(event, interactionID, objectID) =>
{
    if(db == null)
    {
        return false;
    }
    
    const sql = db.createTagStore();
    sql.run`INSERT INTO interactions_objects (interaction_id, object_id) VALUES (${interactionID}, ${objectID})`;
    return true;
})

ipcMain.handle("delete-interaction", async(event, id) =>
{
    if(db == null)
    {
        return false;
    }

    const sql = db.createTagStore();
    sql.run`DELETE FROM interactions WHERE id = ${id}`;
    return true;
});

ipcMain.handle("delete-object", async(event, id) =>
{
    if(db == null)
    {
        return false;
    }

    const sql = db.createTagStore();
    sql.run`DELETE FROM objects WHERE id = ${id}`;
    return true;
});

ipcMain.handle("delete-interaction-objects-by-interaction-id", async(event, id) =>
{
    if(db == null)
    {
        return false;
    }
    
    const sql = db.createTagStore();
    sql.run`DELETE FROM interactions_objects WHERE interaction_id = ${id}`;
    return true;
});