// Database service for handling all SQL operations
class DatabaseService {
    constructor() {
        this.electronAPI = window.electronAPI;
        this.init();
    }

    // Panggil di init() untuk debugging
    async init() {
        try {
            await this.createTables();
            await this.updateTableStructure(); // jika pakai Opsi 1

            // Debug: lihat struktur tabel
            await this.debugTableStructure();

            console.log('Database initialized successfully');
            this.dispatchDatabaseReady();
        } catch (error) {
            console.error('Database initialization error:', error);
            this.dispatchDatabaseReady();
        }
    }

    dispatchDatabaseReady() {
        let attempts = 0;
        const maxAttempts = 5;

        const tryDispatch = () => {
            try {
                const event = new Event('database-ready');
                document.dispatchEvent(event);
                console.log('✅ database-ready event dispatched successfully');
            } catch (e) {
                console.warn(`Could not dispatch database-ready event (attempt ${attempts + 1}/${maxAttempts})`, e);
                attempts++;
                if (attempts < maxAttempts) {
                    setTimeout(tryDispatch, 100);
                }
            }
        };

        tryDispatch();
    }

    // Create all necessary tables
    async createTables() {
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
            `CREATE TABLE IF NOT EXISTS archives (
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
                archive_id INTEGER,
                visitor_id INTEGER,
                loan_date TEXT,
                return_date TEXT,
                status TEXT DEFAULT 'On Loan',
                item_type TEXT DEFAULT 'book', -- 'book' or 'archive'
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(book_id) REFERENCES books(id),
                FOREIGN KEY(archive_id) REFERENCES archives(id),
                FOREIGN KEY(visitor_id) REFERENCES visitors(id)
            )`
        ];

        for (const query of queries) {
            try {
                await this.run(query);
            } catch (error) {
                console.error('Error creating table:', error);
            }
        }

