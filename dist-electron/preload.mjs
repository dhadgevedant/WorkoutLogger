//#region electron/preload.js
var { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("electronAPI", {
	getWorkouts: () => ipcRenderer.invoke("get-workouts"),
	addExercise: (exercise) => ipcRenderer.invoke("add-exercise", exercise),
	updateExercise: (id, exercise) => ipcRenderer.invoke("update-exercise", id, exercise),
	deleteExercise: (id) => ipcRenderer.invoke("delete-exercise", id),
	reorderExercises: (orderedIds) => ipcRenderer.invoke("reorder-exercises", orderedIds),
	recordStatus: (id, dateString, status) => ipcRenderer.invoke("record-status", id, dateString, status),
	selectVideo: () => ipcRenderer.invoke("select-video")
});
//#endregion
