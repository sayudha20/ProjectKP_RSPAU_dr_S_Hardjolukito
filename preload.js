const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
	// Library DB
	databaseQuery: (sql, params = []) => ipcRenderer.invoke('database-query', sql, params),
	databaseRun: (sql, params = []) => ipcRenderer.invoke('database-run', sql, params),
	databaseGet: (sql, params = []) => ipcRenderer.invoke('database-get', sql, params),

	// Archive DB
	archiveQuery: (sql, params = []) => ipcRenderer.invoke('archive-query', sql, params),
	archiveRun: (sql, params = []) => ipcRenderer.invoke('archive-run', sql, params),
	archiveGet: (sql, params = []) => ipcRenderer.invoke('archive-get', sql, params),

	// File / PDF operations
	getPdfPath: (bookId) => ipcRenderer.invoke('get-pdf-path', bookId),
	openPdfExternal: (filePath) => ipcRenderer.invoke('open-pdf-external', filePath),

	// Generic file helpers
	saveFile: (fileBuffer, fileName, subfolder) => ipcRenderer.invoke('save-file', fileBuffer, fileName, subfolder),
	readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
	fileExists: (filePath) => ipcRenderer.invoke('file-exists', filePath),
	getFilePath: (subfolder, fileName) => ipcRenderer.invoke('get-file-path', subfolder, fileName),

	// Dialogs
	showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
	showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),

	// Misc
	createUser: (user) => ipcRenderer.invoke('create-user', user)
});

// Expose a safe global placeholder to avoid "dragEvent is not defined" errors
contextBridge.exposeInMainWorld('dragEvent', null);