        // Insert default admin user jika belum ada
        try {
            const adminExists = await this.get("SELECT * FROM users WHERE username = 'admin'");
            if (!adminExists) {
                await this.run(
                    "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
                    ['admin', 'admin123', 'Administrator', 'admin']
                );
                console.log('Default admin user created');
            }

            const adminArsipExists = await this.get("SELECT * FROM users WHERE username = 'admin_arsip'");
            if (!adminArsipExists) {
                await this.run(
                    "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
                    ['admin_arsip', 'arsip123', 'Admin Arsip', 'admin_arsip']
                );
            }

            const arsipExists = await this.get("SELECT * FROM users WHERE username = 'arsip'");
            if (!arsipExists) {
                await this.run(
                    "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
                    ['arsip', 'arsip123', 'Operator Arsip', 'admin_arsip']
                );
            }
        } catch (error) {
            console.error('Error creating seed users:', error);
        }
    }

    // Generic query methods
    async query(sql, params = []) {
        try {
            if (!this.electronAPI) {
                console.error('Electron API not available');
                return [];
            }
            return await this.electronAPI.databaseQuery(sql, params);
        } catch (error) {
            console.error('Database query error:', error);
            // Return empty array instead of throwing to prevent app crash
            return [];
        }
    }

    async run(sql, params = []) {
        try {
            if (!this.electronAPI) {
                console.error('Electron API not available');
                return { id: 0, changes: 0 };
            }
            return await this.electronAPI.databaseRun(sql, params);
        } catch (error) {
            console.error('Database run error:', error);
            // Return default object instead of throwing
            return { id: 0, changes: 0 };
        }
    }

    async get(sql, params = []) {
        try {
            if (!this.electronAPI) {
                console.error('Electron API not available');
                return null;
            }
            return await this.electronAPI.databaseGet(sql, params);
        } catch (error) {
            console.error('Database get error:', error);
            return null;
        }
    }

    // ==================================
    //      INI FUNGSI YANG DIPERBAIKI     
    // ==================================
    // User management methods - Now accepts 'role' from the login form
    async authenticateUser(username, password, role) { // <<< MENERIMA 3 ARGUMEN
        try {
            // --- Logika pemetaan (mapping) role ---
            // Role dari UI: 'library' or 'archive'
            // Role di DB: 'admin' or 'admin_arsip' (sesuai data seed Anda)

            let dbRoleToAuth = '';
            if (role === 'library') {
                dbRoleToAuth = 'admin'; // Pustakawan login harus punya role 'admin' di DB
            } else if (role === 'archive') {
                dbRoleToAuth = 'admin_arsip'; // Arsiparis login harus punya role 'admin_arsip' di DB
            } else {
                // Jika role tidak dikenal (termasuk undefined), gagalkan login
                console.error(`❌ Invalid or undefined role selected: ${role}`);
                return null;
            }
            // --- Akhir logika pemetaan ---

            console.log(`🔐 Attempting login for user: ${username}, UI role: ${role}, mapped DB role: ${dbRoleToAuth}`);

            // Menggunakan 'role' yang sudah dipetakan dalam query SQL
            return await this.get(
                'SELECT * FROM users WHERE username = ? AND password = ? AND role = ?',
                [username, password, dbRoleToAuth]
            );
        } catch (error) {
            console.error('Authentication error in dbService:', error);
            return null;
        }
    }
    // ==================================
    //      AKHIR BAGIAN YANG DIPERBAIKI    
    // ==================================

    // Book management methods (untuk library)
    async getAllBooks() {
        try {
            const books = await this.query('SELECT * FROM books ORDER BY created_at DESC');
            return books || [];
        } catch (error) {
            console.error('Error getting books:', error);
            return [];
        }
    }

    async getBookById(id) {
        try {
            return await this.get('SELECT * FROM books WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error getting book by id:', error);
            return null;
        }
    }

    async createBook(bookData) {
        try {
            const {
                title, author, publisher, year, pages, isbn,
                category, status, synopsis, cover_image, pdf_file
            } = bookData;

            const result = await this.run(
                `INSERT INTO books (
                    title, author, publisher, year, pages, isbn, 
                    category, status, synopsis, cover_image, pdf_file
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [title, author, publisher, year, pages, isbn,
                    category, status, synopsis, cover_image, pdf_file]
            );

            return result;
        } catch (error) {
            console.error('Error creating book:', error);
            throw error;
        }
    }

    // Di dalam class DatabaseService, tambahkan method ini:
    async updateTableStructure() {
        try {
            // Cek apakah kolom item_type sudah ada di tabel loans
            const tableInfo = await this.query("PRAGMA table_info(loans)");
            const hasItemType = tableInfo.some(column => column.name === 'item_type');

            if (!hasItemType) {
                console.log('🔄 Adding item_type column to loans table...');
                await this.run('ALTER TABLE loans ADD COLUMN item_type TEXT DEFAULT "book"');
                console.log('✅ item_type column added successfully');
            }

            // Cek dan tambah kolom returned_date jika belum ada
            const hasReturnedDate = tableInfo.some(column => column.name === 'returned_date');
            if (!hasReturnedDate) {
                console.log('🔄 Adding returned_date column to loans table...');
                await this.run('ALTER TABLE loans ADD COLUMN returned_date TEXT');
                console.log('✅ returned_date column added successfully');
            }
        } catch (error) {
            console.error('Error updating table structure:', error);
        }
    }

    async updateBook(id, bookData) {
        try {
            const {
                title, author, publisher, year, pages, isbn,
                category, status, synopsis
            } = bookData;

            return await this.run(
                `UPDATE books SET 
                    title = ?, author = ?, publisher = ?, year = ?, pages = ?, 
                    isbn = ?, category = ?, status = ?, synopsis = ? 
                WHERE id = ?`,
                [title, author, publisher, year, pages, isbn,
                    category, status, synopsis, id]
            );
        } catch (error) {
            console.error('Error updating book:', error);
            throw error;
        }
    }

    async deleteBook(id) {
        try {
            return await this.run('DELETE FROM books WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error deleting book:', error);
            throw error;
        }
    }

    async searchBooks(keyword) {
        try {
            if (!keyword) {
                return await this.getAllBooks();
            }
            return await this.query(`
                SELECT * FROM books 
                WHERE title LIKE ? OR author LIKE ? OR category LIKE ? OR isbn LIKE ?
                ORDER BY created_at DESC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
        } catch (error) {
            console.error('Error searching books:', error);
            return [];
        }
    }

    async getBooksByCategory(category) {
        try {
            if (category === 'all' || !category) {
                return await this.getAllBooks();
            }
            return await this.query(
                'SELECT * FROM books WHERE category = ? ORDER BY title',
                [category]
            );
        } catch (error) {
            console.error('Error getting books by category:', error);
            return [];
        }
    }

    async getBookCategories() {
        const result = await this.query(
            `SELECT DISTINCT category FROM books WHERE category IS NOT NULL AND category != '' ORDER BY category`
        );
        return result.map(row => row.category);
    }

    // Archive management methods (untuk dashboard archive)
    async getAllArchives() {
        try {
            const archives = await this.query('SELECT * FROM archives ORDER BY created_at DESC');
            return archives || [];
        } catch (error) {
            console.error('Error getting archives:', error);
            return [];
        }
    }

    async getArchiveById(id) {
        try {
            return await this.get('SELECT * FROM archives WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error getting archive by id:', error);
            return null;
        }
    }

    async createArchive(archiveData) {
        try {
            const {
                title, author, publisher, year, pages, isbn,
                category, status, synopsis, cover_image, pdf_file
            } = archiveData;

            const result = await this.run(
                `INSERT INTO archives (
                    title, author, publisher, year, pages, isbn, 
                    category, status, synopsis, cover_image, pdf_file
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [title, author, publisher, year, pages, isbn,
                    category, status, synopsis, cover_image, pdf_file]
            );

            return result;
        } catch (error) {
            console.error('Error creating archive:', error);
            throw error;
        }
    }

    async updateArchive(id, archiveData) {
        try {
            const {
                title, author, publisher, year, pages, isbn,
                category, status, synopsis
            } = archiveData;

            return await this.run(
                `UPDATE archives SET 
                    title = ?, author = ?, publisher = ?, year = ?, pages = ?, 
                    isbn = ?, category = ?, status = ?, synopsis = ? 
                WHERE id = ?`,
                [title, author, publisher, year, pages, isbn,
                    category, status, synopsis, id]
            );
        } catch (error) {
            console.error('Error updating archive:', error);
            throw error;
        }
    }

    async deleteArchive(id) {
        try {
            return await this.run('DELETE FROM archives WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error deleting archive:', error);
            throw error;
        }
    }

    async searchArchives(keyword) {
        try {
            if (!keyword) {
                return await this.getAllArchives();
            }
            return await this.query(`
                SELECT * FROM archives 
                WHERE title LIKE ? OR author LIKE ? OR category LIKE ? OR isbn LIKE ?
                ORDER BY created_at DESC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
        } catch (error) {
            console.error('Error searching archives:', error);
            return [];
        }
    }

    async getArchivesByCategory(category) {
        try {
            if (category === 'all' || !category) {
                return await this.getAllArchives();
            }
            return await this.query(
                'SELECT * FROM archives WHERE category = ? ORDER BY title',
                [category]
            );
        } catch (error) {
            console.error('Error getting archives by category:', error);
            return [];
        }
    }

    async getArchiveCategories() {
        const result = await this.query(
            `SELECT DISTINCT category FROM archives WHERE category IS NOT NULL AND category != '' ORDER BY category`
        );
        return result.map(row => row.category);
    }

    // Loan management methods (support both books and archives) - PERBAIKI INI
    // Loan management methods - PERBAIKI TANPA item_type
    async createLoan(loanData) {
        try {
            const { book_id, archive_id, visitor_id, loan_date, return_date } = loanData;

            console.log('📋 Creating loan with data:', loanData);

            // Validasi data yang diperlukan
            if (!visitor_id || !loan_date || !return_date) {
                throw new Error('Data peminjaman tidak lengkap');
            }

            // Jika ada book_id, maka ini peminjaman buku
            if (book_id) {
                // Cek ketersediaan buku
                const book = await this.get('SELECT * FROM books WHERE id = ? AND status = "Available"', [book_id]);
                if (!book) {
                    throw new Error('Buku tidak tersedia atau tidak ditemukan');
                }

                // Update book status to 'On Loan'
                await this.run('UPDATE books SET status = ? WHERE id = ?', ['On Loan', book_id]);

                // Insert loan record untuk buku - TANPA item_type
                return await this.run(
                    `INSERT INTO loans (book_id, visitor_id, loan_date, return_date, status) 
                VALUES (?, ?, ?, ?, ?)`,
                    [book_id, visitor_id, loan_date, return_date, 'On Loan']
                );
            }
            // Jika ada archive_id, maka ini peminjaman arsip
            else if (archive_id) {
                // Cek ketersediaan arsip
                const archive = await this.get('SELECT * FROM archives WHERE id = ? AND status = "Available"', [archive_id]);
                if (!archive) {
                    throw new Error('Arsip tidak tersedia atau tidak ditemukan');
                }

                // Update archive status to 'On Loan'
                await this.run('UPDATE archives SET status = ? WHERE id = ?', ['On Loan', archive_id]);

                // Insert loan record untuk arsip - TANPA item_type
                return await this.run(
                    `INSERT INTO loans (archive_id, visitor_id, loan_date, return_date, status) 
                VALUES (?, ?, ?, ?, ?)`,
                    [archive_id, visitor_id, loan_date, return_date, 'On Loan']
                );
            }
            else {
                throw new Error('Harus memilih buku atau arsip untuk dipinjam');
            }
        } catch (error) {
            console.error('❌ Error creating loan:', error);
            throw error;
        }
    }

    async returnBook(loanId) {
        try {
            console.log('🔄 Returning book for loan ID:', loanId);

            // Get loan details
            const loan = await this.get('SELECT * FROM loans WHERE id = ?', [loanId]);
            if (!loan) throw new Error('Peminjaman tidak ditemukan');

            console.log('📖 Loan details:', loan);

            // Update book status to 'Available' jika ini peminjaman buku
            if (loan.book_id) {
                await this.run('UPDATE books SET status = ? WHERE id = ?', ['Available', loan.book_id]);
                console.log('✅ Book status updated to Available');
            }

            // Update loan status to 'Returned'
            const result = await this.run(
                'UPDATE loans SET status = ?, returned_date = datetime("now") WHERE id = ?',
                ['Returned', loanId]
            );

            console.log('✅ Loan status updated to Returned');

            return result;
        } catch (error) {
            console.error('❌ Error returning book:', error);
            throw error;
        }
    }

    async returnArchive(loanId) {
        try {
            // Get loan details
            const loan = await this.get('SELECT * FROM loans WHERE id = ?', [loanId]);
            if (!loan) throw new Error('Peminjaman tidak ditemukan');

            // Update archive status to 'Available'
            if (loan.archive_id) {
                await this.run('UPDATE archives SET status = ? WHERE id = ?', ['Available', loan.archive_id]);
            }

            // Update loan status to 'Returned'
            return await this.run(
                'UPDATE loans SET status = ?, return_date = date("now") WHERE id = ?',
                ['Returned', loanId]
            );
        } catch (error) {
            console.error('Error returning archive:', error);
            throw error;
        }
    }

    async getLoanStats() {
        try {
            const totalLoans = await this.query('SELECT COUNT(*) as count FROM loans');
            const activeLoans = await this.query('SELECT COUNT(*) as count FROM loans WHERE status = "On Loan"');
            const overdueLoans = await this.query(
                `SELECT COUNT(*) as count FROM loans 
             WHERE status = "On Loan" AND return_date < date('now')`
            );

            return {
                totalLoans: totalLoans[0]?.count || 0,
                activeLoans: activeLoans[0]?.count || 0,
                overdueLoans: overdueLoans[0]?.count || 0
            };
        } catch (error) {
            console.error('Error getting loan stats:', error);
            return {
                totalLoans: 0,
                activeLoans: 0,
                overdueLoans: 0
            };
        }
    }

    // Di getOverdueLoans(), perbaiki query:
    async getOverdueLoans() {
        try {
            return await this.query(`
                SELECT l.*, 
                    b.title as book_title,
                    b.author as book_author,
                    v.name as visitor_name, 
                    v.identity_number, 
                    v.institution,
                    julianday('now') - julianday(l.return_date) as days_overdue
                FROM loans l
                LEFT JOIN books b ON l.book_id = b.id
                LEFT JOIN visitors v ON l.visitor_id = v.id
                WHERE l.status = 'On Loan' AND l.return_date < date('now')
                ORDER BY l.return_date ASC
        `);
        } catch (error) {
            console.error('Error getting overdue loans:', error);
            return [];
        }
    }

    // Di getAllLoans(), perbaiki query:
    async getAllLoans() {
        try {
            return await this.query(`
                SELECT 
                    l.*, 
                    b.title as book_title, 
                    b.author as book_author,
                    b.cover_image,
                    b.category,
                    v.name as visitor_name,
                    v.institution,
                    v.identity_number
                FROM loans l
                LEFT JOIN books b ON l.book_id = b.id
                LEFT JOIN visitors v ON l.visitor_id = v.id
                ORDER BY l.created_at DESC
        `);
        } catch (error) {
            console.error('Error getting loans:', error);
            return [];
        }
    }

    // Di dalam method yang membutuhkan data peminjaman pengunjung
    async getVisitorActiveLoansCount(visitorId) {
        try {
            const result = await this.query(
                'SELECT COUNT(*) as count FROM loans WHERE visitor_id = ? AND status = "On Loan"',
                [visitorId]
            );
            return result[0]?.count || 0;
        } catch (error) {
            console.error('Error getting visitor active loans count:', error);
            return 0;
        }
    }

    // Method untuk mendapatkan peminjaman aktif pengunjung
    async getVisitorActiveLoans(visitorId) {
        try {
            return await this.query(`
                SELECT 
                    l.*,
                    b.title as book_title,
                    b.author as book_author,
                    b.cover_image,
                    b.category
                FROM loans l
                LEFT JOIN books b ON l.book_id = b.id
                WHERE l.visitor_id = ? AND l.status = "On Loan"
                ORDER BY l.loan_date DESC
        `, [visitorId]);
        } catch (error) {
            console.error('Error getting visitor active loans:', error);
            return [];
        }
    }

    // Dashboard statistics
    async getDashboardStats() {
        try {
            const totalBooks = await this.get('SELECT COUNT(*) as count FROM books');
            const totalArchives = await this.get('SELECT COUNT(*) as count FROM archives');
            const totalVisitors = await this.get('SELECT COUNT(*) as count FROM visitors');
            const activeLoans = await this.get('SELECT COUNT(*) as count FROM loans WHERE status = "On Loan"');

            return {
                totalBooks: totalBooks?.count || 0,
                totalArchives: totalArchives?.count || 0,
                totalVisitors: totalVisitors?.count || 0,
                activeLoans: activeLoans?.count || 0
            };
        } catch (error) {
            console.error('Error getting dashboard stats:', error);
            return {
                totalBooks: 0,
                totalArchives: 0,
                totalVisitors: 0,
                activeLoans: 0
            };
        }
    }

    async getRecentBooks(limit = 5) {
        try {
            return await this.query('SELECT * FROM books ORDER BY created_at DESC LIMIT ?', [limit]);
        } catch (error) {
            console.error('Error getting recent books:', error);
            return [];
        }
    }

    async getRecentArchives(limit = 5) {
        try {
            return await this.query('SELECT * FROM archives ORDER BY created_at DESC LIMIT ?', [limit]);
        } catch (error) {
            console.error('Error getting recent archives:', error);
            return [];
        }
    }

    async getRecentVisitors(limit = 5) {
        try {
            return await this.query('SELECT * FROM visitors ORDER BY created_at DESC LIMIT ?', [limit]);
        } catch (error) {
            console.error('Error getting recent visitors:', error);
            return [];
        }
    }

    // Visitor management
    async getAllVisitors() {
        try {
            return await this.query('SELECT * FROM visitors ORDER BY created_at DESC');
        } catch (error) {
            console.error('Error getting visitors:', error);
            return [];
        }
    }

    async createVisitor(visitorData) {
        try {
            const { name, identity_number, institution, visit_purpose, visit_date } = visitorData;
            return await this.run(
                `INSERT INTO visitors (name, identity_number, institution, visit_purpose, visit_date) 
                VALUES (?, ?, ?, ?, ?)`,
                [name, identity_number, institution, visit_purpose, visit_date]
            );
        } catch (error) {
            console.error('Error creating visitor:', error);
            throw error;
        }
    }

    async updateVisitor(id, visitorData) {
        try {
            const { name, identity_number, institution, visit_purpose, visit_date } = visitorData;
            return await this.run(
                `UPDATE visitors SET name = ?, identity_number = ?, institution = ?, 
                visit_purpose = ?, visit_date = ? WHERE id = ?`,
                [name, identity_number, institution, visit_purpose, visit_date, id]
            );
        } catch (error) {
            console.error('Error updating visitor:', error);
            throw error;
        }
    }

    async deleteVisitor(id) {
        try {
            // Check if visitor has active loans
            const activeLoans = await this.get(
                'SELECT COUNT(*) as count FROM loans WHERE visitor_id = ? AND status = "On Loan"',
                [id]
            );

            if (activeLoans.count > 0) {
                throw new Error('Tidak dapat menghapus pengunjung yang masih memiliki peminjaman aktif');
            }

            return await this.run('DELETE FROM visitors WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error deleting visitor:', error);
            throw error;
        }
    }

    async getVisitorStats() {
        try {
            const totalVisitors = await this.get('SELECT COUNT(*) as count FROM visitors');
            const todayVisitors = await this.get('SELECT COUNT(*) as count FROM visitors WHERE visit_date = date("now")');
            const uniqueInstitutions = await this.get('SELECT COUNT(DISTINCT institution) as count FROM visitors WHERE institution IS NOT NULL');

            return {
                totalVisitors: totalVisitors?.count || 0,
                todayVisitors: todayVisitors?.count || 0,
                uniqueInstitutions: uniqueInstitutions?.count || 0
            };
        } catch (error) {
            console.error('Error getting visitor stats:', error);
            return { totalVisitors: 0, todayVisitors: 0, uniqueInstitutions: 0 };
        }
    }

    // User management
    async getAllUsers() {
        try {
            return await this.query('SELECT id, username, full_name, role FROM users ORDER BY id');
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    }

    // Archive-specific methods untuk kompatibilitas
    async getArchivesDashboardStats() {
        try {
            const totalArchives = await this.get('SELECT COUNT(*) as count FROM archives');
            const categories = await this.getArchiveCategories();

            return {
                totalArchives: totalArchives?.count || 0,
                totalCategories: categories.length || 0
            };
        } catch (error) {
            console.error('Error getting archives dashboard stats:', error);
            return { totalArchives: 0, totalCategories: 0 };
        }
    }

    // Method untuk debug - lihat struktur tabel loans
    async debugTableStructure() {
        try {
            const tableInfo = await this.query("PRAGMA table_info(loans)");
            console.log('📊 Loans table structure:', tableInfo);
            return tableInfo;
        } catch (error) {
            console.error('Error getting table structure:', error);
            return [];
        }
    }
}

// Create global database instance setelah DOM siap
document.addEventListener('DOMContentLoaded', () => {
    window.dbService = new DatabaseService();
});