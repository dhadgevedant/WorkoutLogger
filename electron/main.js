import { app, BrowserWindow, ipcMain, protocol, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { csvHandler } from './csvHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

app.setName('workoutlogger');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolated: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    // For production build
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'local-video', privileges: { bypassCSP: true, stream: true, supportFetchAPI: true, secure: true, standard: true } }
]);

app.whenReady().then(() => {
  protocol.registerFileProtocol('local-video', (request, callback) => {
    const url = request.url.replace('local-video://', '');
    try {
      return callback(decodeURIComponent(url));
    } catch (err) {
      console.error(err);
      return callback(404);
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers for CSV operations
ipcMain.handle('get-workouts', () => {
  return csvHandler.getWorkouts();
});

ipcMain.handle('add-exercise', (event, exercise) => {
  return csvHandler.addExercise(exercise);
});

ipcMain.handle('update-exercise', (event, id, updatedExercise) => {
  return csvHandler.updateExercise(id, updatedExercise);
});

ipcMain.handle('delete-exercise', (event, id) => {
  return csvHandler.deleteExercise(id);
});

ipcMain.handle('reorder-exercises', (event, orderedIds) => {
  return csvHandler.reorderExercises(orderedIds);
});

ipcMain.handle('record-status', (event, id, dateString, status) => {
  return csvHandler.recordStatus(id, dateString, status);
});

ipcMain.handle('select-video', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Workout Video',
    filters: [
      { name: 'Videos', extensions: ['mp4', 'webm', 'ogg', 'mov'] }
    ],
    properties: ['openFile']
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const sourcePath = result.filePaths[0];
  const videosDir = path.join(app.getPath('userData'), 'videos');
  
  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
  }

  const fileName = `${Date.now()}_${path.basename(sourcePath)}`;
  const destPath = path.join(videosDir, fileName);

  fs.copyFileSync(sourcePath, destPath);

  return destPath;
});
