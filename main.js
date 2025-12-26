const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const fsPromises = require('fs').promises; // Gunakan nama yang berbeda

let mainWindow;
let db;
let archiveDb; // Tambahan untuk database arsip

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets/icons/icon.png'),
    title: 'Digital Library RSPAU Dr. S. Hardjolukito'
  });

  mainWindow.loadFile('login.html');
  
  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

// Initialize both databases
function initDatabase() {
  const dbPath = path.join(__dirname, 'data', 'library.db');
  const archiveDbPath = path.join(__dirname, 'data', 'archive.db');
  
  // Ensure data directory exists
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err);
    } else {
      console.log('Connected to SQLite database');
      createTables();
    }
  });

  archiveDb = new sqlite3.Database(archiveDbPath, (err) => {
    if (err) {
      console.error('Error opening archive database:', err);
    } else {
      console.log('Connected to Archive SQLite database');
      createArchiveTables();
    }
  });
}

function createTables() {
  const queries = [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT,
      role TEXT NOT NULL DEFAULT 'staff',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT,
      publisher TEXT,
      year INTEGER,
      pages INTEGER,
      isbn TEXT UNIQUE,
      category TEXT,
      status TEXT DEFAULT 'Available',
      synopsis TEXT,
      cover_image TEXT,
      pdf_file TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS visitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      identity_number TEXT UNIQUE,
      institution TEXT,
      visit_purpose TEXT,
      visit_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER,
      visitor_id INTEGER,
      loan_date TEXT,
      return_date TEXT,
      status TEXT DEFAULT 'On Loan',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(book_id) REFERENCES books(id),
      FOREIGN KEY(visitor_id) REFERENCES visitors(id)
    )`
  ];

  queries.forEach((query, index) => {
    db.run(query, (err) => {
      if (err) {
        console.error(`Error creating table ${index + 1}:`, err);
      }
    });
  });

  // Insert default admin user
  db.get("SELECT * FROM users WHERE username='admin'", (err, row) => {
    if (!row) {
      db.run(
        "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
        ['admin', 'admin123', 'Administrator', 'admin']
      );
    }
  });
  // Insert default admin arsip user
  db.get("SELECT * FROM users WHERE username='admin_arsip'", (err, row) => {
    if (!row) {
      db.run(
        "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
        ['admin_arsip', 'arsip123', 'Admin Arsip', 'admin_arsip']
      );
    }
  });

  // Tambah seed akun arsip tambahan yang diminta
  db.get("SELECT * FROM users WHERE username='arsip'", (err, row) => {
    if (!row) {
      db.run(
        "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
        ['arsip', 'arsip123', 'Operator Arsip', 'admin_arsip']
      );
    }
  });

  // Tambah seed akun admin123 sesuai permintaan (username: admin123, password: admin123)
  db.get("SELECT * FROM users WHERE username='admin123'", (err, row) => {
    if (!row) {
      db.run(
        "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
        ['admin123', 'admin123', 'Administrator 123', 'admin']
      );
    }
  });
}

// Table for archive database
function createArchiveTables() {
  const queries = [
    `CREATE TABLE IF NOT EXISTS archives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      file_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS archive_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      archive_id INTEGER,
      action TEXT,
      actor TEXT,
      action_date TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(archive_id) REFERENCES archives(id)
    )`
  ];
  queries.forEach((query, index) => {
    archiveDb.run(query, (err) => {
      if (err) {
        console.error(`Error creating archive table ${index + 1}:`, err);
      }
    });
  });
}

// Ensure assets directories exist
async function ensureAssetsDirectories() {
  const directories = [
    path.join(__dirname, 'assets', 'icons'),
    path.join(__dirname, 'assets', 'covers'),
    path.join(__dirname, 'assets', 'pdfs'),
    path.join(__dirname, 'assets', 'archives') // <-- tambahkan archives
  ];

  for (const dir of directories) {
    try {
      await fsPromises.access(dir);
    } catch {
      // create directory if missing (recursive)
      try {
        await fsPromises.mkdir(dir, { recursive: true });
        console.log('Created directory:', dir);
      } catch (mkdirErr) {
        console.error('Failed to create directory:', dir, mkdirErr);
        throw mkdirErr;
      }
    }
  }
}

// IPC Handlers for library database (no change)
ipcMain.handle('database-query', async (event, sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
});

ipcMain.handle('database-run', async (event, sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
});

ipcMain.handle('database-get', async (event, sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
});

ipcMain.handle('get-pdf-path', async (event, bookId) => {
  try {
    // Dapatkan path PDF dari database
    const book = await new Promise((resolve, reject) => {
      db.get('SELECT pdf_file FROM books WHERE id = ?', [bookId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    
    if (book && book.pdf_file) {
      return book.pdf_file;
    }
    throw new Error('PDF file not found');
  } catch (error) {
    console.error('Error getting PDF path:', error);
    throw error;
  }
});

// Di dalam file main.js

// Di dalam file main.js

ipcMain.handle('open-pdf-external', async (event, filePath) => {
  // Pastikan modul 'path', 'fs', 'fs/promises', dan 'shell' sudah di-require di atas
  const path = require('path');
  const fs = require('fs');
  const fsPromises = require('fs').promises; // Gunakan fs.promises
  const { shell } = require('electron');

  console.log(`[IPC] Received request to open file with raw path: ${filePath}`);

  // Validasi Awal
  if (!filePath || typeof filePath !== 'string' || filePath.trim() === '') {
    const errorMsg = 'Path file tidak valid atau kosong.';
    console.error(`[IPC Error] ${errorMsg}`);
    throw new Error(errorMsg); // Lempar error kembali ke renderer
  }

  // Normalisasi Path (menyesuaikan separator '\' atau '/')
  const normalizedPath = path.normalize(filePath.trim());
  console.log(`[IPC] Normalized path for checking: ${normalizedPath}`);

  try {
    // Cek Keberadaan File menggunakan fsPromises.access (lebih detail)
    await fsPromises.access(normalizedPath, fs.constants.F_OK); // F_OK hanya cek keberadaan
    console.log(`[IPC] File confirmed to exist at: ${normalizedPath}. Attempting to open...`);

    // Coba Buka File dengan shell.openPath (lebih disarankan untuk file lokal)
    const errorMessage = await shell.openPath(normalizedPath);

    if (errorMessage) {
      // Jika shell.openPath mengembalikan pesan error (gagal membuka)
      console.error(`[IPC Error] shell.openPath failed for "${normalizedPath}" with message: ${errorMessage}`);
      throw new Error(`Sistem gagal membuka file: ${errorMessage}`); // Lempar error
    } else {
      // Jika berhasil (tidak ada pesan error)
      console.log(`[IPC] shell.openPath command issued successfully for: ${normalizedPath}`);
      return { success: true }; // Kembalikan status sukses
    }

  } catch (error) {
    if (error.code === 'ENOENT') {
      // Error spesifik jika file tidak ditemukan oleh fsPromises.access
      console.error(`[IPC Error] fs.promises.access reported file not found at path: ${normalizedPath}`);
      throw new Error(`File tidak ditemukan di lokasi: ${normalizedPath}`); // Lempar error spesifik
    } else {
      // Error lain (misalnya izin akses, atau error dari shell.openPath)
      console.error(`[IPC Error] Error during file access or opening for ${normalizedPath}:`, error);
      throw new Error(`Gagal memproses file (${normalizedPath}): ${error.message}`); // Lempar error umum
    }
  }
});

// IPC Handlers for archive database
ipcMain.handle('archive-query', async (event, sql, params = []) => {
  return new Promise((resolve, reject) => {
    archiveDb.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
});
ipcMain.handle('archive-run', async (event, sql, params = []) => {
  return new Promise((resolve, reject) => {
    archiveDb.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
});
ipcMain.handle('archive-get', async (event, sql, params = []) => {
  return new Promise((resolve, reject) => {
    archiveDb.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
});

// File dialog handlers
ipcMain.handle('show-open-dialog', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, options);
  return result;
});

ipcMain.handle('show-save-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result;
});

// File operations handlers
// Di dalam file main.js

ipcMain.handle('save-file', async (event, fileBuffer, fileName, subfolder) => {
  // Pastikan modul 'path', 'fs', 'fs/promises' sudah di-require di atas
  const path = require('path');
  const fsPromises = require('fs').promises;

  console.log(`[IPC] Received request to save file: Name="${fileName}", Subfolder="${subfolder}"`);

  // Validasi Input
  if (!fileBuffer || !fileName || !subfolder) {
    const errorMsg = 'Argumen tidak lengkap untuk save-file (buffer, nama file, atau subfolder kosong).';
    console.error(`[IPC Error] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  try {
    // Pastikan direktori tujuan ada (buat jika belum ada)
    // Menggunakan __dirname untuk path absolut relatif terhadap main.js
    const targetDirectory = path.join(__dirname, 'assets', subfolder);
    console.log(`[IPC] Ensuring target directory exists: ${targetDirectory}`);
    await fsPromises.mkdir(targetDirectory, { recursive: true }); // recursive: true -> tidak error jika sudah ada

    // Buat path file lengkap
    const filePath = path.join(targetDirectory, fileName);
    console.log(`[IPC] Attempting to write file to: ${filePath}`);

    // Tulis file ke disk menggunakan fsPromises.writeFile
    // Pastikan fileBuffer adalah Buffer
    const buffer = Buffer.isBuffer(fileBuffer) ? fileBuffer : Buffer.from(fileBuffer);
    await fsPromises.writeFile(filePath, buffer);

    console.log(`[IPC] File successfully written to: ${filePath}`);

    // Kembalikan path absolut lengkap ke renderer
    return filePath;

  } catch (error) {
    console.error(`[IPC Error] Error saving file "${fileName}" to "${subfolder}":`, error);
    // Lempar error kembali ke renderer
    throw new Error(`Gagal menyimpan file: ${error.message}`);
  }
});

ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const data = await fsPromises.readFile(filePath);
    return data;
  } catch (error) {
    console.error('Error reading file:', error);
    throw error;
  }
});

ipcMain.handle('file-exists', async (event, filePath) => {
  try {
    await fsPromises.access(filePath);
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('get-file-path', async (event, subfolder, fileName) => {
  return path.join(__dirname, 'assets', subfolder, fileName);
});

// Tambah IPC handler untuk membuat user baru (bisa dipanggil dari renderer jika perlu)
ipcMain.handle('create-user', async (event, user) => {
  // user = { username, password, full_name, role }
  return new Promise((resolve, reject) => {
    const sql = "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)";
    db.run(sql, [user.username, user.password, user.full_name || null, user.role || 'staff'], function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
});

// App event handlers
app.whenReady().then(() => {
  initDatabase();
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (db) db.close();
  if (archiveDb) archiveDb.close();
});