// Main application controller
class DigitalLibraryApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.pdfViewer = null;
        this.isInitialized = false;

        // Search instances
        this.bookSearch = null;
        this.visitorSearch = null;
        this.loanSearch = null;

        console.log('🎯 DigitalLibraryApp constructor started');

        // Pre-initialize components
        this.preInitPDFViewer();
        this.initializeUniversalSearch();

        // Delay main initialization
        setTimeout(() => {
            try {
                this.init();
            } catch (error) {
                console.error('Error in app initialization:', error);
                this.showLogin();
            }
        }, 100);
    }

    initializeUniversalSearch() {
        setTimeout(() => {
            window.universalSearch = new UniversalSearch();
            console.log('✅ Universal Search initialized');
        }, 2000);
    }

    initializeLocalSearch(page) {
        const pageElement = document.getElementById(`${page}Page`);
        if (!pageElement) return;

        // Clear existing search instances
        this.clearLocalSearch();

        switch (page) {
            case 'books':
                this.bookSearch = new BookSearch(pageElement);
                window.bookSearch = this.bookSearch;
                break;
            case 'visitors':
                this.visitorSearch = new VisitorSearch(pageElement);
                window.visitorSearch = this.visitorSearch;
                break;
            case 'loans':
                this.loanSearch = new LoanSearch(pageElement);
                window.loanSearch = this.loanSearch;
                break;
        }
    }

    clearLocalSearch() {
        // Clear references to search instances
        this.bookSearch = null;
        this.visitorSearch = null;
        this.loanSearch = null;

        // Clear global references
        window.bookSearch = null;
        window.visitorSearch = null;
        window.loanSearch = null;
    }

    preInitPDFViewer() {
        console.log('🔧 Pre-initializing PDF Viewer...');
        // Mulai inisialisasi PDF Viewer lebih awal
        setTimeout(() => {
            this.initPDFViewer().then(success => {
                if (success) {
                    console.log('✅ PDF Viewer pre-initialization successful');
                } else {
                    console.log('⚠️ PDF Viewer pre-initialization completed with issues');
                }
            });
        }, 500);
    }

    async init() {
        try {
            console.log('Initializing Digital Library App...');

            // Initialize services
            if (window.authService) {
                window.authService.init();
            } else {
                console.error('authService not available');
                return;
            }

            // Check authentication
            if (window.authService.isLoggedIn()) {
                await this.showApp();
            } else {
                await this.showLogin();
            }

            // Initialize PDF Viewer setelah semua service siap
            this.initPDFViewer();

            // Set up enhanced login form
            this.setupLoginForm();

            // Set up event listeners
            this.setupEventListeners();

            // Hide loading screen
            setTimeout(() => {
                const loadingScreen = document.getElementById('loadingScreen');
                if (loadingScreen) {
                    loadingScreen.style.display = 'none';
                }
            }, 1000);

            this.isInitialized = true;
            console.log('Digital Library App initialized successfully');

        } catch (error) {
            console.error('Error during app initialization:', error);
        }
    }

    // Tambahkan method untuk inisialisasi PDF Viewer
    initPDFViewer() {
        return new Promise((resolve) => {
            console.log('🔄 Starting PDF Viewer initialization...');

            const tryInitialize = () => {
                console.log('Checking PDFViewer availability...');
                console.log('- window.PDFViewer:', window.PDFViewer);
                console.log('- typeof window.PDFViewer:', typeof window.PDFViewer);

                if (window.PDFViewer && typeof window.PDFViewer === 'function') {
                    try {
                        console.log('✅ PDFViewer class found, creating instance...');
                        this.pdfViewer = new window.PDFViewer();
                        window.pdfViewer = this.pdfViewer;
                        console.log('✅ PDF Viewer initialized successfully:', this.pdfViewer);
                        console.log('- openPDF method available:', typeof this.pdfViewer.openPDF);
                        resolve(true);
                    } catch (error) {
                        console.error('❌ Error creating PDFViewer instance:', error);
                        // Coba lagi setelah delay
                        setTimeout(tryInitialize, 500);
                    }
                } else {
                    console.log('⏳ PDFViewer class not available yet, retrying...');
                    // Coba lagi setelah delay
                    setTimeout(tryInitialize, 500);
                }
            };

            // Mulai proses
            tryInitialize();
        });
    }

    setupEventListeners() {
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.navigateTo(page);
            });
        });

        // Sidebar toggle
        document.getElementById('sidebarToggle')?.addEventListener('click', () => {
            this.toggleSidebar();
        });

        // User menu
        document.getElementById('userMenuBtn')?.addEventListener('click', () => {
            this.toggleUserMenu();
        });

        // Global search - HAPUS HANDLER LAMA YANG MENAMPILKAN ALERT
        const globalSearchInput = document.getElementById('globalSearch');
        if (globalSearchInput) {
            // Remove any existing event listeners
            globalSearchInput.replaceWith(globalSearchInput.cloneNode(true));

            // Let UniversalSearch class handle the search
            console.log('Global search will be handled by UniversalSearch class');
        }

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-menu')) {
                this.hideUserMenu();
            }
        });
    }

    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (!username || !password) {
            this.showMessage('Username dan password harus diisi', 'error');
            return;
        }

        const result = await window.authService.login(username, password);

        if (result.success) {
            this.showApp();
            this.showMessage(`Selamat datang, ${result.user.full_name || result.user.username}!`, 'success');
        } else {
            this.showMessage(result.message, 'error');
        }
    }

    handleLogout() {
        window.authService.logout();
        this.showLogin();
        this.hideUserMenu();
        this.showMessage('Anda telah logout', 'info');
    }

    // Enhanced login form handling
    setupLoginForm() {
        const loginForm = document.getElementById('loginForm');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        const loginButton = document.getElementById('loginButton');

        if (!loginForm) return;

        // Real-time validation
        usernameInput?.addEventListener('blur', () => this.validateField(usernameInput));
        passwordInput?.addEventListener('blur', () => this.validateField(passwordInput));

        // Input event untuk menghapus error state
        usernameInput?.addEventListener('input', () => this.clearError(usernameInput));
        passwordInput?.addEventListener('input', () => this.clearError(passwordInput));

        // Form submission
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleLogin();
        });
    }

    validateField(field) {
        const formGroup = field.closest('.form-group');

        if (!field.value.trim()) {
            formGroup.classList.add('error');
            return false;
        } else {
            this.clearError(field);
            return true;
        }
    }

    clearError(field) {
        const formGroup = field.closest('.form-group');
        formGroup.classList.remove('error');
    }

    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const loginButton = document.getElementById('loginButton');

        // Validasi form
        const isUsernameValid = this.validateField(document.getElementById('username'));
        const isPasswordValid = this.validateField(document.getElementById('password'));

        if (!isUsernameValid || !isPasswordValid) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Tampilkan loading state
        loginButton.classList.add('loading');
        loginButton.disabled = true;

        try {
            const result = await window.authService.login(username, password);

            if (result.success) {
                this.showMessage(`Selamat datang, ${result.user.full_name || result.user.username}!`, 'success');
                setTimeout(() => {
                    this.showApp();
                }, 1000);
            } else {
                this.showMessage(result.message, 'error');
                // Shake animation untuk error
                document.getElementById('loginForm').style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    document.getElementById('loginForm').style.animation = '';
                }, 500);
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showMessage('Terjadi kesalahan saat login', 'error');
        } finally {
            // Hapus loading state
            loginButton.classList.remove('loading');
            loginButton.disabled = false;
        }
    }

    showLogin() {
        document.getElementById('loginScreen').classList.add('active');
        document.getElementById('appScreen').classList.remove('active');
    }

    showApp() {
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('appScreen').classList.add('active');

        // Update user info dengan error handling
        const user = window.authService.getCurrentUser();
        if (user) {
            const userNameElement = document.getElementById('userName');
            const dropdownUserNameElement = document.getElementById('dropdownUserName');
            const dropdownUserRoleElement = document.getElementById('dropdownUserRole');

            if (userNameElement) {
                userNameElement.textContent = user.full_name || user.username;
            } else {
                console.warn('Element dengan ID userName tidak ditemukan');
            }

            if (dropdownUserNameElement) {
                dropdownUserNameElement.textContent = user.full_name || user.username;
            } else {
                console.warn('Element dengan ID dropdownUserName tidak ditemukan');
            }

            if (dropdownUserRoleElement) {
                dropdownUserRoleElement.textContent = user.role === 'admin' ? 'Administrator' : 'Staff';
            } else {
                console.warn('Element dengan ID dropdownUserRole tidak ditemukan');
            }
        }

        // Load initial page
        this.loadPage(this.currentPage);
    }

    async navigateTo(page) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Untuk halaman tambah buku, aktifkan menu books
        if (page === 'add-book') {
            document.querySelector('[data-page="books"]').classList.add('active');
        } else {
            document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
        }

        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'books': 'Manajemen Buku',
            'add-book': 'Tambah Buku Baru',
            'visitors': 'Manajemen Pengunjung',
            'loans': 'Manajemen Peminjaman',
            'reports': 'Laporan',
            //'settings': 'Pengaturan'
        };
        document.getElementById('pageTitle').textContent = titles[page] || 'Digital Library';

        // Load page content
        await this.loadPage(page);
        this.currentPage = page;
    }

    async loadPage(page) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });

        // Show current page
        const pageElement = document.getElementById(`${page}Page`);
        if (pageElement) {
            pageElement.classList.add('active');
        }

        // Initialize local search untuk halaman tertentu
        await this.initializeLocalSearch(page);

        // Load page-specific content
        switch (page) {
            case 'dashboard':
                await this.loadDashboard();
                break;
            case 'books':
                await this.loadBooksPage();
                break;
            case 'visitors':
                await this.loadVisitorsPage();
                break;
            case 'loans':
                await this.loadLoansPage();
                break;
            case 'reports':
                await this.loadReportsPage();
                break;
            case 'settings':
                await this.loadSettingsPage();
                break;
        }
    }

    async initializeLocalSearch(page) {
        const pageElement = document.getElementById(`${page}Page`);
        if (!pageElement) return;

        // Clear existing search instances
        this.clearLocalSearch();

        switch (page) {
            case 'books':
                this.bookSearch = new BookSearch(pageElement);
                window.bookSearch = this.bookSearch;
                break;
            case 'visitors':
                this.visitorSearch = new VisitorSearch(pageElement);
                window.visitorSearch = this.visitorSearch;
                break;
            case 'loans':
                // LoanSearch sudah bekerja dengan baik
                this.loadLoansPage();
                break;
        }
    }

    async loadDashboard() {
        const stats = await window.dbService.getDashboardStats();
        const recentBooks = await window.dbService.getRecentBooks();
        const recentVisitors = await window.dbService.getRecentVisitors();

        const dashboardHTML = `
            <div class="grid grid-3">
                <div class="card stat-card">
                    <div class="stat-icon" style="color: var(--primary);">📚</div>
                    <div class="stat-value">${stats.totalBooks}</div>
                    <div class="stat-label">Total Buku</div>
                </div>
                <div class="card stat-card">
                    <div class="stat-icon" style="color: var(--secondary);">👥</div>
                    <div class="stat-value">${stats.totalVisitors}</div>
                    <div class="stat-label">Total Pengunjung</div>
                </div>
                <div class="card stat-card">
                    <div class="stat-icon" style="color: var(--accent);">🔄</div>
                    <div class="stat-value">${stats.activeLoans}</div>
                    <div class="stat-label">Peminjaman Aktif</div>
                </div>
            </div>

            <div class="grid grid-2" style="margin-top: 20px;">
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Buku Terbaru</h3>
                    </div>
                    <div class="recent-list">
                        ${recentBooks.map(book => `
                            <div class="recent-item">
                                <strong>${book.title}</strong>
                                <span>oleh ${book.author}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Pengunjung Terbaru</h3>
                    </div>
                    <div class="recent-list">
                        ${recentVisitors.map(visitor => `
                            <div class="recent-item">
                                <strong>${visitor.name}</strong>
                                <span>${visitor.institution}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        document.getElementById('dashboardPage').innerHTML = dashboardHTML;
    }

    // Method untuk navigasi ke halaman tambah buku
    showAddBookPage() {
        this.currentPage = 'add-book';
        this.loadAddBookPage();
    }

    async getVisitorActiveLoansCount(visitorId) {
        try {
            const result = await window.dbService.query(
                'SELECT COUNT(*) as count FROM loans WHERE visitor_id = ? AND status = "On Loan"',
                [visitorId]
            );
            return result[0]?.count || 0;
        } catch (error) {
            console.error('Error getting visitor active loans count:', error);
            return 0;
        }
    }

    // Helper method untuk mendapatkan jumlah peminjam aktif
    async getActiveBorrowersCount() {
        try {
            const result = await window.dbService.query(
                'SELECT COUNT(DISTINCT visitor_id) as count FROM loans WHERE status = "On Loan"'
            );
            return result[0]?.count || 0;
        } catch (error) {
            console.error('Error getting active borrowers count:', error);
            return 0;
        }
    }

    // Helper method untuk mengecek apakah pengunjung baru
    isNewVisitor(visitor) {
        const visitDate = new Date(visitor.visit_date);
        const today = new Date();
        const diffTime = Math.abs(today - visitDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7; // Dianggap baru jika mendaftar dalam 7 hari terakhir
    }

    // Method untuk menghitung hari keterlambatan - PERBAIKI INI
    calculateDaysOverdue(returnDate) {
        if (!returnDate) return 0;

        const returnDateObj = new Date(returnDate);
        const today = new Date();

        // Set waktu ke 00:00:00 untuk perbandingan yang akurat
        returnDateObj.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        const diffTime = returnDateObj - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Jika return date sudah lewat, return selisih positif
        // Jika return date masih future, return 0
        return diffDays < 0 ? Math.abs(diffDays) : 0;
    }

    // Method untuk mencari pengunjung
    async searchVisitors() {
        try {
            const keyword = document.getElementById('visitorSearch').value;
            let visitors = [];

            if (keyword && keyword.trim() !== '') {
                // Search in database
                visitors = await window.dbService.query(`
                SELECT * FROM visitors 
                WHERE name LIKE ? OR identity_number LIKE ? OR institution LIKE ?
                OR visit_purpose LIKE ?
                ORDER BY name ASC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                // If no keyword, get all visitors
                visitors = await window.dbService.getAllVisitors();
            }

            // Apply institution filter
            const institutionFilter = document.getElementById('institutionFilter');
            if (institutionFilter && institutionFilter.value !== 'all') {
                if (institutionFilter.value === 'custom') {
                    visitors = visitors.filter(visitor =>
                        !['Umum', 'Sekolah', 'Universitas', 'Perusahaan', 'Pemerintah'].includes(visitor.institution)
                    );
                } else {
                    visitors = visitors.filter(visitor => visitor.institution === institutionFilter.value);
                }
            }

            // Update table display
            this.updateVisitorsTable(visitors);
            console.log(`✅ Visitor search completed: ${visitors.length} results found`);

        } catch (error) {
            console.error('❌ Error in searchVisitors:', error);
            this.showMessage('Gagal melakukan pencarian pengunjung', 'error');
        }
    }

    // Method untuk filter pengunjung berdasarkan institusi
    async filterVisitorsByInstitution() {
        const institution = document.getElementById('institutionFilter').value;
        let visitors = await window.dbService.getAllVisitors();

        if (institution !== 'all') {
            visitors = visitors.filter(visitor =>
                institution === 'custom' ?
                    !['Umum', 'Sekolah', 'Universitas', 'Perusahaan', 'Pemerintah'].includes(visitor.institution) :
                    visitor.institution === institution
            );
        }

        this.updateVisitorsTable(visitors);
    }

    // Method untuk melihat peminjaman pengunjung - PERBAIKI INI
    async viewVisitorLoans(visitorId) {
        try {
            console.log('📚 View visitor loans:', visitorId);

            if (!visitorId) {
                this.showMessage('ID pengunjung tidak valid', 'error');
                return;
            }

            // Dapatkan data pengunjung
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            console.log('👤 Visitor data for loans:', visitor);

            if (!visitor) {
                this.showMessage('Pengunjung tidak ditemukan', 'error');
                return;
            }

            // Dapatkan data peminjaman pengunjung
            const loans = await window.dbService.query(`
            SELECT 
                l.*,
                b.title as book_title,
                b.author as book_author,
                b.cover_image,
                CASE 
                    WHEN l.status = 'On Loan' AND l.return_date < date('now') THEN 'Overdue'
                    ELSE l.status
                END as display_status
            FROM loans l
            LEFT JOIN books b ON l.book_id = b.id
            WHERE l.visitor_id = ?
            ORDER BY 
                CASE 
                    WHEN l.status = 'On Loan' THEN 1
                    ELSE 2
                END,
                l.loan_date DESC
        `, [visitorId]);

            console.log('📊 Loans found for visitor:', loans.length);

            // Tampilkan modal peminjaman - GUNAKAN METHOD YANG BENAR
            await this.showVisitorLoansModal(visitor, loans);

        } catch (error) {
            console.error('❌ Error in viewVisitorLoans:', error);
            this.showMessage('Gagal memuat data peminjaman: ' + error.message, 'error');
        }
    }

    // Method untuk menampilkan modal peminjaman pengunjung - PASTIKAN ADA DAN BERFUNGSI
    async showVisitorLoansModal(visitor, loans) {
        try {
            console.log('🎯 Showing visitor loans modal for:', visitor.name);

            const activeLoans = loans.filter(loan => loan.status === 'On Loan');
            const returnedLoans = loans.filter(loan => loan.status === 'Returned');
            const overdueLoans = loans.filter(loan => loan.display_status === 'Overdue');

            const modalHTML = `
        <div class="modal" id="visitorLoansModal">
            <div class="modal-content" style="max-width: 900px; max-height: 90vh;">
                <div class="modal-header">
                    <h3 class="modal-title">📚 Riwayat Peminjaman - ${this.escapeHtml(visitor.name)}</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('visitorLoansModal')">✕</button>
                </div>
                
                <div class="visitor-loans-container">
                    <!-- Informasi Pengunjung -->
                    <div class="visitor-info-card" style="background: var(--menu-hover); padding: 15px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div style="font-size: 2rem;">👤</div>
                            <div style="flex: 1;">
                                <h4 style="margin: 0 0 5px 0;">${this.escapeHtml(visitor.name)}</h4>
                                <div style="display: grid; grid-template-columns: auto auto; gap: 10px; font-size: 0.9rem; color: var(--text-gray);">
                                    <div><strong>ID:</strong> ${visitor.identity_number || '-'}</div>
                                    <div><strong>Institusi:</strong> ${visitor.institution || '-'}</div>
                                    <div><strong>Bergabung:</strong> ${this.formatDate(visitor.visit_date)}</div>
                                    <div><strong>Total Peminjaman:</strong> ${loans.length} buku</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Statistik Cepat -->
                    <div class="loans-stats" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;">
                        <div class="stat-card" style="background: #e8f5e8; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                            <div style="font-size: 1.5rem; color: var(--success);">📖</div>
                            <div style="font-size: 1.5rem; font-weight: bold;">${activeLoans.length}</div>
                            <div style="font-size: 0.8rem; color: var(--text-gray);">Sedang Dipinjam</div>
                        </div>
                        <div class="stat-card" style="background: ${overdueLoans.length > 0 ? '#ffe6e6' : '#fff3cd'}; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                            <div style="font-size: 1.5rem; color: ${overdueLoans.length > 0 ? 'var(--danger)' : 'var(--warning)'};">⚠️</div>
                            <div style="font-size: 1.5rem; font-weight: bold;">${overdueLoans.length}</div>
                            <div style="font-size: 0.8rem; color: var(--text-gray);">Terlambat</div>
                        </div>
                        <div class="stat-card" style="background: #e6f3ff; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                            <div style="font-size: 1.5rem; color: var(--info);">✅</div>
                            <div style="font-size: 1.5rem; font-weight: bold;">${returnedLoans.length}</div>
                            <div style="font-size: 0.8rem; color: var(--text-gray);">Sudah Dikembalikan</div>
                        </div>
                    </div>

                    <!-- Peminjaman Aktif -->
                    ${activeLoans.length > 0 ? `
                        <div class="loans-section">
                            <h4 style="color: var(--primary); margin-bottom: 15px;">
                                📋 Sedang Dipinjam (${activeLoans.length})
                            </h4>
                            <div class="table-container" style="max-height: 300px; overflow-y: auto;">
                                <table class="table" style="font-size: 0.9rem;">
                                    <thead>
                                        <tr>
                                            <th>Buku</th>
                                            <th>Tanggal Pinjam</th>
                                            <th>Batas Kembali</th>
                                            <th>Status</th>
                                            <th>Hari Terlambat</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${activeLoans.map(loan => {
                const isOverdue = loan.display_status === 'Overdue';
                const daysOverdue = isOverdue ? this.calculateDaysOverdue(loan.return_date) : 0;

                return `
                                                <tr>
                                                    <td>
                                                        <div style="display: flex; align-items: center; gap: 10px;">
                                                            ${loan.cover_image ?
                        `<img src="${loan.cover_image}" alt="${loan.book_title}" style="width: 30px; height: 40px; object-fit: cover; border-radius: 4px;">` :
                        `<div style="width: 30px; height: 40px; background: var(--input-bg); display: flex; align-items: center; justify-content: center; border-radius: 4px; font-size: 0.8rem;">📖</div>`
                    }
                                                            <div>
                                                                <strong>${this.escapeHtml(loan.book_title)}</strong>
                                                                <div style="font-size: 0.8rem; color: var(--text-gray);">
                                                                    ${loan.book_author || 'Penulis tidak diketahui'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>${this.formatDate(loan.loan_date)}</td>
                                                    <td style="color: ${isOverdue ? 'var(--danger)' : 'inherit'}; font-weight: ${isOverdue ? '600' : 'normal'}">
                                                        ${this.formatDate(loan.return_date)}
                                                    </td>
                                                    <td>
                                                        <span class="status-badge ${isOverdue ? 'overdue' : 'on-loan'}">
                                                            ${isOverdue ? 'TERLAMBAT' : 'DIPINJAM'}
                                                        </span>
                                                    </td>
                                                    <td style="color: ${daysOverdue > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600">
                                                        ${daysOverdue > 0 ? `${daysOverdue} hari` : 'Tepat waktu'}
                                                    </td>
                                                    <td>
                                                        <button class="btn btn-sm btn-success" onclick="app.returnBookFromVisitorLoans(${loan.id}, ${visitor.id})" title="Kembalikan Buku">
                                                            🔄 Kembalikan
                                                        </button>
                                                    </td>
                                                </tr>
                                            `;
            }).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ` : ''}

                    <!-- Riwayat Peminjaman -->
                    ${returnedLoans.length > 0 ? `
                        <div class="loans-section" style="margin-top: 30px;">
                            <h4 style="color: var(--success); margin-bottom: 15px;">
                                ✅ Riwayat Peminjaman (${returnedLoans.length})
                            </h4>
                            <div class="table-container" style="max-height: 250px; overflow-y: auto;">
                                <table class="table" style="font-size: 0.9rem;">
                                    <thead>
                                        <tr>
                                            <th>Buku</th>
                                            <th>Tanggal Pinjam</th>
                                            <th>Tanggal Kembali</th>
                                            <th>Durasi</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${returnedLoans.map(loan => {
                const loanDate = new Date(loan.loan_date);
                const returnDate = new Date(loan.returned_date || loan.return_date);
                const duration = Math.ceil((returnDate - loanDate) / (1000 * 60 * 60 * 24));

                return `
                                                <tr>
                                                    <td>
                                                        <div style="display: flex; align-items: center; gap: 10px;">
                                                            ${loan.cover_image ?
                        `<img src="${loan.cover_image}" alt="${loan.book_title}" style="width: 30px; height: 40px; object-fit: cover; border-radius: 4px;">` :
                        `<div style="width: 30px; height: 40px; background: var(--input-bg); display: flex; align-items: center; justify-content: center; border-radius: 4px; font-size: 0.8rem;">📖</div>`
                    }
                                                            <div>
                                                                <strong>${this.escapeHtml(loan.book_title)}</strong>
                                                                <div style="font-size: 0.8rem; color: var(--text-gray);">
                                                                    ${loan.book_author || 'Penulis tidak diketahui'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>${this.formatDate(loan.loan_date)}</td>
                                                    <td>${this.formatDate(loan.returned_date || loan.return_date)}</td>
                                                    <td>${duration} hari</td>
                                                    <td>
                                                        <span class="status-badge returned">
                                                            DIKEMBALIKAN
                                                        </span>
                                                    </td>
                                                </tr>
                                            `;
            }).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ` : ''}

                    ${loans.length === 0 ? `
                        <div class="empty-state" style="text-align: center; padding: 40px;">
                            <div style="font-size: 4rem; margin-bottom: 16px;">📚</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada riwayat peminjaman</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Pengunjung ini belum pernah meminjam buku</p>
                            <button class="btn btn-primary" onclick="app.borrowForVisitor(${visitor.id})">
                                📋 Pinjamkan Buku
                            </button>
                        </div>
                    ` : ''}
                </div>

                <div class="form-actions" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border);">
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal('visitorLoansModal')">
                        Tutup
                    </button>
                    ${activeLoans.length > 0 ? `
                        <button type="button" class="btn btn-warning" onclick="app.bulkReturnBooks(${visitor.id})" title="Kembalikan Semua Buku">
                            🔄 Kembalikan Semua
                        </button>
                    ` : ''}
                    <button type="button" class="btn btn-primary" onclick="app.borrowForVisitor(${visitor.id})">
                        📋 Pinjam Buku Baru
                    </button>
                </div>
            </div>
        </div>
    `;

            // Pastikan modal container ada
            let modalContainer = document.getElementById('modalContainer');
            if (!modalContainer) {
                modalContainer = document.createElement('div');
                modalContainer.id = 'modalContainer';
                document.body.appendChild(modalContainer);
            }

            modalContainer.innerHTML = modalHTML;
            console.log('✅ Visitor loans modal displayed successfully');

        } catch (error) {
            console.error('❌ Error showing visitor loans modal:', error);
            this.showMessage('Gagal menampilkan modal peminjaman: ' + error.message, 'error');
        }
    }

    // Method untuk mengembalikan buku dari modal peminjaman pengunjung
    async returnBookFromVisitorLoans(loanId, visitorId) {
        if (!confirm('Apakah Anda yakin ingin mengembalikan buku ini?')) {
            return;
        }

        try {
            const result = await window.dbService.returnBook(loanId);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil dikembalikan!', 'success');

                // Refresh modal untuk menampilkan data terbaru
                await this.viewVisitorLoans(visitorId);

                // Refresh halaman utama jika diperlukan
                if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                }
            } else {
                this.showMessage('Gagal mengembalikan buku', 'error');
            }
        } catch (error) {
            console.error('Error returning book:', error);
            this.showMessage('Terjadi kesalahan saat mengembalikan buku: ' + error.message, 'error');
        }
    }

    // Method untuk mengembalikan semua buku yang dipinjam pengunjung
    async bulkReturnBooks(visitorId) {
        try {
            // Dapatkan semua peminjaman aktif pengunjung
            const activeLoans = await window.dbService.query(
                'SELECT * FROM loans WHERE visitor_id = ? AND status = "On Loan"',
                [visitorId]
            );

            if (activeLoans.length === 0) {
                this.showMessage('Tidak ada buku yang sedang dipinjam', 'info');
                return;
            }

            if (!confirm(`Apakah Anda yakin ingin mengembalikan semua ${activeLoans.length} buku yang sedang dipinjam?`)) {
                return;
            }

            let successCount = 0;
            let errorCount = 0;

            // Kembalikan semua buku satu per satu
            for (const loan of activeLoans) {
                try {
                    const result = await window.dbService.returnBook(loan.id);
                    if (result && result.changes > 0) {
                        successCount++;
                    } else {
                        errorCount++;
                    }
                } catch (error) {
                    console.error(`Error returning book ${loan.id}:`, error);
                    errorCount++;
                }
            }

            if (errorCount === 0) {
                this.showMessage(`Semua ${successCount} buku berhasil dikembalikan!`, 'success');
            } else {
                this.showMessage(`${successCount} buku berhasil dikembalikan, ${errorCount} gagal`, 'warning');
            }

            // Refresh modal dan halaman
            await this.viewVisitorLoans(visitorId);
            if (this.currentPage === 'visitors') {
                await this.loadVisitorsPage();
            }

        } catch (error) {
            console.error('Error in bulk return:', error);
            this.showMessage('Terjadi kesalahan saat mengembalikan buku: ' + error.message, 'error');
        }
    }

    // Method untuk update tabel pengunjung
    // Method untuk update tabel pengunjung setelah pencarian
    updateVisitorsTable(visitors) {
        const tbody = document.querySelector('#visitorsPage tbody');
        if (!tbody) return;

        // Pre-fetch active loan counts
        Promise.all(visitors.map(v => this.getVisitorActiveLoansCount(v.id)))
            .then(loanCounts => {
                const rows = visitors.map((visitor, idx) => {
                    const loanCount = loanCounts[idx];
                    return `
                    <tr>
                        <td>${visitor.id}</td>
                        <td>
                            <strong>${visitor.name}</strong>
                            ${this.isNewVisitor(visitor) ? '<span class="new-badge">BARU</span>' : ''}
                        </td>
                        <td>${visitor.identity_number || '-'}</td>
                        <td>${visitor.institution || '-'}</td>
                        <td>${visitor.visit_purpose || '-'}</td>
                        <td>${this.formatDate(visitor.visit_date)}</td>
                        <td>
                            <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                ${this.getVisitorStatusText(visitor)}
                            </span>
                        </td>
                        <td>
                            <span class="loan-count">${loanCount}</span>
                        </td>
                        <td>
                            <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                <button class="btn btn-sm btn-success" onclick="app.borrowForVisitor(${visitor.id})" title="Pinjam Buku">
                                    📋
                                </button>
                                <button class="btn btn-sm btn-info" onclick="app.viewVisitorLoans(${visitor.id})" title="Lihat Peminjaman">
                                    📚
                                </button>
                                ${window.authService.isAdmin() ? `
                                    <button class="btn btn-sm btn-warning" onclick="app.showEditVisitorModal(${visitor.id})" title="Edit">
                                        ✏️
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteVisitor(${visitor.id})" title="Hapus">
                                        🗑️
                                    </button>
                                ` : ''}
                            </div>
                        </td>
                    </tr>
                `;
                }).join('');

                tbody.innerHTML = rows;
            })
            .catch(error => {
                console.error('Error updating visitors table:', error);
            });
    }

    async loadVisitorsPage() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorStats = await window.dbService.getVisitorStats();

            // Pre-fetch active loan counts for all visitors to avoid using await inside template map
            const visitorLoanCounts = await Promise.all(visitors.map(v => this.getVisitorActiveLoansCount(v.id)));

            const visitorsRows = visitors.map((visitor, idx) => {
                const loanCount = visitorLoanCounts[idx];
                return `
                                <tr>
                                    <td>${visitor.id}</td>
                                    <td>
                                        <strong>${visitor.name}</strong>
                                        ${this.isNewVisitor(visitor) ? '<span class="new-badge">BARU</span>' : ''}
                                    </td>
                                    <td>${visitor.identity_number || '-'}</td>
                                    <td>${visitor.institution || '-'}</td>
                                    <td>${visitor.visit_purpose || '-'}</td>
                                    <td>${this.formatDate(visitor.visit_date)}</td>
                                    <td>
                                        <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                            ${this.getVisitorStatusText(visitor)}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="loan-count">${loanCount}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-success" onclick="app.borrowForVisitor(${visitor.id})" title="Pinjam Buku">
                                                📋
                                            </button>
                                            <button class="btn btn-sm btn-info" onclick="app.viewVisitorLoans(${visitor.id})" title="Lihat Peminjaman">
                                                📚
                                            </button>
                                            ${window.authService.isAdmin() ? `
                                                <button class="btn btn-sm btn-warning" onclick="app.showEditVisitorModal(${visitor.id})" title="Edit">
                                                    ✏️
                                                </button>
                                                <button class="btn btn-sm btn-danger" onclick="app.deleteVisitor(${visitor.id})" title="Hapus">
                                                    🗑️
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `;
            }).join('');

            const visitorsHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Pengunjung</h3>
                    <button class="btn btn-primary" onclick="app.showAddVisitorModal()">
                        <span style="margin-right: 8px;">+</span> Daftarkan Pengunjung
                    </button>
                </div>
                
                <!-- Visitor Statistics -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.totalVisitors}</span>
                        <span class="stat-label">Total Pengunjung</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.todayVisitors}</span>
                        <span class="stat-label">Hari Ini</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.uniqueInstitutions}</span>
                        <span class="stat-label">Institusi</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${await this.getActiveBorrowersCount()}</span>
                        <span class="stat-label">Sedang Meminjam</span>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="books-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="visitorSearch" placeholder="Cari nama, nomor identitas, atau institusi..." 
                            style="flex: 1;" onkeyup="app.searchVisitors()">
                        <button class="btn btn-primary" onclick="app.searchVisitors()">🔍</button>
                    </div>
                    
                    <select id="institutionFilter" onchange="app.filterVisitorsByInstitution()">
                        <option value="all">Semua Institusi</option>
                        <option value="Umum">Umum</option>
                        <option value="Sekolah">Sekolah</option>
                        <option value="Universitas">Universitas</option>
                        <option value="Perusahaan">Perusahaan</option>
                        <option value="Pemerintah">Pemerintah</option>
                        <option value="custom">Lainnya</option>
                    </select>
                </div>
                
                <!-- Tabel Pengunjung -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nama</th>
                                <th>Nomor Identitas</th>
                                <th>Institusi</th>
                                <th>Tujuan Kunjungan</th>
                                <th>Tanggal Daftar</th>
                                <th>Status</th>
                                <th>Peminjaman Aktif</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${visitorsRows}
                        </tbody>
                    </table>
                </div>
                
                ${visitors.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">👥</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada pengunjung terdaftar</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Daftarkan pengunjung pertama untuk memulai</p>
                            <button class="btn btn-primary" onclick="app.showAddVisitorModal()">Daftarkan Pengunjung Pertama</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            document.getElementById('visitorsPage').innerHTML = visitorsHTML;

        } catch (error) {
            console.error('Error loading visitors page:', error);
            this.showMessage('Gagal memuat data pengunjung', 'error');
        }
    }

    // Method untuk memuat halaman tambah buku
    async loadAddBookPage() {
        // Sembunyikan semua halaman
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Buat halaman tambah buku jika belum ada
        let addBookPage = document.getElementById('addBookPage');
        if (!addBookPage) {
            addBookPage = document.createElement('div');
            addBookPage.id = 'addBookPage';
            addBookPage.className = 'page';
            document.getElementById('contentPages').appendChild(addBookPage);
        }

        // Dapatkan kategori yang sudah ada
        const existingCategories = await window.dbService.getBookCategories();

        const addBookHTML = `
            <div class="card">
                <div class="card-header">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <button class="btn btn-icon" onclick="app.navigateTo('books')" 
                                style="background: var(--menu-hover); border: none;">
                            ←
                        </button>
                        <div>
                            <h3 class="card-title">Tambah Buku Baru</h3>
                            <p class="text-muted" style="margin: 0;">Isi informasi buku yang akan ditambahkan</p>
                        </div>
                    </div>
                </div>
                
                <form id="addBookForm" class="book-form">
                    <div class="form-section">
                        <h4>Informasi Dasar Buku</h4>
                        
                        <div class="form-row">
                            <div class="form-group full-width">
                                <label for="bookTitle">Judul Buku <span class="required">*</span></label>
                                <input type="text" id="bookTitle" name="title" required 
                                    placeholder="Masukkan judul buku">
                                <div class="error-message" id="titleError"></div>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookAuthor">Pengarang <span class="required">*</span></label>
                                <input type="text" id="bookAuthor" name="author" required 
                                    placeholder="Nama pengarang">
                                <div class="error-message" id="authorError"></div>
                            </div>
                            <div class="form-group">
                                <label for="bookPublisher">Penerbit</label>
                                <input type="text" id="bookPublisher" name="publisher" 
                                    placeholder="Nama penerbit">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookYear">Tahun Terbit</label>
                                <input type="number" id="bookYear" name="year" 
                                    min="1900" max="${new Date().getFullYear()}"
                                    placeholder="${new Date().getFullYear()}">
                            </div>
                            <div class="form-group">
                                <label for="bookPages">Jumlah Halaman</label>
                                <input type="number" id="bookPages" name="pages" 
                                    min="1" placeholder="0">
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h4>Kategori dan Klasifikasi</h4>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookCategory">Kategori</label>
                                <select id="bookCategory" name="category" onchange="app.toggleCustomCategory()">
                                    <option value="">Pilih Kategori</option>
                                    <option value="Fiksi">Fiksi</option>
                                    <option value="Non-Fiksi">Non-Fiksi</option>
                                    <option value="Sains">Sains</option>
                                    <option value="Teknologi">Teknologi</option>
                                    <option value="Kesehatan">Kesehatan</option>
                                    <option value="Pendidikan">Pendidikan</option>
                                    <option value="Sejarah">Sejarah</option>
                                    <option value="Biografi">Biografi</option>
                                    <option value="Agama">Agama</option>
                                    <option value="Seni & Budaya">Seni & Budaya</option>
                                    <option value="Bisnis & Ekonomi">Bisnis & Ekonomi</option>
                                    <option value="Self-Improvement">Self-Improvement</option>
                                    <option value="custom">+ Tambah Kategori Baru</option>
                                </select>
                                
                                <!-- Daftar kategori yang sudah ada -->
                                ${existingCategories.length > 0 ? `
                                    <div class="existing-categories">
                                        <small class="text-muted">Kategori yang tersedia:</small>
                                        <div class="category-tags">
                                            ${existingCategories.map(cat =>
            `<span class="category-tag" onclick="app.selectCategory('${cat}')">${cat}</span>`
        ).join('')}
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                            
                            <div class="form-group">
                                <label for="bookStatus">Status</label>
                                <select id="bookStatus" name="status">
                                    <option value="Available">Tersedia</option>
                                    <option value="Not Available">Tidak Tersedia</option>
                                </select>
                            </div>
                        </div>
                        
                        <!-- Input untuk kategori custom -->
                        <div class="form-row" id="customCategoryRow" style="display: none;">
                            <div class="form-group full-width">
                                <label for="customCategory">Kategori Baru</label>
                                <input type="text" id="customCategory" name="customCategory" 
                                    placeholder="Masukkan nama kategori baru">
                                <small class="text-muted">Kategori baru akan otomatis ditambahkan ke sistem</small>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="bookISBN">ISBN</label>
                            <input type="text" id="bookISBN" name="isbn" 
                                placeholder="Contoh: 978-623-123-456-7">
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h4>Deskripsi Buku</h4>
                        
                        <div class="form-group full-width">
                            <label for="bookSynopsis">Sinopsis</label>
                            <textarea id="bookSynopsis" name="synopsis" rows="6" 
                                    placeholder="Tulis sinopsis atau deskripsi buku..."></textarea>
                            <div class="char-counter">
                                <span id="synopsisCounter">0</span>/1000 karakter
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h4>File dan Media</h4>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookCover">Cover Buku</label>
                                <div class="file-upload">
                                    <input type="file" id="bookCover" name="cover" accept="image/*" 
                                        onchange="app.previewCover(event)">
                                    <label for="bookCover" class="file-upload-label">
                                        <span class="file-upload-icon">📷</span>
                                        <span>Pilih Cover</span>
                                    </label>
                                </div>
                                <small class="text-muted">Format: JPG, PNG. Maksimal 2MB</small>
                                
                                <!-- Preview cover -->
                                <div id="coverPreview" class="cover-preview" style="display: none;">
                                    <img id="coverPreviewImg">
                                    <button type="button" class="btn btn-sm btn-danger" 
                                            onclick="app.removeCoverPreview()">Hapus</button>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="bookPDF">File Buku (PDF)</label>
                                <div class="file-upload">
                                    <input type="file" id="bookPDF" name="pdf" accept=".pdf">
                                    <label for="bookPDF" class="file-upload-label">
                                        <span class="file-upload-icon">📄</span>
                                        <span>Pilih PDF</span>
                                    </label>
                                </div>
                                <small class="text-muted">Format: PDF. Maksimal 10MB</small>
                                <div id="pdfFileName" class="file-name"></div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.navigateTo('books')">
                            Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitBookBtn">
                            Simpan Buku
                        </button>
                    </div>
                </form>
            </div>
        `;

        addBookPage.innerHTML = addBookHTML;
        addBookPage.classList.add('active');

        // Update judul halaman
        document.getElementById('pageTitle').textContent = 'Manajemen Buku';

        // Setup form event listeners
        this.setupAddBookForm();
    }

    // Setup form event listeners
    setupAddBookForm() {
        const form = document.getElementById('addBookForm');
        const synopsisTextarea = document.getElementById('bookSynopsis');
        const submitBtn = document.getElementById('submitBookBtn');

        if (!form) return;

        // Character counter untuk sinopsis
        if (synopsisTextarea) {
            synopsisTextarea.addEventListener('input', function () {
                const counter = document.getElementById('synopsisCounter');
                if (counter) {
                    counter.textContent = this.value.length;
                }
            });
        }

        // PDF file name display
        const pdfInput = document.getElementById('bookPDF');
        if (pdfInput) {
            pdfInput.addEventListener('change', function () {
                const fileNameDisplay = document.getElementById('pdfFileName');
                if (fileNameDisplay && this.files.length > 0) {
                    fileNameDisplay.textContent = this.files[0].name;
                    fileNameDisplay.style.color = 'var(--success)';
                }
            });
        }

        // Form submission
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveNewBook();
        });

        // Real-time validation
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.addEventListener('blur', () => this.validateBookField(field));
            field.addEventListener('input', () => this.clearBookFieldError(field));
        });
    }

    // Method untuk toggle kategori custom
    toggleCustomCategory() {
        const categorySelect = document.getElementById('bookCategory');
        const customCategoryRow = document.getElementById('customCategoryRow');

        if (categorySelect.value === 'custom') {
            customCategoryRow.style.display = 'flex';
        } else {
            customCategoryRow.style.display = 'none';
        }
    }

    // Method untuk memilih kategori dari tag
    selectCategory(category) {
        const categorySelect = document.getElementById('bookCategory');
        categorySelect.value = category;
        this.toggleCustomCategory();
    }

    // Method untuk preview cover
    previewCover(event) {
        const file = event.target.files[0];
        const preview = document.getElementById('coverPreview');
        const previewImg = document.getElementById('coverPreviewImg');

        if (file && preview && previewImg) {
            const reader = new FileReader();
            reader.onload = function (e) {
                previewImg.src = e.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    }

    // Method untuk menghapus preview cover
    removeCoverPreview() {
        const preview = document.getElementById('coverPreview');
        const coverInput = document.getElementById('bookCover');

        if (preview) {
            preview.style.display = 'none';
        }
        if (coverInput) {
            coverInput.value = '';
        }
    }

    // Validasi field buku
    validateBookField(field) {
        const errorElement = document.getElementById(field.id + 'Error');

        if (!field.value.trim()) {
            if (errorElement) {
                errorElement.textContent = 'Field ini harus diisi';
            }
            field.classList.add('error');
            return false;
        }

        return true;
    }

    // Hapus error field
    clearBookFieldError(field) {
        const errorElement = document.getElementById(field.id + 'Error');

        if (errorElement) {
            errorElement.textContent = '';
        }
        field.classList.remove('error');
    }

    // Method untuk menyimpan buku baru
    async saveNewBook() {
        const form = document.getElementById('addBookForm');
        const submitBtn = document.getElementById('submitBookBtn');

        if (!form) return;

        // Validasi form
        const title = document.getElementById('bookTitle').value.trim();
        const author = document.getElementById('bookAuthor').value.trim();

        if (!title) {
            this.showMessage('Judul buku harus diisi', 'error');
            this.validateBookField(document.getElementById('bookTitle'));
            return;
        }

        if (!author) {
            this.showMessage('Pengarang buku harus diisi', 'error');
            this.validateBookField(document.getElementById('bookAuthor'));
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            // Kumpulkan data form
            const formData = new FormData();

            // Ambil nilai dari form
            const title = document.getElementById('bookTitle').value.trim();
            const author = document.getElementById('bookAuthor').value.trim();
            const publisher = document.getElementById('bookPublisher').value.trim();
            const year = document.getElementById('bookYear').value;
            const pages = document.getElementById('bookPages').value;
            const isbn = document.getElementById('bookISBN').value.trim();
            const status = document.getElementById('bookStatus').value;
            const synopsis = document.getElementById('bookSynopsis').value.trim();

            // Handle kategori
            let category = document.getElementById('bookCategory').value;
            if (category === 'custom') {
                category = document.getElementById('customCategory').value.trim();
                if (!category) {
                    this.showMessage('Harap isi kategori baru', 'error');
                    return;
                }
            }

            // Handle file uploads
            let coverPath = null;
            let pdfPath = null;

            const coverFile = document.getElementById('bookCover').files[0];
            const pdfFile = document.getElementById('bookPDF').files[0];

            if (coverFile) {
                const arrayBuffer = await coverFile.arrayBuffer();
                const fileName = `cover_${Date.now()}_${coverFile.name}`;
                coverPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'covers');
            }

            if (pdfFile) {
                const arrayBuffer = await pdfFile.arrayBuffer();
                const fileName = `book_${Date.now()}_${pdfFile.name}`;
                pdfPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'pdfs');
            }

            // Siapkan data buku
            const bookData = {
                title: title,
                author: author,
                publisher: publisher || null,
                year: year ? parseInt(year) : null,
                pages: pages ? parseInt(pages) : null,
                isbn: isbn || null,
                category: category || null,
                status: status || 'Available',
                synopsis: synopsis || null,
                cover_image: coverPath,
                pdf_file: pdfPath
            };

            // Simpan ke database
            const result = await window.dbService.createBook(bookData);

            if (result.changes > 0) {
                this.showMessage('Buku berhasil ditambahkan!', 'success');

                // Kembali ke halaman manajemen buku secara otomatis
                setTimeout(() => {
                    this.navigateTo('books');
                }, 1000); // 1 detik delay untuk melihat pesan sukses

            } else {
                this.showMessage('Gagal menambahkan buku', 'error');
            }

        } catch (error) {
            console.error('Error saving book:', error);

            if (error.message && error.message.includes('UNIQUE constraint failed')) {
                this.showMessage('ISBN sudah terdaftar untuk buku lain', 'error');
            } else {
                this.showMessage('Terjadi kesalahan saat menyimpan buku', 'error');
            }
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Buku';
        }
    }

    async loadBooksPage() {
        const books = await window.dbService.getAllBooks();
        const categories = await window.dbService.getBookCategories();

        const booksHTML = `
        <div class="card">
            <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                <h3 class="card-title">Manajemen Buku</h3>
                <button class="btn btn-primary" onclick="app.showAddBookPage()">
                    <span style="margin-right: 8px;">+</span> Tambah Buku
                </button>
            </div>
            
            <!-- Filter dan Search -->
            <div class="books-controls">
                <div class="search-container" style="flex: 1; min-width: 300px;">
                    <input type="text" id="bookSearch" placeholder="Cari judul, pengarang, atau kategori..." 
                        style="flex: 1;" onkeyup="app.searchBooks()">
                    <button class="btn btn-primary" onclick="app.searchBooks()">🔍</button>
                </div>
                
                <select id="categoryFilter" onchange="app.filterByCategory()">
                    <option value="all">Semua Kategori</option>
                    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                </select>
                
                <select id="statusFilter" onchange="app.filterByStatus()">
                    <option value="all">Semua Status</option>
                    <option value="Available">Tersedia</option>
                    <option value="On Loan">Dipinjam</option>
                </select>
                
                <select id="sortFilter" onchange="app.sortBooks()">
                    <option value="newest">Terbaru</option>
                    <option value="oldest">Terlama</option>
                    <option value="title_asc">Judul A-Z</option>
                    <option value="title_desc">Judul Z-A</option>
                </select>
            </div>
            
            <!-- Info statistik -->
            <div class="books-stats">
                <div class="stat-item">
                    <span class="stat-number">${books.length}</span>
                    <span class="stat-label">Total Buku</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${categories.length}</span>
                    <span class="stat-label">Kategori</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number" style="color: ${books.filter(b => b.status === 'Available').length === 0 ? 'var(--warning)' : 'inherit'}">
                        ${books.filter(b => b.status === 'Available').length}
                    </span>
                    <span class="stat-label">Tersedia</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${books.filter(b => b.status === 'On Loan').length}</span>
                    <span class="stat-label">Dipinjam</span>
                </div>
            </div>
            
            <!-- Grid Buku -->
            <div id="booksGrid" class="books-grid">
                ${this.generateBooksGrid(books)}
            </div>
            
            ${books.length === 0 ? `
                <div class="empty-state">
                    <div style="text-align: center; padding: 40px;">
                        <div style="font-size: 48px; margin-bottom: 16px;">📚</div>
                        <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada buku</h3>
                        <p style="color: var(--text-gray); margin-bottom: 20px;">Tambahkan buku pertama Anda untuk memulai</p>
                        <button class="btn btn-primary" onclick="app.showAddBookPage()">Tambah Buku Pertama</button>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

        document.getElementById('booksPage').innerHTML = booksHTML;
        document.getElementById('booksPage').classList.add('active');
    }

    // Method untuk melihat detail buku
    viewBookDetail(bookId) {
        // Implementasi view book detail
        console.log('View book detail:', bookId);
        this.showBookDetailModal(bookId);
    }

    // Modal detail buku
    async showBookDetailModal(bookId) {
        try {
            const book = await window.dbService.getBookById(bookId);
            if (!book) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            const modalHTML = `
                <div class="modal" id="bookDetailModal">
                    <div class="modal-content" style="max-width: 800px;">
                        <div class="modal-header">
                            <h3 class="modal-title">Detail Buku</h3>
                            <button type="button" class="btn btn-icon" onclick="app.closeModal('bookDetailModal')">✕</button>
                        </div>
                        
                        <div class="book-detail">
                            <div class="book-detail-left">
                                <div class="book-cover-large">
                                    ${book.cover_image ?
                    `<img src="${book.cover_image}" alt="${book.title}">` :
                    `<div class="book-cover-placeholder-large">📖</div>`
                }
                                </div>
                                
                                ${book.pdf_file ? `
                                    <button class="btn btn-primary" style="width: 100%; margin-top: 15px;" 
                                            onclick="app.readBook(${book.id})">
                                        📖 Baca Buku
                                    </button>
                                ` : ''}
                            </div>
                            
                            <div class="book-detail-right">
                                <h2>${book.title}</h2>
                                <div class="book-detail-info">
                                    <div class="detail-row">
                                        <label>Pengarang:</label>
                                        <span>${book.author || 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Penerbit:</label>
                                        <span>${book.publisher || 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Tahun Terbit:</label>
                                        <span>${book.year || 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Jumlah Halaman:</label>
                                        <span>${book.pages ? `${book.pages} halaman` : 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Kategori:</label>
                                        <span>${book.category || 'Umum'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>ISBN:</label>
                                        <span>${book.isbn || 'Tidak ada'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Status:</label>
                                        <span class="status-badge ${book.status === 'Available' ? 'available' : 'unavailable'}">
                                            ${book.status === 'Available' ? 'Tersedia' : 'Tidak Tersedia'}
                                        </span>
                                    </div>
                                </div>
                                
                                <div class="book-synopsis">
                                    <h4>Sinopsis</h4>
                                    <p>${book.synopsis || 'Tidak ada sinopsis.'}</p>
                                </div>
                                
                                <div class="book-actions-detail">
                                    ${book.status === 'Available' ? `
                                        <button class="btn btn-success" onclick="app.borrowBook(${book.id})">
                                            📋 Pinjam Buku
                                        </button>
                                    ` : ''}
                                    
                                    ${window.authService.isAdmin() ? `
                                        <button class="btn btn-warning" onclick="app.editBook(${book.id})">
                                            ✏️ Edit
                                        </button>
                                        <button class="btn btn-danger" onclick="app.deleteBook(${book.id})">
                                            🗑️ Hapus
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('modalContainer').innerHTML = modalHTML;

        } catch (error) {
            console.error('Error loading book detail:', error);
            this.showMessage('Gagal memuat detail buku', 'error');
        }
    }

    // Method untuk mencari buku
    async searchBooks() {
        try {
            const keyword = document.getElementById('bookSearch').value;
            let books = [];

            if (keyword && keyword.trim() !== '') {
                // Search in database
                books = await window.dbService.query(`
                SELECT * FROM books 
                WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
                OR category LIKE ? OR isbn LIKE ?
                ORDER BY title ASC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                // If no keyword, get all archives
                books = await window.dbService.getAllBooks();
            }

            // Apply existing filters
            const categoryFilter = document.getElementById('categoryFilter');
            const statusFilter = document.getElementById('statusFilter');

            if (categoryFilter && categoryFilter.value !== 'all') {
                books = books.filter(book => book.category === categoryFilter.value);
            }

            if (statusFilter && statusFilter.value !== 'all') {
                books = books.filter(book => book.status === statusFilter.value);
            }

            // Update display
            const booksGrid = document.getElementById('booksGrid');
            if (booksGrid) {
                booksGrid.innerHTML = this.generateBooksGrid(books);
            }

            console.log(`✅ Book search completed: ${books.length} results found`);

        } catch (error) {
            console.error('❌ Error in searchBooks:', error);
            this.showMessage('Gagal melakukan pencarian buku', 'error');
        }
    }

    // Method untuk filter berdasarkan kategori
    async filterByCategory() {
        const category = document.getElementById('categoryFilter').value;
        const books = await window.dbService.getBooksByCategory(category);
        document.getElementById('booksGrid').innerHTML = this.generateBooksGrid(books);
    }

    // Method untuk sorting buku
    async sortBooks() {
        const sortBy = document.getElementById('sortFilter').value;
        let books = await window.dbService.getAllBooks();

        switch (sortBy) {
            case 'newest':
                books.sort((a, b) => b.id - a.id);
                break;
            case 'oldest':
                books.sort((a, b) => a.id - b.id);
                break;
            case 'title_asc':
                books.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'title_desc':
                books.sort((a, b) => b.title.localeCompare(a.title));
                break;
        }

        document.getElementById('booksGrid').innerHTML = this.generateBooksGrid(books);
    }

    // Placeholder methods untuk fungsi lainnya

    // Method untuk membaca buku
    async readBook(bookId) {
        try {
            console.log('📖 Attempting to read BOOK:', bookId);

            // Pastikan ini adalah buku, bukan arsip
            const book = await window.dbService.getBookById(bookId);
            if (!book) {
                throw new Error('Buku tidak ditemukan');
            }

            // Validasi: pastikan item ada di tabel books
            const isValidBook = await window.dbService.get(
                'SELECT id FROM books WHERE id = ?',
                [bookId]
            );

            if (!isValidBook) {
                throw new Error('Item ini bukan buku yang valid');
            }

            if (!book.pdf_file) {
                throw new Error('Buku ini tidak memiliki file PDF');
            }

            // Gunakan PDF Viewer dengan type 'book'
            let pdfViewer = this.pdfViewer || window.pdfViewer;

            if (!pdfViewer) {
                if (window.PDFViewer && typeof window.PDFViewer === 'function') {
                    pdfViewer = new window.PDFViewer();
                    this.pdfViewer = pdfViewer;
                    window.pdfViewer = pdfViewer;
                } else {
                    throw new Error('PDF Viewer tidak tersedia');
                }
            }

            console.log('✅ Opening BOOK PDF:', book.title);
            await pdfViewer.openPDF(bookId, 'book');

        } catch (error) {
            console.error('❌ Error reading book:', error);
            this.showMessage('Gagal membuka PDF buku: ' + error.message, 'error');
        }
    }

    closePDFViewer() {
        if (this.pdfViewer) {
            this.pdfViewer.close();
        }
    }

    async initializePDFViewerLazy() {
        return new Promise((resolve) => {
            const tryInitialize = () => {
                if (window.PDFViewer) {
                    this.pdfViewer = new window.PDFViewer();
                    window.pdfViewer = this.pdfViewer;
                    console.log('PDF Viewer lazy initialized');
                    resolve();
                } else {
                    console.log('Waiting for PDFViewer class...');
                    setTimeout(tryInitialize, 100);
                }
            };
            tryInitialize();
        });
    }
    borrowBook(bookId) {
        this.showMessage(`Meminjam buku ID: ${bookId} - Fitur peminjaman akan diimplementasikan`, 'info');
    }

    editBook(bookId) {
        this.showMessage(`Edit buku ID: ${bookId} - Fitur edit akan diimplementasikan`, 'info');
    }

    // Method untuk menghapus buku - PERBAIKI INI
    async deleteBook(bookId) {
        if (!confirm('Apakah Anda yakin ingin menghapus buku ini? Tindakan ini tidak dapat dibatalkan.')) {
            return;
        }

        try {
            // Cek apakah buku sedang dipinjam
            const activeLoans = await window.dbService.query(
                'SELECT COUNT(*) as count FROM loans WHERE book_id = ? AND status = "On Loan"',
                [bookId]
            );

            if (activeLoans[0].count > 0) {
                this.showMessage('Buku tidak dapat dihapus karena sedang dipinjam', 'error');
                return;
            }

            // Hapus buku dari database
            const result = await window.dbService.deleteBook(bookId);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil dihapus!', 'success');

                // Refresh halaman yang sesuai
                if (this.currentPage === 'books') {
                    await this.loadBooksPage();
                } else if (this.currentPage === 'dashboard') {
                    await this.loadDashboard();
                }
            } else {
                this.showMessage('Gagal menghapus buku', 'error');
            }
        } catch (error) {
            console.error('Error deleting book:', error);
            this.showMessage('Terjadi kesalahan saat menghapus buku: ' + error.message, 'error');
        }
    }

    // Method untuk menghapus pengunjung - PERBAIKI INI
    async deleteVisitor(visitorId) {
        if (!confirm('Apakah Anda yakin ingin menghapus pengunjung ini? Tindakan ini tidak dapat dibatalkan.')) {
            return;
        }

        try {
            // Cek apakah pengunjung memiliki peminjaman aktif
            const activeLoans = await window.dbService.query(
                'SELECT COUNT(*) as count FROM loans WHERE visitor_id = ? AND status = "On Loan"',
                [visitorId]
            );

            if (activeLoans[0].count > 0) {
                this.showMessage('Pengunjung tidak dapat dihapus karena masih memiliki buku yang dipinjam', 'error');
                return;
            }

            // Hapus pengunjung dari database
            const result = await window.dbService.deleteVisitor(visitorId);

            if (result && result.changes > 0) {
                this.showMessage('Pengunjung berhasil dihapus!', 'success');

                // Refresh halaman yang sesuai
                if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                } else if (this.currentPage === 'dashboard') {
                    await this.loadDashboard();
                }
            } else {
                this.showMessage('Gagal menghapus pengunjung', 'error');
            }
        } catch (error) {
            console.error('Error deleting visitor:', error);
            this.showMessage('Terjadi kesalahan saat menghapus pengunjung: ' + error.message, 'error');
        }
    }

    // Method untuk menampilkan modal edit buku
    async showEditBookModal(bookId) {
        try {
            const book = await window.dbService.getBookById(bookId);
            if (!book) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            const categories = await window.dbService.getBookCategories();

            const modalHTML = `
            <div class="modal" id="editBookModal">
                <div class="modal-content" style="max-width: 700px;">
                    <div class="modal-header">
                        <h3 class="modal-title">✏️ Edit Buku</h3>
                        <button type="button" class="btn btn-icon" onclick="app.closeModal('editBookModal')">✕</button>
                    </div>
                    
                    <form id="editBookForm" class="book-form">
                        <input type="hidden" id="editBookId" value="${book.id}">
                        
                        <div class="form-section">
                            <h4>Informasi Dasar Buku</h4>
                            
                            <div class="form-row">
                                <div class="form-group full-width">
                                    <label for="editBookTitle">Judul Buku <span class="required">*</span></label>
                                    <input type="text" id="editBookTitle" name="title" required 
                                        value="${this.escapeHtml(book.title)}"
                                        placeholder="Masukkan judul buku">
                                    <div class="error-message" id="editTitleError"></div>
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editBookAuthor">Pengarang <span class="required">*</span></label>
                                    <input type="text" id="editBookAuthor" name="author" required 
                                        value="${this.escapeHtml(book.author || '')}"
                                        placeholder="Nama pengarang">
                                    <div class="error-message" id="editAuthorError"></div>
                                </div>
                                <div class="form-group">
                                    <label for="editBookPublisher">Penerbit</label>
                                    <input type="text" id="editBookPublisher" name="publisher" 
                                        value="${this.escapeHtml(book.publisher || '')}"
                                        placeholder="Nama penerbit">
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editBookYear">Tahun Terbit</label>
                                    <input type="number" id="editBookYear" name="year" 
                                        min="1900" max="${new Date().getFullYear()}"
                                        value="${book.year || ''}"
                                        placeholder="${new Date().getFullYear()}">
                                </div>
                                <div class="form-group">
                                    <label for="editBookPages">Jumlah Halaman</label>
                                    <input type="number" id="editBookPages" name="pages" 
                                        min="1" value="${book.pages || ''}" placeholder="0">
                                </div>
                            </div>
                        </div>
                        
                        <div class="form-section">
                            <h4>Kategori dan Klasifikasi</h4>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editBookCategory">Kategori</label>
                                    <select id="editBookCategory" name="category" onchange="app.toggleEditCustomCategory()">
                                        <option value="">Pilih Kategori</option>
                                        ${categories.map(cat => `
                                            <option value="${cat}" ${book.category === cat ? 'selected' : ''}>${cat}</option>
                                        `).join('')}
                                        <option value="custom" ${!categories.includes(book.category) && book.category ? 'selected' : ''}>+ Tambah Kategori Baru</option>
                                    </select>
                                </div>
                                
                                <div class="form-group">
                                    <label for="editBookStatus">Status</label>
                                    <select id="editBookStatus" name="status">
                                        <option value="Available" ${book.status === 'Available' ? 'selected' : ''}>Tersedia</option>
                                        <option value="On Loan" ${book.status === 'On Loan' ? 'selected' : ''}>Dipinjam</option>
                                        <option value="Not Available" ${book.status === 'Not Available' ? 'selected' : ''}>Tidak Tersedia</option>
                                    </select>
                                </div>
                            </div>
                            
                            <!-- Input untuk kategori custom -->
                            <div class="form-row" id="editCustomCategoryRow" style="display: ${!categories.includes(book.category) && book.category ? 'flex' : 'none'};">
                                <div class="form-group full-width">
                                    <label for="editCustomCategory">Kategori Baru</label>
                                    <input type="text" id="editCustomCategory" name="customCategory" 
                                        value="${!categories.includes(book.category) && book.category ? book.category : ''}"
                                        placeholder="Masukkan nama kategori baru">
                                    <small class="text-muted">Kategori baru akan otomatis ditambahkan ke sistem</small>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="editBookISBN">ISBN</label>
                                <input type="text" id="editBookISBN" name="isbn" 
                                    value="${book.isbn || ''}"
                                    placeholder="Contoh: 978-623-123-456-7">
                            </div>
                        </div>
                        
                        <div class="form-section">
                            <h4>Deskripsi Buku</h4>
                            
                            <div class="form-group full-width">
                                <label for="editBookSynopsis">Sinopsis</label>
                                <textarea id="editBookSynopsis" name="synopsis" rows="6" 
                                        placeholder="Tulis sinopsis atau deskripsi buku...">${book.synopsis || ''}</textarea>
                                <div class="char-counter">
                                    <span id="editSynopsisCounter">${book.synopsis ? book.synopsis.length : 0}</span>/1000 karakter
                                </div>
                            </div>
                        </div>
                        
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="app.closeModal('editBookModal')">
                                Batal
                            </button>
                            <button type="submit" class="btn btn-primary" id="submitEditBookBtn">
                                Perbarui Buku
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

            document.getElementById('modalContainer').innerHTML = modalHTML;

            // Setup form event listeners
            this.setupEditBookForm();

        } catch (error) {
            console.error('Error loading edit book modal:', error);
            this.showMessage('Gagal memuat form edit buku', 'error');
        }
    }

    // Method untuk menyimpan perubahan buku
    async saveEditedBook() {
        const form = document.getElementById('editBookForm');
        const submitBtn = document.getElementById('submitEditBookBtn');

        if (!form) return;

        const bookId = document.getElementById('editBookId').value;
        const title = document.getElementById('editBookTitle').value.trim();
        const author = document.getElementById('editBookAuthor').value.trim();

        if (!title) {
            this.showMessage('Judul buku harus diisi', 'error');
            return;
        }

        if (!author) {
            this.showMessage('Pengarang buku harus diisi', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            // Kumpulkan data form
            const publisher = document.getElementById('editBookPublisher').value.trim();
            const year = document.getElementById('editBookYear').value;
            const pages = document.getElementById('editBookPages').value;
            const isbn = document.getElementById('editBookISBN').value.trim();
            const status = document.getElementById('editBookStatus').value;
            const synopsis = document.getElementById('editBookSynopsis').value.trim();

            // Handle kategori
            let category = document.getElementById('editBookCategory').value;
            if (category === 'custom') {
                category = document.getElementById('editCustomCategory').value.trim();
                if (!category) {
                    this.showMessage('Harap isi kategori baru', 'error');
                    return;
                }
            }

            // Siapkan data buku
            const bookData = {
                title: title,
                author: author,
                publisher: publisher || null,
                year: year ? parseInt(year) : null,
                pages: pages ? parseInt(pages) : null,
                isbn: isbn || null,
                category: category || null,
                status: status || 'Available',
                synopsis: synopsis || null
            };

            // Update ke database
            const result = await window.dbService.updateBook(bookId, bookData);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil diperbarui!', 'success');
                this.closeModal('editBookModal');

                // Refresh halaman
                if (this.currentPage === 'books') {
                    await this.loadBooksPage();
                }
            } else {
                this.showMessage('Gagal memperbarui buku', 'error');
            }

        } catch (error) {
            console.error('Error updating book:', error);
            this.showMessage('Terjadi kesalahan saat memperbarui buku: ' + error.message, 'error');
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Perbarui Buku';
        }
    }

    // Method untuk menampilkan modal edit pengunjung - PERBAIKI INI
    async showEditVisitorModal(visitorId) {
        try {
            console.log('✏️ Edit visitor modal:', visitorId);

            if (!visitorId) {
                this.showMessage('ID pengunjung tidak valid', 'error');
                return;
            }

            // Dapatkan data pengunjung
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            console.log('👤 Visitor data for edit:', visitor);

            if (!visitor) {
                this.showMessage('Pengunjung tidak ditemukan', 'error');
                return;
            }

            // Tampilkan modal edit - GUNAKAN METHOD YANG BENAR
            this.showEditVisitorModalContent(visitor);

        } catch (error) {
            console.error('❌ Error in showEditVisitorModal:', error);
            this.showMessage('Gagal memuat form edit: ' + error.message, 'error');
        }
    }

    // Method terpisah untuk menampilkan konten modal edit
    async showEditVisitorModalContent(visitor) {
        const modalHTML = `
        <div class="modal" id="editVisitorModal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3 class="modal-title">✏️ Edit Data Pengunjung</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('editVisitorModal')">✕</button>
                </div>
                
                <form id="editVisitorForm">
                    <input type="hidden" id="editVisitorId" value="${visitor.id}">
                    
                    <div class="form-group">
                        <label for="editVisitorName">Nama Lengkap <span class="required">*</span></label>
                        <input type="text" id="editVisitorName" name="name" required 
                            value="${this.escapeHtml(visitor.name)}"
                            placeholder="Masukkan nama lengkap">
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="editVisitorIdentity">Nomor Identitas <span class="required">*</span></label>
                            <input type="text" id="editVisitorIdentity" name="identity_number" required 
                                value="${this.escapeHtml(visitor.identity_number || '')}"
                                placeholder="NIK/KTP/SIM">
                        </div>
                        <div class="form-group">
                            <label for="editVisitorInstitution">Institusi</label>
                            <input type="text" id="editVisitorInstitution" name="institution" 
                                value="${this.escapeHtml(visitor.institution || '')}"
                                placeholder="Nama institusi">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="editVisitorPurpose">Tujuan Kunjungan</label>
                        <input type="text" id="editVisitorPurpose" name="visit_purpose" 
                            value="${this.escapeHtml(visitor.visit_purpose || '')}"
                            placeholder="Tujuan kunjungan">
                    </div>
                    
                    <div class="form-group">
                        <label for="editVisitorDate">Tanggal Kunjungan <span class="required">*</span></label>
                        <input type="date" id="editVisitorDate" name="visit_date" required 
                            value="${visitor.visit_date}">
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('editVisitorModal')">
                            Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitEditVisitorBtn">
                            Perbarui Data
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Setup form submission
        document.getElementById('editVisitorForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEditedVisitor();
        });
    }

    // Method untuk menyimpan perubahan pengunjung
    async saveEditedVisitor() {
        const form = document.getElementById('editVisitorForm');
        const submitBtn = document.getElementById('submitEditVisitorBtn');

        if (!form) return;

        const visitorId = document.getElementById('editVisitorId').value;
        const name = document.getElementById('editVisitorName').value.trim();
        const identityNumber = document.getElementById('editVisitorIdentity').value.trim();
        const institution = document.getElementById('editVisitorInstitution').value.trim();
        const purpose = document.getElementById('editVisitorPurpose').value.trim();
        const visitDate = document.getElementById('editVisitorDate').value;

        if (!name || !identityNumber || !visitDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            const visitorData = {
                name: name,
                identity_number: identityNumber,
                institution: institution || null,
                visit_purpose: purpose || null,
                visit_date: visitDate
            };

            const result = await window.dbService.updateVisitor(visitorId, visitorData);

            if (result && result.changes > 0) {
                this.showMessage('Pengunjung berhasil diperbarui!', 'success');
                this.closeModal('editVisitorModal');

                // Refresh halaman
                if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                }
            } else {
                this.showMessage('Gagal memperbarui pengunjung', 'error');
            }

        } catch (error) {
            console.error('Error updating visitor:', error);
            if (error.message && error.message.includes('UNIQUE constraint failed')) {
                this.showMessage('Nomor identitas sudah terdaftar untuk pengunjung lain', 'error');
            } else {
                this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
            }
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Perbarui Pengunjung';
        }
    }

    async loadVisitorsPage() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorStats = await window.dbService.getVisitorStats();

            // Pre-fetch active loans count for each visitor to avoid using 'await' inside the template literal
            const activeLoansCounts = {};
            for (const v of visitors) {
                activeLoansCounts[v.id] = await this.getVisitorActiveLoansCount(v.id);
            }

            const visitorsHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Pengunjung</h3>
                    <button class="btn btn-primary" onclick="app.showAddVisitorModal()">
                        <span style="margin-right: 8px;">+</span> Tambah Pengunjung
                    </button>
                </div>
                
                <!-- Visitor Statistics -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.totalVisitors}</span>
                        <span class="stat-label">Total Pengunjung</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.todayVisitors}</span>
                        <span class="stat-label">Hari Ini</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.uniqueInstitutions}</span>
                        <span class="stat-label">Institusi</span>
                    </div>
                </div>

                <!-- Filter dan Search -->
                <div class="books-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="visitorSearch" placeholder="Cari nama, nomor identitas, atau institusi..." 
                            style="flex: 1;" onkeyup="app.searchVisitors()">
                        <button class="btn btn-primary" onclick="app.searchVisitors()">🔍</button>
                    </div>
                    
                    <select id="institutionFilter" onchange="app.filterVisitorsByInstitution()">
                        <option value="all">Semua Institusi</option>
                        <option value="Umum">Umum</option>
                        <option value="Sekolah">Sekolah</option>
                        <option value="Universitas">Universitas</option>
                        <option value="Perusahaan">Perusahaan</option>
                        <option value="Pemerintah">Pemerintah</option>
                        <option value="custom">Lainnya</option>
                    </select>
                </div>
                
                <!-- Tabel Pengunjung -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nama</th>
                                <th>Nomor Identitas</th>
                                <th>Institusi</th>
                                <th>Tujuan Kunjungan</th>
                                <th>Tanggal Kunjungan</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${visitors.map(visitor => `
                                <tr>
                                    <td>${visitor.id}</td>
                                    <td><strong>${visitor.name}</strong></td>
                                    <td>${visitor.identity_number || '-'}</td>
                                    <td>${visitor.institution || '-'}</td>
                                    <td>${visitor.visit_purpose || '-'}</td>
                                    <td>${this.formatDate(visitor.visit_date)}</td>
                                    <td>
                                        <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                            ${this.getVisitorStatusText(visitor)}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-primary" onclick="app.viewVisitorDetail(${visitor.id})" title="Detail">
                                                👁️
                                            </button>
                                            <button class="btn btn-sm btn-success" onclick="app.borrowForVisitor(${visitor.id})" title="Pinjam Buku">
                                                📋
                                            </button>
                                            <button class="btn btn-sm btn-info" onclick="app.viewVisitorLoans(${visitor.id})" title="Lihat Peminjaman">
                                                📚 Lihat Peminjaman
                                            </button>
                                            ${window.authService.isAdmin() ? `
                                                <button class="btn btn-sm btn-warning" onclick="app.showEditVisitorModal(${visitor.id})" title="Edit">
                                                    ✏️
                                                </button>
                                                <button class="btn btn-sm btn-danger" onclick="app.deleteVisitor(${visitor.id})" title="Hapus">
                                                    🗑️
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                ${visitors.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">👥</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada pengunjung</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Tambahkan pengunjung pertama Anda</p>
                            <button class="btn btn-primary" onclick="app.showAddVisitorModal()">Tambah Pengunjung</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            document.getElementById('visitorsPage').innerHTML = visitorsHTML;

        } catch (error) {
            console.error('Error loading visitors page:', error);
            this.showMessage('Gagal memuat data pengunjung', 'error');
        }
    }

    async loadLoansPage() {
        try {
            const loans = await window.dbService.getAllLoans();
            const loanStats = await window.dbService.getLoanStats();
            const overdueLoans = await window.dbService.getOverdueLoans();

            const loansHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Peminjaman</h3>
                    <button class="btn btn-primary" onclick="app.showBorrowModal()">
                        <span style="margin-right: 8px;">+</span> Peminjaman Baru
                    </button>
                </div>
                
                <!-- Loan Statistics -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${loanStats.totalLoans}</span>
                        <span class="stat-label">Total Peminjaman</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${loanStats.activeLoans}</span>
                        <span class="stat-label">Sedang Dipinjam</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number" style="color: ${loanStats.overdueLoans > 0 ? 'var(--danger)' : 'var(--text)'}">
                            ${loanStats.overdueLoans}
                        </span>
                        <span class="stat-label">Terlambat</span>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="books-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="loanSearch" placeholder="Cari buku, pengunjung, atau status..." 
                            style="flex: 1;" onkeyup="app.searchLoans()">
                        <button class="btn btn-primary" onclick="app.searchLoans()">🔍</button>
                    </div>
                    
                    <select id="loanStatusFilter" onchange="app.filterLoansByStatus()">
                        <option value="all">Semua Status</option>
                        <option value="On Loan">Sedang Dipinjam</option>
                        <option value="Returned">Sudah Dikembalikan</option>
                        <option value="overdue">Terlambat</option>
                    </select>
                </div>

                <!-- Overdue Warning -->
                ${overdueLoans.length > 0 ? `
                    <div class="alert alert-warning" style="background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 12px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <strong>⚠️ Peringatan:</strong> Ada ${overdueLoans.length} buku yang belum dikembalikan melewati batas waktu.
                    </div>
                ` : ''}
                
                <!-- Tabel Peminjaman -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Buku</th>
                                <th>Peminjam</th>
                                <th>Tanggal Pinjam</th>
                                <th>Batas Kembali</th>
                                <th>Status</th>
                                <th>Hari Terlambat</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${loans.map(loan => {
                const isOverdue = this.isLoanOverdue(loan);
                const daysOverdue = isOverdue ? this.calculateDaysOverdue(loan.return_date) : 0;
                const statusClass = loan.status === 'On Loan' ?
                    (isOverdue ? 'overdue' : 'on-loan') : 'returned';

                return `
                                <tr>
                                    <td>${loan.id}</td>
                                    <td>
                                        <strong>${loan.book_title}</strong>
                                        <br>
                                        <small style="color: var(--text-gray);">${loan.author || ''}</small>
                                    </td>
                                    <td>
                                        <strong>${loan.visitor_name}</strong>
                                        <br>
                                        <small style="color: var(--text-gray);">${loan.institution || ''}</small>
                                    </td>
                                    <td>${this.formatDate(loan.loan_date)}</td>
                                    <td style="color: ${isOverdue ? 'var(--danger)' : 'inherit'}; font-weight: ${isOverdue ? '600' : 'normal'}">
                                        ${this.formatDate(loan.return_date)}
                                        ${isOverdue ? ' ⚠️' : ''}
                                    </td>
                                    <td>
                                        <span class="status-badge ${statusClass}">
                                            ${loan.status === 'On Loan' ?
                        (isOverdue ? 'Terlambat' : 'Dipinjam') :
                        'Dikembalikan'}
                                        </span>
                                    </td>
                                    <td style="color: ${daysOverdue > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600">
                                        ${daysOverdue > 0 ? `${daysOverdue} hari` : '-'}
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-primary" onclick="app.viewLoanDetail(${loan.id})" title="Detail">
                                                👁️
                                            </button>
                                            ${loan.status === 'On Loan' ? `
                                                <button class="btn btn-sm btn-success" onclick="app.returnBook(${loan.id})" title="Kembalikan">
                                                    🔄
                                                </button>
                                                <button class="btn btn-sm btn-warning" onclick="app.extendLoan(${loan.id})" title="Perpanjang">
                                                    📅
                                                </button>
                                            ` : ''}
                                            ${window.authService.isAdmin() ? `
                                                <button class="btn btn-sm btn-danger" onclick="app.deleteLoan(${loan.id})" title="Hapus">
                                                    🗑️
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                                `;
            }).join('')}
                        </tbody>
                    </table>
                </div>
                
                ${loans.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">📚</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada peminjaman</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Mulai proses peminjaman buku pertama</p>
                            <button class="btn btn-primary" onclick="app.showBorrowModal()">Tambah Peminjaman Pertama</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            document.getElementById('loansPage').innerHTML = loansHTML;

        } catch (error) {
            console.error('Error loading loans page:', error);
            this.showMessage('Gagal memuat data peminjaman', 'error');
        }
    }


    async loadReportsPage() {
        try {
            const books = await window.dbService.getAllBooks();
            const visitors = await window.dbService.getAllVisitors();
            const loans = await window.dbService.getAllLoans();
            const overdueLoans = loans.filter(loan => {
                if (loan.status !== 'On Loan') return false;
                const returnDate = new Date(loan.return_date);
                return returnDate < new Date();
            });

            const reportsHTML = `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Laporan Perpustakaan</h3>
                <p class="text-muted">Generate dan kelola berbagai laporan perpustakaan</p>
            </div>

            <!-- Quick Stats -->
            <div class="stats-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 20px; background: var(--menu-hover); border-radius: var(--radius-md);">
                <div class="stat-item-left" style="flex: 1; text-align: left;">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <span style="font-size: 2rem; color: var(--primary);">📚</span>
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: var(--primary);">${books.length}</div>
                            <div style="font-size: 1rem; color: var(--text-gray); margin-top: 5px;">Total Buku</div>
                        </div>
                    </div>
                </div>
                
                <div style="width: 1px; height: 50px; background: var(--border); margin: 0 20px;"></div>
                
                <div class="stat-item-middle" style="flex: 1; text-align: center;">
                    <div style="display: flex; align-items: center; gap: 15px; justify-content: center;">
                        <span style="font-size: 2rem; color: var(--secondary);">👥</span>
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: var(--secondary);">${visitors.length}</div>
                            <div style="font-size: 1rem; color: var(--text-gray); margin-top: 5px;">Total Pengunjung</div>
                        </div>
                    </div>
                </div>
                
                <div style="width: 1px; height: 50px; background: var(--border); margin: 0 20px;"></div>
                
                <div class="stat-item-middle" style="flex: 1; text-align: center;">
                    <div style="display: flex; align-items: center; gap: 15px; justify-content: center;">
                        <span style="font-size: 2rem; color: var(--accent);">🔄</span>
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: var(--accent);">${loans.length}</div>
                            <div style="font-size: 1rem; color: var(--text-gray); margin-top: 5px;">Total Peminjaman</div>
                        </div>
                    </div>
                </div>
                
                <div style="width: 1px; height: 50px; background: var(--border); margin: 0 20px;"></div>
                
                <div class="stat-item-right" style="flex: 1; text-align: right;">
                    <div style="display: flex; align-items: center; gap: 15px; justify-content: flex-end;">
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: ${overdueLoans.length > 0 ? 'var(--danger)' : 'var(--success)'};">${overdueLoans.length}</div>
                            <div style="font-size: 1rem; color: var(--text-gray); margin-top: 5px;">Keterlambatan</div>
                        </div>
                        <span style="font-size: 2rem; color: ${overdueLoans.length > 0 ? 'var(--danger)' : 'var(--success)'};">⚠️</span>
                    </div>
                </div>
            </div>

            <!-- Report Options -->
            <div class="grid grid-2" style="margin-bottom: 20px; gap: 15px;">
                <button class="btn btn-primary" onclick="app.generateBookReport()">
                    📊 Laporan Buku
                </button>
                <button class="btn btn-primary" onclick="app.generateVisitorReport()">
                    👥 Laporan Pengunjung
                </button>
                <button class="btn btn-primary" onclick="app.generateLoanReport()">
                    📋 Laporan Peminjaman
                </button>
                <button class="btn btn-primary" onclick="app.generateOverdueReport()">
                    ⚠️ Laporan Keterlambatan
                </button>
            </div>
            
            <!-- Report Output -->
            <div class="report-output">
                <div class="card">
                    <div class="card-header" style="display: flex; justify-content: between; align-items: center;">
                        <h4 class="card-title">Preview Laporan</h4>
                        <div>
                            <small class="text-muted" style="margin-right: 15px;">${new Date().toLocaleDateString('id-ID')}</small>
                        </div>
                    </div>
                    <pre id="reportOutput" style="background: #f8f9fa; padding: 20px; border-radius: 5px; white-space: pre-wrap; font-family: 'Courier New', monospace; max-height: 500px; overflow-y: auto; font-size: 12px; line-height: 1.4;"></pre>
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;">
                <button class="btn btn-secondary" onclick="app.clearReport()">
                    🗑️ Hapus Laporan
                </button>
                <button class="btn btn-primary" onclick="app.printReport()">
                    🖨️ Cetak Laporan
                </button>
                <button class="btn btn-success" onclick="app.exportReportToPDF()">
                    📄 Export ke PDF
                </button>
            </div>
        </div>
    `;

            document.getElementById('reportsPage').innerHTML = reportsHTML;

            // Add hover effects to report option cards
            const reportCards = document.querySelectorAll('.report-option-card');
            reportCards.forEach(card => {
                card.addEventListener('mouseenter', function () {
                    this.style.borderColor = 'var(--primary)';
                    this.style.transform = 'translateY(-2px)';
                    this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                });
                card.addEventListener('mouseleave', function () {
                    this.style.borderColor = 'var(--border)';
                    this.style.transform = 'translateY(0)';
                    this.style.boxShadow = 'none';
                });
            });

        } catch (error) {
            console.error('Error loading reports page:', error);
            this.showMessage('Gagal memuat halaman laporan', 'error');
        }
    }

    showAddBookModal() {
        const modalHTML = `
            <div class="modal" id="addBookModal">
                <div class="modal-content" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3 class="modal-title">Tambah Buku Baru</h3>
                        <button type="button" class="btn btn-icon" onclick="app.closeModal('addBookModal')">✕</button>
                    </div>
                    
                    <form id="addBookForm" enctype="multipart/form-data">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookTitle">Judul Buku *</label>
                                <input type="text" id="bookTitle" name="title" required>
                            </div>
                            <div class="form-group">
                                <label for="bookAuthor">Pengarang</label>
                                <input type="text" id="bookAuthor" name="author">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookPublisher">Penerbit</label>
                                <input type="text" id="bookPublisher" name="publisher">
                            </div>
                            <div class="form-group">
                                <label for="bookYear">Tahun Terbit</label>
                                <input type="number" id="bookYear" name="year" min="1900" max="2030">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookPages">Jumlah Halaman</label>
                                <input type="number" id="bookPages" name="pages" min="1">
                            </div>
                            <div class="form-group">
                                <label for="bookCategory">Kategori</label>
                                <select id="bookCategory" name="category">
                                    <option value="">Pilih Kategori</option>
                                    <option value="Fiksi">Fiksi</option>
                                    <option value="Non-Fiksi">Non-Fiksi</option>
                                    <option value="Sains">Sains</option>
                                    <option value="Teknologi">Teknologi</option>
                                    <option value="Kesehatan">Kesehatan</option>
                                    <option value="Pendidikan">Pendidikan</option>
                                    <option value="Sejarah">Sejarah</option>
                                    <option value="Biografi">Biografi</option>
                                    <option value="Agama">Agama</option>
                                    <option value="Lainnya">Lainnya</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookISBN">ISBN</label>
                                <input type="text" id="bookISBN" name="isbn">
                            </div>
                            <div class="form-group">
                                <label for="bookStatus">Status</label>
                                <select id="bookStatus" name="status">
                                    <option value="Available">Tersedia</option>
                                    <option value="Not Available">Tidak Tersedia</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="bookSynopsis">Sinopsis</label>
                            <textarea id="bookSynopsis" name="synopsis" rows="4" placeholder="Tulis sinopsis buku..."></textarea>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="bookCover">Cover Buku (Gambar)</label>
                                <input type="file" id="bookCover" name="cover" accept="image/*">
                                <small class="text-muted">Format: JPG, PNG, GIF. Maksimal 2MB</small>
                            </div>
                            <div class="form-group">
                                <label for="bookPDF">File Buku (PDF)</label>
                                <input type="file" id="bookPDF" name="pdf" accept=".pdf">
                                <small class="text-muted">Format: PDF. Maksimal 10MB</small>
                            </div>
                        </div>
                        
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="app.closeModal('addBookModal')">Batal</button>
                            <button type="submit" class="btn btn-primary">Simpan Buku</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Handle form submission
        document.getElementById('addBookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNewBook();
        });
    }

    showAddLoanModal() {
        const modalHTML = `
        <div class="modal" id="addLoanModal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3 class="modal-title">Tambah Peminjaman Baru</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('addLoanModal')">✕</button>
                </div>
                
                <form id="addLoanForm">
                    <div class="form-group">
                        <label for="loanBook">Pilih Buku <span class="required">*</span></label>
                        <select id="loanBook" name="book_id" required>
                            <option value="">Pilih Buku</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="loanVisitor">Pilih Pengunjung <span class="required">*</span></label>
                        <select id="loanVisitor" name="visitor_id" required>
                            <option value="">Pilih Pengunjung</option>
                        </select>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="loanDate">Tanggal Pinjam <span class="required">*</span></label>
                            <input type="date" id="loanDate" name="loan_date" required 
                                value="${new Date().toISOString().split('T')[0]}">
                        </div>
                        <div class="form-group">
                            <label for="returnDate">Tanggal Kembali <span class="required">*</span></label>
                            <input type="date" id="returnDate" name="return_date" required
                                value="${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}">
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('addLoanModal')">
                            Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitLoanBtn">
                            Simpan Peminjaman
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Load available books and visitors
        this.loadAvailableBooks();
        this.loadVisitorsForLoan();

        // Setup form submission
        document.getElementById('addLoanForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNewLoan();
        });
    }

    async loadAvailableBooks() {
        try {
            const availableBooks = await window.dbService.query(
                'SELECT * FROM books WHERE status = "Available" ORDER BY title'
            );

            const bookSelect = document.getElementById('loanBook');
            bookSelect.innerHTML = '<option value="">Pilih Buku</option>';

            availableBooks.forEach(book => {
                const option = document.createElement('option');
                option.value = book.id;
                option.textContent = `${book.title} - ${book.author}`;
                bookSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available books:', error);
        }
    }

    async loadVisitorsForLoan() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorSelect = document.getElementById('loanVisitor');
            visitorSelect.innerHTML = '<option value="">Pilih Pengunjung</option>';

            visitors.forEach(visitor => {
                const option = document.createElement('option');
                option.value = visitor.id;
                option.textContent = `${visitor.name} - ${visitor.institution || 'Tidak ada institusi'}`;
                visitorSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading visitors:', error);
        }
    }

    async saveNewLoan() {
        const form = document.getElementById('addLoanForm');
        const submitBtn = document.getElementById('submitLoanBtn');

        if (!form) return;

        const bookId = document.getElementById('loanBook').value;
        const visitorId = document.getElementById('loanVisitor').value;
        const loanDate = document.getElementById('loanDate').value;
        const returnDate = document.getElementById('returnDate').value;

        if (!bookId || !visitorId || !loanDate || !returnDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            const loanData = {
                book_id: parseInt(bookId),
                visitor_id: parseInt(visitorId),
                loan_date: loanDate,
                return_date: returnDate
            };

            const result = await window.dbService.createLoan(loanData);

            if (result.changes > 0) {
                this.showMessage('Peminjaman berhasil dibuat!', 'success');
                this.closeModal('addLoanModal');

                // Refresh loans page
                if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                }
            } else {
                this.showMessage('Gagal membuat peminjaman', 'error');
            }

        } catch (error) {
            console.error('Error saving loan:', error);
            this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Peminjaman';
        }
    }

    // Helper method untuk mengecek keterlambatan
    isLoanOverdue(loan) {
        if (loan.status !== 'On Loan') return false;
        const returnDate = new Date(loan.return_date);
        return returnDate < new Date();
    }

    // Escape HTML untuk mencegah XSS
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Method untuk toggle kategori custom di form edit
    toggleEditCustomCategory() {
        const categorySelect = document.getElementById('editBookCategory');
        const customCategoryRow = document.getElementById('editCustomCategoryRow');

        if (categorySelect.value === 'custom') {
            customCategoryRow.style.display = 'flex';
        } else {
            customCategoryRow.style.display = 'none';
        }
    }

    // Setup form edit buku
    setupEditBookForm() {
        const form = document.getElementById('editBookForm');
        const synopsisTextarea = document.getElementById('editBookSynopsis');

        if (!form) return;

        // Character counter untuk sinopsis
        if (synopsisTextarea) {
            synopsisTextarea.addEventListener('input', function () {
                const counter = document.getElementById('editSynopsisCounter');
                if (counter) {
                    counter.textContent = this.value.length;
                }
            });
        }

        // Form submission
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveEditedBook();
        });
    }

    // Method untuk mencari peminjaman
    async searchLoans() {
        const keyword = document.getElementById('loanSearch').value;
        let loans = await window.dbService.getAllLoans();

        if (keyword) {
            loans = loans.filter(loan =>
                loan.book_title.toLowerCase().includes(keyword.toLowerCase()) ||
                loan.visitor_name.toLowerCase().includes(keyword.toLowerCase())
            );
        }

        // Update table display
        this.updateLoansTable(loans);
    }

    async filterLoansByStatus() {
        const status = document.getElementById('loanStatusFilter').value;
        let loans = await window.dbService.getAllLoans();

        if (status === 'overdue') {
            loans = loans.filter(loan => this.isLoanOverdue(loan));
        } else if (status !== 'all') {
            loans = loans.filter(loan => loan.status === status);
        }

        this.updateLoansTable(loans);
    }

    updateLoansTable(loans) {
        const tbody = document.querySelector('#loansPage tbody');
        if (!tbody) return;

        tbody.innerHTML = loans.map(loan => {
            const isOverdue = this.isLoanOverdue(loan);
            const statusClass = loan.status === 'On Loan' ?
                (isOverdue ? 'overdue' : 'on-loan') : 'returned';

            return `
                <div class="table-container">
                    <table class="table">
                        <tbody>
                            ${loans.map(loan => {
                const isOverdue = this.isLoanOverdue(loan);
                const daysOverdue = isOverdue ? this.calculateDaysOverdue(loan.return_date) : 0;
                const statusClass = loan.status === 'On Loan' ?
                    (isOverdue ? 'overdue' : 'on-loan') : 'returned';

                return `
                                <tr>
                                    <td>${loan.id}</td>
                                    <td>
                                        <strong>${loan.book_title}</strong>
                                        <br>
                                        <small style="color: var(--text-gray);">${loan.author || ''}</small>
                                    </td>
                                    <td>
                                        <strong>${loan.visitor_name}</strong>
                                        <br>
                                        <small style="color: var(--text-gray);">${loan.institution || ''}</small>
                                    </td>
                                    <td>${this.formatDate(loan.loan_date)}</td>
                                    <td style="color: ${isOverdue ? 'var(--danger)' : 'inherit'}; font-weight: ${isOverdue ? '600' : 'normal'}">
                                        ${this.formatDate(loan.return_date)}
                                        ${isOverdue ? ' ⚠️' : ''}
                                    </td>
                                    <td>
                                        <span class="status-badge ${statusClass}">
                                            ${loan.status === 'On Loan' ?
                        (isOverdue ? 'Terlambat' : 'Dipinjam') :
                        'Dikembalikan'}
                                        </span>
                                    </td>
                                    <td style="color: ${daysOverdue > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600">
                                        ${daysOverdue > 0 ? `${daysOverdue} hari` : '-'}
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-primary" onclick="app.viewLoanDetail(${loan.id})" title="Detail">
                                                👁️
                                            </button>
                                            ${loan.status === 'On Loan' ? `
                                                <button class="btn btn-sm btn-success" onclick="app.returnBook(${loan.id})" title="Kembalikan">
                                                    🔄
                                                </button>
                                                <button class="btn btn-sm btn-warning" onclick="app.extendLoan(${loan.id})" title="Perpanjang">
                                                    📅
                                                </button>
                                            ` : ''}
                                            ${window.authService.isAdmin() ? `
                                                <button class="btn btn-sm btn-danger" onclick="app.deleteLoan(${loan.id})" title="Hapus">
                                                    🗑️
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                                `;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }).join('');
    }

    // Method untuk mengembalikan buku - PASTIKAN SUDAH ADA
    async returnBook(loanId) {
        if (!confirm('Apakah Anda yakin ingin mengembalikan buku ini?')) {
            return;
        }

        try {
            const result = await window.dbService.returnBook(loanId);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil dikembalikan!', 'success');

                // Tutup modal detail jika terbuka
                this.closeModal('loanDetailModal');

                // Refresh current page
                if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                } else if (this.currentPage === 'books') {
                    await this.loadBooksPage();
                } else if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                }
            } else {
                this.showMessage('Gagal mengembalikan buku', 'error');
            }
        } catch (error) {
            console.error('Error returning book:', error);
            this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
        }
    }


    // Helper methods untuk data processing
    getUniqueInstitutions(visitors) {
        const institutions = visitors.map(v => v.institution).filter(Boolean);
        return [...new Set(institutions)];
    }

    getTodayVisitors(visitors) {
        const today = new Date().toISOString().split('T')[0];
        return visitors.filter(v => v.visit_date === today);
    }

    getOverdueLoans(loans) {
        const today = new Date();
        return loans.filter(loan => {
            if (loan.status !== 'On Loan') return false;
            const returnDate = new Date(loan.return_date);
            return returnDate < today;
        });
    }

    isLoanOverdue(loan) {
        if (loan.status !== 'On Loan') return false;
        const returnDate = new Date(loan.return_date);
        return returnDate < new Date();
    }

    getMostPopularCategory(books) {
        const categories = books.map(b => b.category).filter(Boolean);
        if (categories.length === 0) return '-';

        const categoryCount = {};
        categories.forEach(cat => {
            categoryCount[cat] = (categoryCount[cat] || 0) + 1;
        });

        return Object.keys(categoryCount).reduce((a, b) =>
            categoryCount[a] > categoryCount[b] ? a : b
        );
    }

    // Method untuk format tanggal yang lebih baik
    formatDate(dateString) {
        if (!dateString) return '-';

        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '-';

            return date.toLocaleDateString('id-ID', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return '-';
        }
    }


    formatDateForInput(date) {
        return date.toISOString().split('T')[0];
    }

    async saveNewBook() {
        const form = document.getElementById('addBookForm');
        const submitBtn = document.getElementById('submitBookBtn');

        if (!form) return;

        // Validasi form
        const title = document.getElementById('bookTitle').value.trim();
        const author = document.getElementById('bookAuthor').value.trim();

        if (!title) {
            this.showMessage('Judul buku harus diisi', 'error');
            this.validateBookField(document.getElementById('bookTitle'));
            return;
        }

        if (!author) {
            this.showMessage('Pengarang buku harus diisi', 'error');
            this.validateBookField(document.getElementById('bookAuthor'));
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            // Kumpulkan data form
            const title = document.getElementById('bookTitle').value.trim();
            const author = document.getElementById('bookAuthor').value.trim();
            const publisher = document.getElementById('bookPublisher').value.trim();
            const year = document.getElementById('bookYear').value;
            const pages = document.getElementById('bookPages').value;
            const isbn = document.getElementById('bookISBN').value.trim();
            const status = document.getElementById('bookStatus').value;
            const synopsis = document.getElementById('bookSynopsis').value.trim();

            // Handle kategori
            let category = document.getElementById('bookCategory').value;
            if (category === 'custom') {
                category = document.getElementById('customCategory').value.trim();
                if (!category) {
                    this.showMessage('Harap isi kategori baru', 'error');
                    return;
                }
            }

            // Handle file uploads
            const coverFile = document.getElementById('bookCover').files[0];
            const pdfFile = document.getElementById('bookPDF').files[0];

            let coverPath = null;
            let pdfPath = null;

            // Simpan file cover
            if (coverFile) {
                try {
                    const arrayBuffer = await coverFile.arrayBuffer();
                    const fileName = `cover_${Date.now()}_${coverFile.name}`;
                    coverPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'covers');
                    console.log('Cover saved to:', coverPath);
                } catch (error) {
                    console.error('Error saving cover:', error);
                    this.showMessage('Gagal menyimpan cover', 'error');
                }
            }

            // Simpan file PDF
            if (pdfFile) {
                try {
                    const arrayBuffer = await pdfFile.arrayBuffer();
                    const fileName = `book_${Date.now()}_${pdfFile.name}`;
                    pdfPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'pdfs');
                    console.log('PDF saved to:', pdfPath);
                } catch (error) {
                    console.error('Error saving PDF:', error);
                    this.showMessage('Gagal menyimpan file PDF', 'error');
                }
            }

            // Siapkan data buku
            const bookData = {
                title: title,
                author: author,
                publisher: publisher || null,
                year: year ? parseInt(year) : null,
                pages: pages ? parseInt(pages) : null,
                isbn: isbn || null,
                category: category || null,
                status: status || 'Available',
                synopsis: synopsis || null,
                cover_image: coverPath,
                pdf_file: pdfPath
            };

            // Simpan ke database
            const result = await window.dbService.createBook(bookData);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil ditambahkan!', 'success');

                // Kembali ke halaman manajemen buku secara otomatis
                setTimeout(() => {
                    this.navigateTo('books');
                }, 1000);

            } else {
                this.showMessage('Gagal menambahkan buku', 'error');
            }

        } catch (error) {
            console.error('Error saving book:', error);

            if (error.message && error.message.includes('UNIQUE constraint failed')) {
                this.showMessage('ISBN sudah terdaftar untuk buku lain', 'error');
            } else {
                this.showMessage('Terjadi kesalahan saat menyimpan buku: ' + error.message, 'error');
            }
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Buku';
        }
    }

    // Method untuk menyimpan file (simulasi)
    async saveFile(file, folder) {
        // Dalam Electron, kita bisa menggunakan electronAPI untuk menyimpan file
        // Untuk sementara, kita return path simulasi
        return `./assets/${folder}/${Date.now()}_${file.name}`;
    }

    // Method untuk menutup modal - PASTIKAN ADA
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.remove();
        }
        // Juga hapus dari modalContainer
        const modalContainer = document.getElementById('modalContainer');
        if (modalContainer) {
            modalContainer.innerHTML = '';
        }
    }

    async loadSettingsPage() {
        if (!window.authService.isAdmin()) {
            document.getElementById('settingsPage').innerHTML = `
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Akses Ditolak</h3>
                    </div>
                    <p>Anda tidak memiliki akses ke halaman pengaturan. Hanya administrator yang dapat mengakses halaman ini.</p>
                </div>
            `;
            return;
        }

        const users = await window.dbService.getAllUsers();

        const settingsHTML = `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Manajemen Pengguna</h3>
                </div>
                
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Nama Lengkap</th>
                                <th>Role</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(user => `
                                <tr>
                                    <td>${user.id}</td>
                                    <td>${user.username}</td>
                                    <td>${user.full_name}</td>
                                    <td>${user.role}</td>
                                    <td>
                                        <button class="btn btn-sm btn-warning" onclick="app.editUser(${user.id})">Edit</button>
                                        ${user.id !== window.authService.getCurrentUser().id ? `
                                            <button class="btn btn-sm btn-danger" onclick="app.deleteUser(${user.id})">Hapus</button>
                                        ` : ''}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <div class="form-actions">
                    <button class="btn btn-primary" onclick="app.showAddUserModal()">Tambah Pengguna</button>
                </div>
            </div>
            
            <div class="card" style="margin-top: 20px;">
                <div class="card-header">
                    <h3 class="card-title">Ubah Password</h3>
                </div>
                
                <form id="changePasswordForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Password Saat Ini</label>
                            <input type="password" id="currentPassword" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Password Baru</label>
                            <input type="password" id="newPassword" required>
                        </div>
                        <div class="form-group">
                            <label>Konfirmasi Password</label>
                            <input type="password" id="confirmPassword" required>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">Ubah Password</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('settingsPage').innerHTML = settingsHTML;

        // Add form submit listener
        document.getElementById('changePasswordForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.changePassword();
        });
    }

    // Utility methods
    toggleSidebar() {
        document.getElementById('sidebar').classList.toggle('collapsed');
    }

    toggleUserMenu() {
        document.getElementById('userDropdown').classList.toggle('show');
    }

    hideUserMenu() {
        document.getElementById('userDropdown').classList.remove('show');
    }

    showMessage(message, type = 'info') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'error' ? 'var(--danger)' : type === 'success' ? 'var(--success)' : 'var(--primary)'};
            color: white;
            border-radius: var(--radius-md);
            z-index: 1001;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    async handleGlobalSearch() {
        const keyword = document.getElementById('globalSearch').value;
        if (!keyword) return;

        // Implement global search logic based on current page
        switch (this.currentPage) {
            case 'books':
                await this.searchBooks(keyword);
                break;
            case 'visitors':
                await this.searchVisitors(keyword);
                break;
            case 'loans':
                await this.searchLoans(keyword);
                break;
            default:
                this.showMessage('Fitur pencarian global akan diimplementasikan', 'info');
        }
    }

    // Placeholder methods for modal operations
    showAddBookModal() {
        this.showMessage('Fitur tambah buku akan diimplementasikan', 'info');
    }

    viewBook(id) {
        this.showMessage(`Melihat detail buku ID: ${id}`, 'info');
    }

    editBook(id) {
        this.showMessage(`Edit buku ID: ${id}`, 'info');
    }

    // Method untuk menampilkan modal tambah pengunjung (versi enhanced)
    showAddVisitorModal() {
        const modalHTML = `
        <div class="modal" id="addVisitorModal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">👤 Form Pendaftaran Pengunjung Baru</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('addVisitorModal')">✕</button>
                </div>
                
                <form id="addVisitorForm">
                    <div class="form-section">
                        <h4>📝 Data Pribadi</h4>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="visitorName">Nama Lengkap <span class="required">*</span></label>
                                <input type="text" id="visitorName" name="name" required 
                                    placeholder="Masukkan nama lengkap pengunjung"
                                    oninput="app.validateVisitorName(this)">
                                <div class="error-message" id="nameError"></div>
                            </div>
                            <div class="form-group">
                                <label for="visitorIdentity">Nomor Identitas <span class="required">*</span></label>
                                <input type="text" id="visitorIdentity" name="identity_number" required 
                                    placeholder="NIK/KTP/SIM/Nomor Identitas"
                                    oninput="app.validateIdentityNumber(this)">
                                <div class="error-message" id="identityError"></div>
                                <small class="text-muted">Nomor identitas harus unik untuk setiap pengunjung</small>
                            </div>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>🏢 Informasi Institusi</h4>
                        <div class="form-group">
                            <label for="visitorInstitution">Jenis Institusi</label>
                            <select id="visitorInstitution" name="institution" onchange="app.onInstitutionChange(this)">
                                <option value="">Pilih Jenis Institusi</option>
                                <option value="Umum">Umum</option>
                                <option value="Sekolah">Sekolah</option>
                                <option value="Universitas">Universitas</option>
                                <option value="Perusahaan">Perusahaan</option>
                                <option value="Pemerintah">Pemerintah</option>
                                <option value="custom">Lainnya</option>
                            </select>
                        </div>
                        
                        <div class="form-group" id="customInstitutionGroup" style="display: none;">
                            <label for="customInstitution">Nama Institusi <span class="required">*</span></label>
                            <input type="text" id="customInstitution" name="custom_institution" 
                                placeholder="Masukkan nama institusi">
                            <div class="error-message" id="institutionError"></div>
                        </div>

                        <div class="form-group" id="institutionNameGroup" style="display: none;">
                            <label for="institutionName">Nama Institusi</label>
                            <input type="text" id="institutionName" name="institution_name" 
                                placeholder="Contoh: SMP Negeri 1 Jakarta, PT. Contoh, dll.">
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>🎯 Tujuan Kunjungan</h4>
                        <div class="form-group">
                            <label for="visitorPurpose">Tujuan Utama</label>
                            <select id="visitorPurpose" name="visit_purpose" onchange="app.onPurposeChange(this)">
                                <option value="">Pilih Tujuan Kunjungan</option>
                                <option value="Membaca">Membaca</option>
                                <option value="Meminjam Buku">Meminjam Buku</option>
                                <option value="Riset/Studi">Riset/Studi</option>
                                <option value="Konsultasi">Konsultasi</option>
                                <option value="Tour/Pengenalan">Tour/Pengenalan</option>
                                <option value="Lainnya">Lainnya</option>
                            </select>
                        </div>

                        <div class="form-group" id="customPurposeGroup" style="display: none;">
                            <label for="customPurpose">Tujuan Lainnya</label>
                            <input type="text" id="customPurpose" name="custom_purpose" 
                                placeholder="Jelaskan tujuan kunjungan">
                        </div>

                        <div class="form-group">
                            <label for="visitorNotes">Catatan Tambahan (Opsional)</label>
                            <textarea id="visitorNotes" name="notes" rows="3" placeholder="Catatan khusus mengenai pengunjung..."></textarea>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>📅 Informasi Kunjungan</h4>
                        <div class="form-group">
                            <label for="visitorDate">Tanggal Kunjungan <span class="required">*</span></label>
                            <input type="date" id="visitorDate" name="visit_date" required 
                                value="${new Date().toISOString().split('T')[0]}">
                        </div>
                    </div>

                    <div class="visitor-summary" style="background: var(--menu-hover); padding: 15px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px;">📊 Ringkasan Pendaftaran</h4>
                        <div id="visitorSummary">
                            <div style="color: var(--text-gray); text-align: center;">
                                Isi form untuk melihat ringkasan
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('addVisitorModal')">
                            ❌ Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitVisitorBtn">
                            ✅ Daftarkan Pengunjung
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Setup form event listeners
        this.setupVisitorForm();
        this.setupVisitorFormValidation();
    }

    // Setup form validation untuk pengunjung
    setupVisitorFormValidation() {
        const form = document.getElementById('addVisitorForm');

        // Real-time validation
        const nameInput = document.getElementById('visitorName');
        const identityInput = document.getElementById('visitorIdentity');

        if (nameInput) {
            nameInput.addEventListener('blur', () => this.validateVisitorName(nameInput));
        }

        if (identityInput) {
            identityInput.addEventListener('blur', () => this.validateIdentityNumber(identityInput));
        }

        // Update summary on input
        form.addEventListener('input', () => this.updateVisitorSummary());
    }

    // Validasi nama pengunjung
    validateVisitorName(input) {
        const errorElement = document.getElementById('nameError');
        const value = input.value.trim();

        if (!value) {
            errorElement.textContent = 'Nama harus diisi';
            input.classList.add('error');
            return false;
        }

        if (value.length < 3) {
            errorElement.textContent = 'Nama terlalu pendek (minimal 3 karakter)';
            input.classList.add('error');
            return false;
        }

        errorElement.textContent = '';
        input.classList.remove('error');
        this.updateVisitorSummary();
        return true;
    }

    // Validasi nomor identitas
    validateIdentityNumber(input) {
        const errorElement = document.getElementById('identityError');
        const value = input.value.trim();

        if (!value) {
            errorElement.textContent = 'Nomor identitas harus diisi';
            input.classList.add('error');
            return false;
        }

        if (value.length < 5) {
            errorElement.textContent = 'Nomor identitas terlalu pendek';
            input.classList.add('error');
            return false;
        }

        errorElement.textContent = '';
        input.classList.remove('error');
        this.updateVisitorSummary();
        return true;
    }

    // Method ketika institusi berubah
    onInstitutionChange(selectElement) {
        const customGroup = document.getElementById('customInstitutionGroup');
        const nameGroup = document.getElementById('institutionNameGroup');

        if (selectElement.value === 'custom') {
            customGroup.style.display = 'block';
            nameGroup.style.display = 'none';
        } else if (selectElement.value) {
            customGroup.style.display = 'none';
            nameGroup.style.display = 'block';
        } else {
            customGroup.style.display = 'none';
            nameGroup.style.display = 'none';
        }
        this.updateVisitorSummary();
    }

    // Method ketika tujuan berubah
    onPurposeChange(selectElement) {
        const customGroup = document.getElementById('customPurposeGroup');

        if (selectElement.value === 'Lainnya') {
            customGroup.style.display = 'block';
        } else {
            customGroup.style.display = 'none';
        }
        this.updateVisitorSummary();
    }

    // Update visitor summary
    updateVisitorSummary() {
        const summary = document.getElementById('visitorSummary');
        const name = document.getElementById('visitorName')?.value;
        const identity = document.getElementById('visitorIdentity')?.value;
        const institution = document.getElementById('visitorInstitution')?.value;
        const customInstitution = document.getElementById('customInstitution')?.value;
        const institutionName = document.getElementById('institutionName')?.value;
        const purpose = document.getElementById('visitorPurpose')?.value;
        const customPurpose = document.getElementById('customPurpose')?.value;
        const visitDate = document.getElementById('visitorDate')?.value;

        if (name && identity) {
            const finalInstitution = institution === 'custom' ? customInstitution :
                institution && institutionName ? `${institution} - ${institutionName}` :
                    institution || 'Tidak ada';

            const finalPurpose = purpose === 'Lainnya' ? customPurpose : purpose || 'Tidak disebutkan';

            summary.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.9rem;">
                <div><strong>Nama:</strong> ${name}</div>
                <div><strong>ID:</strong> ${identity}</div>
                <div><strong>Institusi:</strong> ${finalInstitution}</div>
                <div><strong>Tujuan:</strong> ${finalPurpose}</div>
                <div><strong>Tanggal:</strong> ${visitDate ? this.formatDate(visitDate) : '-'}</div>
                <div><strong>Status:</strong> <span class="status-badge active">Aktif</span></div>
            </div>
        `;
        } else {
            summary.innerHTML = '<div style="color: var(--text-gray); text-align: center;">Isi form untuk melihat ringkasan</div>';
        }
    }

    setupVisitorForm() {
        const form = document.getElementById('addVisitorForm');
        const institutionSelect = document.getElementById('visitorInstitution');
        const customInstitutionGroup = document.getElementById('customInstitutionGroup');

        if (institutionSelect && customInstitutionGroup) {
            institutionSelect.addEventListener('change', function () {
                if (this.value === 'custom') {
                    customInstitutionGroup.style.display = 'block';
                } else {
                    customInstitutionGroup.style.display = 'none';
                }
            });
        }

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNewVisitor();
        });
    }

    async saveNewVisitor() {
        const form = document.getElementById('addVisitorForm');
        const submitBtn = document.getElementById('submitVisitorBtn');

        if (!form) return;

        const name = document.getElementById('visitorName').value.trim();
        const identityNumber = document.getElementById('visitorIdentity').value.trim();
        const institution = document.getElementById('visitorInstitution').value;
        const customInstitution = document.getElementById('customInstitution')?.value.trim();
        const purpose = document.getElementById('visitorPurpose').value;
        const visitDate = document.getElementById('visitorDate').value;

        if (!name || !identityNumber || !visitDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            const finalInstitution = institution === 'custom' ? customInstitution : institution;

            const visitorData = {
                name: name,
                identity_number: identityNumber,
                institution: finalInstitution || null,
                visit_purpose: purpose || null,
                visit_date: visitDate
            };

            const result = await window.dbService.createVisitor(visitorData);

            if (result.changes > 0) {
                this.showMessage('Pengunjung berhasil ditambahkan!', 'success');
                this.closeModal('addVisitorModal');

                // Refresh visitors page
                if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                }
            } else {
                this.showMessage('Gagal menambahkan pengunjung', 'error');
            }

        } catch (error) {
            console.error('Error saving visitor:', error);
            if (error.message && error.message.includes('UNIQUE constraint failed')) {
                this.showMessage('Nomor identitas sudah terdaftar', 'error');
            } else {
                this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
            }
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Pengunjung';
        }
    }

    // Method untuk meminjam buku dari grid buku
    async borrowBookFromGrid(bookId) {
        try {
            // Get book details
            const book = await window.dbService.getBookById(bookId);
            if (!book) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            if (book.status !== 'Available') {
                this.showMessage('Buku sedang tidak tersedia untuk dipinjam', 'warning');
                return;
            }

            // Show borrow modal
            this.showBorrowModal(book);
        } catch (error) {
            console.error('Error borrowing book:', error);
            this.showMessage('Gagal memproses peminjaman', 'error');
        }
    }

    // Method untuk meminjam buku untuk pengunjung tertentu - PASTIKAN ADA
    async borrowForVisitor(visitorId) {
        try {
            console.log('📋 Borrow for visitor:', visitorId);

            // Validasi visitorId
            if (!visitorId) {
                this.showMessage('ID pengunjung tidak valid', 'error');
                return;
            }

            // Dapatkan data pengunjung
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            console.log('👤 Visitor data for borrowing:', visitor);

            if (!visitor) {
                this.showMessage('Pengunjung tidak ditemukan', 'error');
                return;
            }

            // Tampilkan modal peminjaman
            this.showBorrowModal(null, visitor);

        } catch (error) {
            console.error('❌ Error in borrowForVisitor:', error);
            this.showMessage('Gagal memproses peminjaman: ' + error.message, 'error');
        }
    }

    viewVisitor(id) {
        this.showMessage(`Melihat detail pengunjung ID: ${id}`, 'info');
    }

    showAddLoanModal() {
        this.showMessage('Fitur tambah peminjaman akan diimplementasikan', 'info');
    }

    showBorrowModal(book = null, visitor = null) {
        const modalHTML = `
        <div class="modal" id="borrowModal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">📋 Form Peminjaman Buku</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('borrowModal')">✕</button>
                </div>
                
                <form id="borrowForm">
                    <div class="form-section">
                        <h4>📖 Informasi Buku</h4>
                        ${book ? `
                            <div class="form-group">
                                <label>Buku yang Dipinjam</label>
                                <div class="selected-book" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">📚</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${book.title}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${book.author} • ${book.year || 'Tahun tidak diketahui'} • ${book.pages || '0'} halaman
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge available">Tersedia</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowBookId" name="book_id" value="${book.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-group">
                                <label for="borrowBookSelect">Pilih Buku <span class="required">*</span></label>
                                <select id="borrowBookSelect" name="book_id" required onchange="app.onBookSelectChange(this)">
                                    <option value="">Pilih Buku yang Akan Dipinjam</option>
                                </select>
                                <div class="book-info-preview" id="bookInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                    <!-- Book info will be displayed here -->
                                </div>
                            </div>
                        `}
                    </div>

                    <div class="form-section">
                        <h4>👤 Informasi Peminjam</h4>
                        ${visitor ? `
                            <div class="form-group">
                                <label>Data Peminjam</label>
                                <div class="selected-visitor" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">👤</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${visitor.name}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${visitor.identity_number} • ${visitor.institution || 'Tidak ada institusi'}
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge active">Pengunjung Terdaftar</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowVisitorId" name="visitor_id" value="${visitor.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="borrowVisitorSelect">Pilih Pengunjung <span class="required">*</span></label>
                                    <select id="borrowVisitorSelect" name="visitor_id" required onchange="app.onVisitorSelectChange(this)">
                                        <option value="">Pilih Pengunjung</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label style="color: transparent;">.</label>
                                    <button type="button" class="btn btn-outline" onclick="app.showAddVisitorModal()" style="width: 100%;">
                                        + Daftarkan Pengunjung Baru
                                    </button>
                                </div>
                            </div>
                            <div class="visitor-info-preview" id="visitorInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                <!-- Visitor info will be displayed here -->
                            </div>
                        `}
                    </div>

                    <div class="form-section">
                        <h4>📅 Periode Peminjaman</h4>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="borrowDate">Tanggal Pinjam <span class="required">*</span></label>
                                <input type="date" id="borrowDate" name="loan_date" required 
                                    value="${new Date().toISOString().split('T')[0]}"
                                    onchange="app.calculateReturnDate()">
                            </div>
                            <div class="form-group">
                                <label for="borrowDuration">Durasi Pinjam (hari) <span class="required">*</span></label>
                                <select id="borrowDuration" name="duration" required onchange="app.calculateReturnDate()">
                                    <option value="3">3 Hari</option>
                                    <option value="7" selected>7 Hari</option>
                                    <option value="14">14 Hari</option>
                                    <option value="30">30 Hari</option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group" id="customDurationGroup" style="display: none;">
                            <label for="customDuration">Jumlah Hari</label>
                            <input type="number" id="customDuration" name="custom_duration" min="1" max="60" 
                                value="7" onchange="app.calculateCustomReturnDate()">
                        </div>

                        <div class="form-group">
                            <label for="borrowReturnDate">Tanggal Kembali <span class="required">*</span></label>
                            <input type="date" id="borrowReturnDate" name="return_date" required
                                value="${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}"
                                readonly style="background: var(--input-bg);">
                            <small class="text-muted">Tanggal kembali dihitung otomatis berdasarkan durasi</small>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>📝 Informasi Tambahan</h4>
                        <div class="form-group">
                            <label for="borrowNotes">Catatan Peminjaman (Opsional)</label>
                            <textarea id="borrowNotes" name="notes" rows="3" placeholder="Catatan khusus mengenai peminjaman ini..."></textarea>
                        </div>
                    </div>

                    <div class="borrow-summary" style="background: var(--menu-hover); padding: 15px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px;">📊 Ringkasan Peminjaman</h4>
                        <div id="borrowSummary">
                            <div style="color: var(--text-gray); text-align: center;">
                                Pilih buku dan pengunjung untuk melihat ringkasan
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('borrowModal')">
                            ❌ Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitBorrowBtn">
                            ✅ Simpan Peminjaman
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Load data if needed
        if (!book) {
            this.loadAvailableBooksForBorrow();
        }
        if (!visitor) {
            this.loadVisitorsForBorrow();
        }

        // Setup form event listeners
        this.setupBorrowForm();
    }

    // Setup form peminjaman
    setupBorrowForm() {
        const form = document.getElementById('borrowForm');
        const durationSelect = document.getElementById('borrowDuration');
        const customDurationGroup = document.getElementById('customDurationGroup');

        if (durationSelect && customDurationGroup) {
            durationSelect.addEventListener('change', function () {
                if (this.value === 'custom') {
                    customDurationGroup.style.display = 'block';
                    app.calculateCustomReturnDate();
                } else {
                    customDurationGroup.style.display = 'none';
                    app.calculateReturnDate();
                }
            });
        }

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processBorrow();
        });
    }

    // Method ketika buku dipilih
    onBookSelectChange(selectElement) {
        const bookId = selectElement.value;
        const preview = document.getElementById('bookInfoPreview');

        if (bookId) {
            // Show loading
            preview.innerHTML = '<div style="text-align: center; color: var(--text-gray);">Memuat informasi buku...</div>';
            preview.style.display = 'block';

            // Load book info
            this.loadBookInfo(bookId);
        } else {
            preview.style.display = 'none';
        }
        this.updateBorrowSummary();
    }

    // Method ketika pengunjung dipilih
    onVisitorSelectChange(selectElement) {
        const visitorId = selectElement.value;
        const preview = document.getElementById('visitorInfoPreview');

        if (visitorId) {
            // Show loading
            preview.innerHTML = '<div style="text-align: center; color: var(--text-gray);">Memuat informasi pengunjung...</div>';
            preview.style.display = 'block';

            // Load visitor info
            this.loadVisitorInfo(visitorId);
        } else {
            preview.style.display = 'none';
        }
        this.updateBorrowSummary();
    }

    // Load book info for preview
    async loadBookInfo(bookId) {
        try {
            const book = await window.dbService.getBookById(bookId);
            const preview = document.getElementById('bookInfoPreview');

            if (book) {
                preview.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 1.5rem;">📚</div>
                    <div style="flex: 1;">
                        <strong>${book.title}</strong>
                        <div style="color: var(--text-gray); font-size: 0.9rem; margin-top: 4px;">
                            ${book.author} • ${book.year || 'Tahun tidak diketahui'} • ${book.pages || '0'} halaman
                        </div>
                        <div style="margin-top: 6px;">
                            <span class="status-badge ${book.status === 'Available' ? 'available' : 'unavailable'}">
                                ${book.status === 'Available' ? 'Tersedia' : 'Tidak Tersedia'}
                            </span>
                            ${book.category ? `<span class="category-tag">${book.category}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
            }
        } catch (error) {
            console.error('Error loading book info:', error);
        }
    }

    // Load visitor info for preview
    async loadVisitorInfo(visitorId) {
        try {
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            const activeLoans = await this.getVisitorActiveLoansCount(visitorId);
            const preview = document.getElementById('visitorInfoPreview');

            if (visitor) {
                preview.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 1.5rem;">👤</div>
                    <div style="flex: 1;">
                        <strong>${visitor.name}</strong>
                        <div style="color: var(--text-gray); font-size: 0.9rem; margin-top: 4px;">
                            ${visitor.identity_number} • ${visitor.institution || 'Tidak ada institusi'}
                        </div>
                        <div style="margin-top: 6px;">
                            <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                ${this.getVisitorStatusText(visitor)}
                            </span>
                            <span class="loan-count-badge">
                                ${activeLoans} pinjaman aktif
                            </span>
                        </div>
                    </div>
                </div>
            `;
            }
        } catch (error) {
            console.error('Error loading visitor info:', error);
        }
    }

    // Calculate return date based on duration
    calculateReturnDate() {
        const loanDate = document.getElementById('borrowDate').value;
        const durationSelect = document.getElementById('borrowDuration');
        const returnDateInput = document.getElementById('borrowReturnDate');

        if (!loanDate || durationSelect.value === 'custom') return;

        const duration = parseInt(durationSelect.value);
        const loanDateObj = new Date(loanDate);
        const returnDateObj = new Date(loanDateObj);
        returnDateObj.setDate(loanDateObj.getDate() + duration);

        returnDateInput.value = returnDateObj.toISOString().split('T')[0];
        this.updateBorrowSummary();
    }

    // Calculate custom return date
    calculateCustomReturnDate() {
        const loanDate = document.getElementById('borrowDate').value;
        const customDuration = document.getElementById('customDuration').value;
        const returnDateInput = document.getElementById('borrowReturnDate');

        if (!loanDate || !customDuration) return;

        const duration = parseInt(customDuration);
        const loanDateObj = new Date(loanDate);
        const returnDateObj = new Date(loanDateObj);
        returnDateObj.setDate(loanDateObj.getDate() + duration);

        returnDateInput.value = returnDateObj.toISOString().split('T')[0];
        this.updateBorrowSummary();
    }

    // Update borrow summary
    updateBorrowSummary() {
        const summary = document.getElementById('borrowSummary');
        const bookId = document.getElementById('borrowBookId') ?
            document.getElementById('borrowBookId').value :
            document.getElementById('borrowBookSelect')?.value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect')?.value;

        const loanDate = document.getElementById('borrowDate')?.value;
        const returnDate = document.getElementById('borrowReturnDate')?.value;

        if (bookId && visitorId && loanDate && returnDate) {
            const loanDateObj = new Date(loanDate);
            const returnDateObj = new Date(returnDate);
            const diffTime = Math.abs(returnDateObj - loanDateObj);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            summary.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                    <strong>Durasi:</strong> ${diffDays} hari
                </div>
                <div>
                    <strong>Status:</strong> <span class="status-badge on-loan">Akan Dipinjam</span>
                </div>
                <div>
                    <strong>Mulai:</strong> ${this.formatDate(loanDate)}
                </div>
                <div>
                    <strong>Selesai:</strong> ${this.formatDate(returnDate)}
                </div>
            </div>
        `;
        } else {
            summary.innerHTML = '<div style="color: var(--text-gray); text-align: center;">Pilih buku dan pengunjung untuk melihat ringkasan</div>';
        }
    }

    async loadAvailableBooksForBorrow() {
        try {
            const availableBooks = await window.dbService.query(
                'SELECT * FROM books WHERE status = "Available" ORDER BY title'
            );

            const bookSelect = document.getElementById('borrowBookSelect');
            bookSelect.innerHTML = '<option value="">Pilih Buku</option>';

            availableBooks.forEach(book => {
                const option = document.createElement('option');
                option.value = book.id;
                option.textContent = `${book.title} - ${book.author}`;
                bookSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available books:', error);
        }
    }

    async loadVisitorsForBorrow() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorSelect = document.getElementById('borrowVisitorSelect');
            visitorSelect.innerHTML = '<option value="">Pilih Pengunjung</option>';

            visitors.forEach(visitor => {
                const option = document.createElement('option');
                option.value = visitor.id;
                option.textContent = `${visitor.name} - ${visitor.institution || 'Tidak ada institusi'} (${visitor.identity_number})`;
                visitorSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading visitors:', error);
        }
    }

    async processBorrow() {
        const form = document.getElementById('borrowForm');
        const submitBtn = document.getElementById('submitBorrowBtn');

        if (!form) return;

        const bookId = document.getElementById('borrowBookId') ?
            document.getElementById('borrowBookId').value :
            document.getElementById('borrowBookSelect').value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect').value;

        const loanDate = document.getElementById('borrowDate').value;
        const returnDate = document.getElementById('borrowReturnDate').value;

        if (!bookId || !visitorId || !loanDate || !returnDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Validate dates
        if (new Date(returnDate) <= new Date(loanDate)) {
            this.showMessage('Tanggal kembali harus setelah tanggal pinjam', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Memproses...';

        try {
            const loanData = {
                book_id: itemType === 'book' ? parseInt(itemId) : null,
                archive_id: itemType === 'archive' ? parseInt(itemId) : null,
                visitor_id: parseInt(visitorId),
                loan_date: loanDate,
                return_date: returnDate,
                item_type: itemType // 'book' atau 'archive'
            };

            const result = await window.dbService.createLoan(loanData);

            if (result.changes > 0) {
                this.showMessage('Peminjaman berhasil dibuat!', 'success');
                this.closeModal('borrowModal');

                // Refresh current page based on context
                if (this.currentPage === 'books') {
                    await this.loadBooksPage();
                } else if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                } else if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                }
            } else {
                this.showMessage('Gagal membuat peminjaman', 'error');
            }

        } catch (error) {
            console.error('Error processing borrow:', error);
            this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Peminjaman';
        }
    }

    async loadBooksPage() {
        const books = await window.dbService.getAllBooks();
        const categories = await window.dbService.getBookCategories();

        const booksHTML = `
        <div class="card">
            <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                <h3 class="card-title">Manajemen Buku</h3>
                <button class="btn btn-primary" onclick="app.showAddBookPage()">
                    <span style="margin-right: 8px;">+</span> Tambah Buku
                </button>
            </div>
            
            <!-- Filter dan Search -->
            <div class="books-controls">
                <div class="search-container" style="flex: 1; min-width: 300px;">
                    <input type="text" id="bookSearch" placeholder="Cari judul, pengarang, atau kategori..." 
                        style="flex: 1;" onkeyup="app.searchBooks()">
                    <button class="btn btn-primary" onclick="app.searchBooks()">🔍</button>
                </div>
                
                <select id="categoryFilter" onchange="app.filterByCategory()">
                    <option value="all">Semua Kategori</option>
                    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                </select>
                
                <select id="statusFilter" onchange="app.filterByStatus()">
                    <option value="all">Semua Status</option>
                    <option value="Available">Tersedia</option>
                    <option value="On Loan">Dipinjam</option>
                </select>
                
                <select id="sortFilter" onchange="app.sortBooks()">
                    <option value="newest">Terbaru</option>
                    <option value="oldest">Terlama</option>
                    <option value="title_asc">Judul A-Z</option>
                    <option value="title_desc">Judul Z-A</option>
                </select>
            </div>
            
            <!-- Info statistik -->
            <div class="books-stats">
                <div class="stat-item">
                    <span class="stat-number">${books.length}</span>
                    <span class="stat-label">Total Buku</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${categories.length}</span>
                    <span class="stat-label">Kategori</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number" style="color: ${books.filter(b => b.status === 'Available').length === 0 ? 'var(--warning)' : 'inherit'}">
                        ${books.filter(b => b.status === 'Available').length}
                    </span>
                    <span class="stat-label">Tersedia</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${books.filter(b => b.status === 'On Loan').length}</span>
                    <span class="stat-label">Dipinjam</span>
                </div>
            </div>
            
            <!-- Grid Buku -->
            <div id="booksGrid" class="books-grid">
                ${this.generateBooksGrid(books)}
            </div>
            
            ${books.length === 0 ? `
                <div class="empty-state">
                    <div style="text-align: center; padding: 40px;">
                        <div style="font-size: 48px; margin-bottom: 16px;">📚</div>
                        <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada buku</h3>
                        <p style="color: var(--text-gray); margin-bottom: 20px;">Tambahkan buku pertama Anda untuk memulai</p>
                        <button class="btn btn-primary" onclick="app.showAddBookPage()">Tambah Buku Pertama</button>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

        document.getElementById('booksPage').innerHTML = booksHTML;
        document.getElementById('booksPage').classList.add('active');
    }

    // Method untuk generate grid buku dengan tombol pinjam
    // Method untuk generate grid buku dengan tombol pinjam
    generateBooksGrid(books) {
        if (books.length === 0) {
            return '<div class="empty-state">Tidak ada buku yang ditemukan</div>';
        }

        return `
        <div class="books-grid-container">
            ${books.map(book => `
                <div class="book-card" data-book-id="${book.id}">
                    <div class="book-cover">
                        ${book.cover_image ?
                `<img src="${book.cover_image}" alt="${book.title}" 
                                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                                    style="width: 100%; height: 100%; object-fit: cover;">` :
                `<div class="book-cover-placeholder">📖</div>`
            }
                            <div class="book-status ${book.status === 'Available' ? 'available' : 'unavailable'}">
                                ${book.status === 'Available' ? 'Tersedia' : 'Dipinjam'}
                            </div>
                        </div>
                        
                        <div class="book-info">
                            <h4 class="book-title" title="${book.title}">${book.title}</h4>
                            <p class="book-author">${book.author || 'Tidak diketahui'}</p>
                            <p class="book-meta">
                                ${book.year ? `Tahun: ${book.year}` : ''}
                                ${book.pages ? ` | ${book.pages} halaman` : ''}
                            </p>
                            <div class="book-category">${book.category || 'Umum'}</div>
                            
                            <div class="book-actions">
                                ${book.pdf_file ? `
                                    <button class="btn btn-sm btn-success" onclick="app.readBook(${book.id})" 
                                            title="Baca Buku">
                                        📖 Baca
                                    </button>
                                ` : ''}
                                
                                ${book.status === 'Available' ? `
                                    <button class="btn btn-sm btn-primary" onclick="app.borrowBookFromGrid(${book.id})" 
                                            title="Pinjam Buku">
                                        📋 Pinjam
                                    </button>
                                ` : `
                                    <button class="btn btn-sm btn-secondary" disabled title="Buku Sedang Dipinjam">
                                        ❌ Dipinjam
                                    </button>
                                `}
                                
                                <button class="btn btn-sm btn-info" onclick="app.viewBookDetail(${book.id})">
                                    👁️ Detail
                                </button>
                                
                                ${window.authService.isAdmin() ? `
                                <button class="btn btn-sm btn-warning" onclick="app.showEditBookModal(${book.id})" title="Edit">
                                    ✏️ Edit
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="app.deleteBook(${book.id})" title="Hapus">
                                    🗑️ Hapus
                                </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `).join('')}
        </div>
    `;
    }

    async loadVisitorsPage() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorStats = await window.dbService.getVisitorStats();

            // Pre-fetch active loans count for each visitor to avoid using 'await' inside the template literal
            const activeLoansCounts = {};
            for (const v of visitors) {
                activeLoansCounts[v.id] = await this.getVisitorActiveLoansCount(v.id);
            }

            const visitorsHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Pengunjung</h3>
                    <button class="btn btn-primary" onclick="app.showAddVisitorModal()">
                        <span style="margin-right: 8px;">+</span> Daftarkan Pengunjung
                    </button>
                </div>
                
                <!-- Visitor Statistics -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.totalVisitors}</span>
                        <span class="stat-label">Total Pengunjung</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.todayVisitors}</span>
                        <span class="stat-label">Hari Ini</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.uniqueInstitutions}</span>
                        <span class="stat-label">Institusi</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${await this.getActiveBorrowersCount()}</span>
                        <span class="stat-label">Sedang Meminjam</span>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="books-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="visitorSearch" placeholder="Cari nama, nomor identitas, atau institusi..." 
                            style="flex: 1;" onkeyup="app.searchVisitors()">
                        <button class="btn btn-primary" onclick="app.searchVisitors()">🔍</button>
                    </div>
                    
                    <select id="institutionFilter" onchange="app.filterVisitorsByInstitution()">
                        <option value="all">Semua Institusi</option>
                        <option value="Umum">Umum</option>
                        <option value="Sekolah">Sekolah</option>
                        <option value="Universitas">Universitas</option>
                        <option value="Perusahaan">Perusahaan</option>
                        <option value="Pemerintah">Pemerintah</option>
                        <option value="custom">Lainnya</option>
                    </select>
                </div>
                
                <!-- Tabel Pengunjung -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nama</th>
                                <th>Nomor Identitas</th>
                                <th>Institusi</th>
                                <th>Tujuan Kunjungan</th>
                                <th>Tanggal Daftar</th>
                                <th>Status</th>
                                <th>Peminjaman Aktif</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${visitors.map(visitor => `
                                <tr>
                                    <td>${visitor.id}</td>
                                    <td><strong>${visitor.name}</strong></td>
                                    <td>${visitor.identity_number || '-'}</td>
                                    <td>${visitor.institution || '-'}</td>
                                    <td>${visitor.visit_purpose || '-'}</td>
                                    <td>${this.formatDate(visitor.visit_date)}</td>
                                    <td>
                                        <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                            ${this.getVisitorStatusText(visitor)}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="loan-count">${activeLoansCounts[visitor.id] || 0}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-primary" onclick="app.viewVisitorDetail(${visitor.id})" title="Detail">
                                                👁️
                                            </button>
                                            <button class="btn btn-sm btn-success" onclick="app.borrowForVisitor(${visitor.id})" title="Pinjam Buku">
                                                📋
                                            </button>
                                            <button class="btn btn-sm btn-info" onclick="app.viewVisitorLoans(${visitor.id})" title="Lihat Peminjaman">
                                                📚
                                            </button>
                                            ${window.authService.isAdmin() ? `
                                            <button class="btn btn-sm btn-warning" onclick="app.showEditVisitorModal(${visitor.id})" title="Edit">
                                                ✏️ Edit
                                            </button>
                                            <button class="btn btn-sm btn-danger" onclick="app.deleteVisitor(${visitor.id})" title="Hapus">
                                                🗑️ Hapus
                                            </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                ${visitors.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">👥</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada pengunjung terdaftar</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Daftarkan pengunjung pertama untuk memulai</p>
                            <button class="btn btn-primary" onclick="app.showAddVisitorModal()">Daftarkan Pengunjung Pertama</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            document.getElementById('visitorsPage').innerHTML = visitorsHTML;

        } catch (error) {
            console.error('Error loading visitors page:', error);
            this.showMessage('Gagal memuat data pengunjung', 'error');
        }
    }

    // Method untuk menampilkan modal tambah pengunjung
    showAddVisitorModal() {
        const modalHTML = `
        <div class="modal" id="addVisitorModal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3 class="modal-title">Tambah Pengunjung Baru</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('addVisitorModal')">✕</button>
                </div>
                
                <form id="addVisitorForm">
                    <div class="form-group">
                        <label for="visitorName">Nama Lengkap <span class="required">*</span></label>
                        <input type="text" id="visitorName" name="name" required 
                            placeholder="Masukkan nama lengkap pengunjung">
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="visitorIdentity">Nomor Identitas <span class="required">*</span></label>
                            <input type="text" id="visitorIdentity" name="identity_number" required 
                                placeholder="NIK/KTP/SIM/Nomor Identitas">
                        </div>
                        <div class="form-group">
                            <label for="visitorInstitution">Institusi</label>
                            <select id="visitorInstitution" name="institution">
                                <option value="">Pilih Institusi</option>
                                <option value="Umum">Umum</option>
                                <option value="Sekolah">Sekolah</option>
                                <option value="Universitas">Universitas</option>
                                <option value="Perusahaan">Perusahaan</option>
                                <option value="Pemerintah">Pemerintah</option>
                                <option value="custom">Lainnya</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group" id="customInstitutionGroup" style="display: none;">
                        <label for="customInstitution">Nama Institusi</label>
                        <input type="text" id="customInstitution" name="custom_institution" 
                            placeholder="Masukkan nama institusi">
                    </div>
                    
                    <div class="form-group">
                        <label for="visitorPurpose">Tujuan Kunjungan</label>
                        <select id="visitorPurpose" name="visit_purpose">
                            <option value="">Pilih Tujuan</option>
                            <option value="Membaca">Membaca</option>
                            <option value="Meminjam Buku">Meminjam Buku</option>
                            <option value="Riset/Studi">Riset/Studi</option>
                            <option value="Konsultasi">Konsultasi</option>
                            <option value="Lainnya">Lainnya</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="visitorDate">Tanggal Kunjungan <span class="required">*</span></label>
                        <input type="date" id="visitorDate" name="visit_date" required 
                            value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('addVisitorModal')">
                            Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitVisitorBtn">
                            Simpan Pengunjung
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Setup form event listeners
        this.setupVisitorForm();
    }

    setupVisitorForm() {
        const form = document.getElementById('addVisitorForm');
        const institutionSelect = document.getElementById('visitorInstitution');
        const customInstitutionGroup = document.getElementById('customInstitutionGroup');

        if (institutionSelect && customInstitutionGroup) {
            institutionSelect.addEventListener('change', function () {
                if (this.value === 'custom') {
                    customInstitutionGroup.style.display = 'block';
                } else {
                    customInstitutionGroup.style.display = 'none';
                }
            });
        }

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNewVisitor();
        });
    }

    async saveNewVisitor() {
        const form = document.getElementById('addVisitorForm');
        const submitBtn = document.getElementById('submitVisitorBtn');

        if (!form) return;

        const name = document.getElementById('visitorName').value.trim();
        const identityNumber = document.getElementById('visitorIdentity').value.trim();
        const institution = document.getElementById('visitorInstitution').value;
        const customInstitution = document.getElementById('customInstitution')?.value.trim();
        const purpose = document.getElementById('visitorPurpose').value;
        const visitDate = document.getElementById('visitorDate').value;

        if (!name || !identityNumber || !visitDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            const finalInstitution = institution === 'custom' ? customInstitution : institution;

            const visitorData = {
                name: name,
                identity_number: identityNumber,
                institution: finalInstitution || null,
                visit_purpose: purpose || null,
                visit_date: visitDate
            };

            const result = await window.dbService.createVisitor(visitorData);

            if (result.changes > 0) {
                this.showMessage('Pengunjung berhasil ditambahkan!', 'success');
                this.closeModal('addVisitorModal');

                // Refresh visitors page
                if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                }
            } else {
                this.showMessage('Gagal menambahkan pengunjung', 'error');
            }

        } catch (error) {
            console.error('Error saving visitor:', error);
            if (error.message && error.message.includes('UNIQUE constraint failed')) {
                this.showMessage('Nomor identitas sudah terdaftar', 'error');
            } else {
                this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
            }
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Pengunjung';
        }
    }

    async borrowBookFromGrid(bookId) {
        try {
            // Get book details
            const book = await window.dbService.getBookById(bookId);
            if (!book) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            if (book.status !== 'Available') {
                this.showMessage('Buku sedang tidak tersedia untuk dipinjam', 'warning');
                return;
            }

            // Show borrow modal
            this.showBorrowModal(book);
        } catch (error) {
            console.error('Error borrowing book:', error);
            this.showMessage('Gagal memproses peminjaman', 'error');
        }
    }

    // Method untuk meminjam buku untuk pengunjung tertentu
    async borrowForVisitor(visitorId) {
        try {
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            if (!visitor) {
                this.showMessage('Pengunjung tidak ditemukan', 'error');
                return;
            }

            this.showBorrowModal(null, visitor);
        } catch (error) {
            console.error('Error setting up borrow for visitor:', error);
            this.showMessage('Gagal memproses peminjaman', 'error');
        }
    }


    // Modal untuk peminjaman buku
    showBorrowModal(book = null, visitor = null) {
        const modalHTML = `
        <div class="modal" id="borrowModal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">📋 Form Peminjaman Buku</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('borrowModal')">✕</button>
                </div>
                
                <form id="borrowForm">
                    <div class="form-section">
                        <h4>📖 Informasi Buku</h4>
                        ${book ? `
                            <div class="form-group">
                                <label>Buku yang Dipinjam</label>
                                <div class="selected-book" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">📚</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${book.title}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${book.author} • ${book.year || 'Tahun tidak diketahui'} • ${book.pages || '0'} halaman
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge available">Tersedia</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowBookId" name="book_id" value="${book.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-group">
                                <label for="borrowBookSelect">Pilih Buku <span class="required">*</span></label>
                                <select id="borrowBookSelect" name="book_id" required onchange="app.onBookSelectChange(this)">
                                    <option value="">Pilih Buku yang Akan Dipinjam</option>
                                </select>
                                <div class="book-info-preview" id="bookInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                    <!-- Book info will be displayed here -->
                                </div>
                            </div>
                        `}
                    </div>

                    <div class="form-section">
                        <h4>👤 Informasi Peminjam</h4>
                        ${visitor ? `
                            <div class="form-group">
                                <label>Data Peminjam</label>
                                <div class="selected-visitor" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">👤</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${visitor.name}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${visitor.identity_number} • ${visitor.institution || 'Tidak ada institusi'}
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge active">Pengunjung Terdaftar</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowVisitorId" name="visitor_id" value="${visitor.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="borrowVisitorSelect">Pilih Pengunjung <span class="required">*</span></label>
                                    <select id="borrowVisitorSelect" name="visitor_id" required onchange="app.onVisitorSelectChange(this)">
                                        <option value="">Pilih Pengunjung</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label style="color: transparent;">.</label>
                                    <button type="button" class="btn btn-outline" onclick="app.showAddVisitorModal()" style="width: 100%;">
                                        + Daftarkan Pengunjung Baru
                                    </button>
                                </div>
                            </div>
                            <div class="visitor-info-preview" id="visitorInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                <!-- Visitor info will be displayed here -->
                            </div>
                        `}
                    </div>

                    <div class="form-section">
                        <h4>📅 Periode Peminjaman</h4>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="borrowDate">Tanggal Pinjam <span class="required">*</span></label>
                                <input type="date" id="borrowDate" name="loan_date" required 
                                    value="${new Date().toISOString().split('T')[0]}"
                                    onchange="app.calculateReturnDate()">
                            </div>
                            <div class="form-group">
                                <label for="borrowDuration">Durasi Pinjam (hari) <span class="required">*</span></label>
                                <select id="borrowDuration" name="duration" required onchange="app.calculateReturnDate()">
                                    <option value="3">3 Hari</option>
                                    <option value="7" selected>7 Hari</option>
                                    <option value="14">14 Hari</option>
                                    <option value="30">30 Hari</option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group" id="customDurationGroup" style="display: none;">
                            <label for="customDuration">Jumlah Hari</label>
                            <input type="number" id="customDuration" name="custom_duration" min="1" max="60" 
                                value="7" onchange="app.calculateCustomReturnDate()">
                        </div>

                        <div class="form-group">
                            <label for="borrowReturnDate">Tanggal Kembali <span class="required">*</span></label>
                            <input type="date" id="borrowReturnDate" name="return_date" required
                                value="${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}"
                                readonly style="background: var(--input-bg);">
                            <small class="text-muted">Tanggal kembali dihitung otomatis berdasarkan durasi</small>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>📝 Informasi Tambahan</h4>
                        <div class="form-group">
                            <label for="borrowNotes">Catatan Peminjaman (Opsional)</label>
                            <textarea id="borrowNotes" name="notes" rows="3" placeholder="Catatan khusus mengenai peminjaman ini..."></textarea>
                        </div>
                    </div>

                    <div class="borrow-summary" style="background: var(--menu-hover); padding: 15px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px;">📊 Ringkasan Peminjaman</h4>
                        <div id="borrowSummary">
                            <div style="color: var(--text-gray); text-align: center;">
                                Pilih buku dan pengunjung untuk melihat ringkasan
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('borrowModal')">
                            ❌ Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitBorrowBtn">
                            ✅ Simpan Peminjaman
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Load data if needed
        if (!book) {
            this.loadAvailableBooksForBorrow();
        }
        if (!visitor) {
            this.loadVisitorsForBorrow();
        }

        // Setup form event listeners
        this.setupBorrowForm();
    }

    async loadAvailableBooksForBorrow() {
        try {
            const availableBooks = await window.dbService.query(
                'SELECT * FROM books WHERE status = "Available" ORDER BY title'
            );

            const bookSelect = document.getElementById('borrowBookSelect');
            bookSelect.innerHTML = '<option value="">Pilih Buku</option>';

            availableBooks.forEach(book => {
                const option = document.createElement('option');
                option.value = book.id;
                option.textContent = `${book.title} - ${book.author}`;
                bookSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available books:', error);
        }
    }

    async loadVisitorsForBorrow() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorSelect = document.getElementById('borrowVisitorSelect');
            visitorSelect.innerHTML = '<option value="">Pilih Pengunjung</option>';

            visitors.forEach(visitor => {
                const option = document.createElement('option');
                option.value = visitor.id;
                option.textContent = `${visitor.name} - ${visitor.institution || 'Tidak ada institusi'} (${visitor.identity_number})`;
                visitorSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading visitors:', error);
        }
    }

    // Method untuk memproses peminjaman - VERSI SEDERHANA
    async processBorrow() {
        const form = document.getElementById('borrowForm');
        const submitBtn = document.getElementById('submitBorrowBtn');

        if (!form) return;

        const bookId = document.getElementById('borrowBookId') ?
            document.getElementById('borrowBookId').value :
            document.getElementById('borrowBookSelect').value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect').value;

        const loanDate = document.getElementById('borrowDate').value;
        const returnDate = document.getElementById('borrowReturnDate').value;

        if (!bookId || !visitorId || !loanDate || !returnDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Validate dates
        if (new Date(returnDate) <= new Date(loanDate)) {
            this.showMessage('Tanggal kembali harus setelah tanggal pinjam', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Memproses...';

        try {
            // HANYA data yang diperlukan untuk buku
            const loanData = {
                book_id: parseInt(bookId),
                visitor_id: parseInt(visitorId),
                loan_date: loanDate,
                return_date: returnDate
                // TIDAK perlu archive_id dan item_type
            };

            console.log('📋 Loan data to be saved:', loanData);

            const result = await window.dbService.createLoan(loanData);

            if (result && result.changes > 0) {
                this.showMessage('Peminjaman berhasil dibuat!', 'success');
                this.closeModal('borrowModal');

                // Refresh current page based on context
                if (this.currentPage === 'books') {
                    await this.loadBooksPage();
                } else if (this.currentPage === 'visitors') {
                    await this.loadVisitorsPage();
                } else if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                }
            } else {
                this.showMessage('Gagal membuat peminjaman', 'error');
            }

        } catch (error) {
            console.error('❌ Error processing borrow:', error);
            this.showMessage('Terjadi kesalahan: ' + error.message, 'error');
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Peminjaman';
        }
    }

    // Helper methods untuk visitor
    getVisitorStatus(visitor) {
        // You can implement logic to determine visitor status
        // For now, we'll use a simple implementation
        const visitDate = new Date(visitor.visit_date);
        const today = new Date();
        const diffTime = Math.abs(today - visitDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 1) return 'active';
        if (diffDays <= 7) return 'recent';
        return 'inactive';
    }

    getVisitorStatusText(visitor) {
        const status = this.getVisitorStatus(visitor);
        switch (status) {
            case 'active': return 'Aktif';
            case 'recent': return 'Baru';
            case 'inactive': return 'Lama';
            default: return 'Tidak Aktif';
        }
    }


    // Method untuk melihat detail pengunjung - VERSI DIPERBAIKI
    async viewVisitorDetail(visitorId) {
        try {
            console.log('🔍 Loading visitor detail for ID:', visitorId);

            // Validasi visitorId
            if (!visitorId) {
                console.error('❌ Invalid visitor ID:', visitorId);
                this.showMessage('ID pengunjung tidak valid', 'error');
                return;
            }

            // Dapatkan data pengunjung - PASTIKAN INI BEKERJA
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            console.log('📋 Visitor data from DB:', visitor);

            if (!visitor) {
                this.showMessage('Pengunjung tidak ditemukan di database', 'error');
                return;
            }

            // Dapatkan riwayat peminjaman pengunjung
            const loans = await window.dbService.query(`
            SELECT 
                l.*,
                b.title as book_title,
                b.author as book_author,
                b.cover_image,
                b.category,
                CASE 
                    WHEN l.status = 'On Loan' AND l.return_date < date('now') THEN 'Overdue'
                    ELSE l.status
                END as display_status
            FROM loans l
            LEFT JOIN books b ON l.book_id = b.id
            WHERE l.visitor_id = ?
            ORDER BY 
                CASE 
                    WHEN l.status = 'On Loan' THEN 1
                    ELSE 2
                END,
                l.loan_date DESC
        `, [visitorId]);

            console.log('📊 Loans found:', loans);

            // Hitung statistik
            const activeLoans = loans.filter(loan => loan.status === 'On Loan');
            const returnedLoans = loans.filter(loan => loan.status === 'Returned');
            const overdueLoans = loans.filter(loan => loan.display_status === 'Overdue');
            const totalLoans = loans.length;

            const stats = {
                activeLoans: activeLoans.length,
                returnedLoans: returnedLoans.length,
                overdueLoans: overdueLoans.length,
                totalLoans: totalLoans
            };

            console.log('📈 Stats:', stats);

            // PASTIKAN MEMANGGIL DENGAN PARAMETER YANG BENAR
            this.showVisitorDetailModal(visitor, loans, stats);

        } catch (error) {
            console.error('❌ Error loading visitor detail:', error);
            this.showMessage('Gagal memuat detail pengunjung: ' + error.message, 'error');
        }
    }

    // Method untuk menampilkan modal detail pengunjung - VERSI DEBUG
    async showVisitorDetailModal(visitor, loans, stats) {
        try {
            console.log('🎯 showVisitorDetailModal called with:', {
                visitor,
                loans,
                stats,
                visitorType: typeof visitor,
                visitorKeys: visitor ? Object.keys(visitor) : 'no visitor'
            });

            // VALIDASI PARAMETER LEBIH KETAT
            if (!visitor || typeof visitor !== 'object' || !visitor.id) {
                console.error('❌ INVALID VISITOR PARAMETER:', visitor);

                // Coba dapatkan ulang data visitor jika hanya ID yang diberikan
                if (typeof visitor === 'number' || (typeof visitor === 'string' && !isNaN(visitor))) {
                    console.log('🔄 Retrieving visitor data for ID:', visitor);
                    const visitorId = parseInt(visitor);
                    const freshVisitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);

                    if (freshVisitor) {
                        console.log('✅ Retrieved fresh visitor data:', freshVisitor);
                        // Panggil ulang method dengan data yang benar
                        await this.showVisitorDetailModal(freshVisitor, loans || [], stats || {});
                        return;
                    }
                }

                this.showMessage('Data pengunjung tidak valid', 'error');
                return;
            }

            // Validasi stats
            const safeStats = stats || {
                activeLoans: 0,
                returnedLoans: 0,
                overdueLoans: 0,
                totalLoans: 0
            };

            // Validasi loans
            const safeLoans = loans || [];

            console.log('✅ Parameters validated, creating modal...');

            const modalHTML = `
            <div class="modal" id="visitorDetailModal">
                <div class="modal-content" style="max-width: 800px; max-height: 90vh;">
                    <div class="modal-header">
                        <h3 class="modal-title">👤 Detail Pengunjung</h3>
                        <button type="button" class="btn btn-icon" onclick="app.closeModal('visitorDetailModal')">✕</button>
                    </div>
                    
                    <div class="visitor-detail-container">
                        <!-- Informasi Utama Pengunjung -->
                        <div class="detail-section">
                            <div class="visitor-profile-header">
                                <div class="visitor-avatar" style="font-size: 3rem; text-align: center; margin-bottom: 15px;">
                                    👤
                                </div>
                                <h2 style="text-align: center; margin-bottom: 5px;">${this.escapeHtml(visitor.name || 'Nama tidak diketahui')}</h2>
                                <p style="text-align: center; color: var(--text-gray); margin-bottom: 20px;">
                                    Terdaftar sejak ${this.formatDate(visitor.visit_date)}
                                </p>
                            </div>

                            <!-- Statistik Cepat -->
                            <div class="stats-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 25px;">
                                <div class="stat-card" style="background: #e8f5e8; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                                    <div style="font-size: 1.2rem; color: var(--success);">📚</div>
                                    <div style="font-size: 1.5rem; font-weight: bold;">${safeStats.totalLoans}</div>
                                    <div style="font-size: 0.8rem; color: var(--text-gray);">Total Pinjaman</div>
                                </div>
                                <div class="stat-card" style="background: #fff3cd; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                                    <div style="font-size: 1.2rem; color: var(--warning);">📖</div>
                                    <div style="font-size: 1.5rem; font-weight: bold;">${safeStats.activeLoans}</div>
                                    <div style="font-size: 0.8rem; color: var(--text-gray);">Sedang Dipinjam</div>
                                </div>
                                <div class="stat-card" style="background: ${safeStats.overdueLoans > 0 ? '#ffe6e6' : '#e6f3ff'}; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                                    <div style="font-size: 1.2rem; color: ${safeStats.overdueLoans > 0 ? 'var(--danger)' : 'var(--info)'};">⚠️</div>
                                    <div style="font-size: 1.5rem; font-weight: bold;">${safeStats.overdueLoans}</div>
                                    <div style="font-size: 0.8rem; color: var(--text-gray);">Terlambat</div>
                                </div>
                                <div class="stat-card" style="background: #e6f3ff; padding: 15px; border-radius: var(--radius-md); text-align: center;">
                                    <div style="font-size: 1.2rem; color: var(--info);">✅</div>
                                    <div style="font-size: 1.5rem; font-weight: bold;">${safeStats.returnedLoans}</div>
                                    <div style="font-size: 0.8rem; color: var(--text-gray);">Dikembalikan</div>
                                </div>
                            </div>

                            <!-- Informasi Detail -->
                            <div class="detail-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
                                <div class="detail-group">
                                    <h4 style="margin-bottom: 15px; color: var(--primary);">📝 Informasi Pribadi</h4>
                                    <div class="detail-item">
                                        <label>Nomor Identitas:</label>
                                        <span>${visitor.identity_number || '-'}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Institusi:</label>
                                        <span>${visitor.institution || '-'}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Tujuan Kunjungan:</label>
                                        <span>${visitor.visit_purpose || '-'}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Tanggal Daftar:</label>
                                        <span>${this.formatDate(visitor.visit_date)}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Status:</label>
                                        <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                            ${this.getVisitorStatusText(visitor)}
                                        </span>
                                    </div>
                                </div>
                                
                                <div class="detail-group">
                                    <h4 style="margin-bottom: 15px; color: var(--secondary);">📊 Aktivitas</h4>
                                    <div class="detail-item">
                                        <label>Total Kunjungan:</label>
                                        <span>${safeStats.totalLoans} kali</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Peminjaman Aktif:</label>
                                        <span>${safeStats.activeLoans} buku</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Rata-rata Durasi:</label>
                                        <span>${this.calculateAverageLoanDuration(safeLoans)} hari</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Keterlambatan:</label>
                                        <span style="color: ${safeStats.overdueLoans > 0 ? 'var(--danger)' : 'var(--success)'}">
                                            ${safeStats.overdueLoans} kali
                                        </span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Kepatuhan:</label>
                                        <span style="color: ${(safeStats.returnedLoans / Math.max(safeStats.totalLoans, 1) * 100) >= 80 ? 'var(--success)' : 'var(--warning)'}">
                                            ${safeStats.totalLoans > 0 ? Math.round((safeStats.returnedLoans / safeStats.totalLoans) * 100) : 100}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <!-- Riwayat Peminjaman -->
                            <div class="loans-section">
                                <h4 style="margin-bottom: 15px; color: var(--accent);">📚 Riwayat Peminjaman</h4>
                                
                                ${safeLoans.length > 0 ? `
                                    <div class="table-container" style="max-height: 300px; overflow-y: auto;">
                                        <table class="table">
                                            <thead>
                                                <tr>
                                                    <th>Buku</th>
                                                    <th>Tanggal Pinjam</th>
                                                    <th>Batas Kembali</th>
                                                    <th>Status</th>
                                                    <th>Durasi</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                ${safeLoans.map(loan => {
                const isOverdue = loan.display_status === 'Overdue';
                const daysOverdue = isOverdue ? this.calculateDaysOverdue(loan.return_date) : 0;
                const duration = this.calculateLoanDuration(loan);

                return `
                                                        <tr>
                                                            <td>
                                                                <div style="display: flex; align-items: center; gap: 10px;">
                                                                    ${loan.cover_image ?
                        `<img src="${loan.cover_image}" alt="${loan.book_title}" style="width: 30px; height: 40px; object-fit: cover; border-radius: 4px;">` :
                        `<div style="width: 30px; height: 40px; background: var(--input-bg); display: flex; align-items: center; justify-content: center; border-radius: 4px; font-size: 0.8rem;">📖</div>`
                    }
                                                                    <div>
                                                                        <strong>${this.escapeHtml(loan.book_title || 'Judul tidak diketahui')}</strong>
                                                                        <div style="font-size: 0.8rem; color: var(--text-gray);">
                                                                            ${loan.book_author || 'Penulis tidak diketahui'}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>${this.formatDate(loan.loan_date)}</td>
                                                            <td style="color: ${isOverdue ? 'var(--danger)' : 'inherit'}; font-weight: ${isOverdue ? '600' : 'normal'}">
                                                                ${this.formatDate(loan.return_date)}
                                                                ${isOverdue ? ' ⚠️' : ''}
                                                            </td>
                                                            <td>
                                                                <span class="status-badge ${loan.status === 'On Loan' ? (isOverdue ? 'overdue' : 'on-loan') : 'returned'}">
                                                                    ${loan.status === 'On Loan' ? (isOverdue ? 'TERLAMBAT' : 'DIPINJAM') : 'DIKEMBALIKAN'}
                                                                </span>
                                                            </td>
                                                            <td>${duration} hari</td>
                                                        </tr>
                                                    `;
            }).join('')}
                                            </tbody>
                                        </table>
                                    </div>
                                ` : `
                                    <div class="empty-state" style="text-align: center; padding: 30px;">
                                        <div style="font-size: 3rem; margin-bottom: 10px;">📚</div>
                                        <h4 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada riwayat peminjaman</h4>
                                        <p style="color: var(--text-gray);">Pengunjung ini belum pernah meminjam buku</p>
                                    </div>
                                `}
                            </div>
                        </div>
                    </div>

                    <div class="form-actions" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border);">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('visitorDetailModal')">
                            Tutup
                        </button>
                        <button type="button" class="btn btn-success" onclick="app.borrowForVisitor(${visitor.id})">
                            📋 Pinjam Buku
                        </button>
                        <button type="button" class="btn btn-info" onclick="app.viewVisitorLoans(${visitor.id})">
                            📚 Lihat Peminjaman
                        </button>
                        ${window.authService && window.authService.isAdmin ? `
                            <button type="button" class="btn btn-warning" onclick="app.showEditVisitorModal(${visitor.id})">
                                ✏️ Edit Data
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

            // Pastikan modal container ada
            let modalContainer = document.getElementById('modalContainer');
            if (!modalContainer) {
                modalContainer = document.createElement('div');
                modalContainer.id = 'modalContainer';
                document.body.appendChild(modalContainer);
            }

            modalContainer.innerHTML = modalHTML;
            console.log('✅ Visitor detail modal displayed successfully');

        } catch (error) {
            console.error('❌ Error showing visitor detail modal:', error);
            this.showMessage('Gagal menampilkan detail pengunjung: ' + error.message, 'error');
        }
    }

    // Helper method untuk menghitung durasi peminjaman
    calculateLoanDuration(loan) {
        if (!loan || !loan.loan_date) return 0;

        try {
            const startDate = new Date(loan.loan_date);
            const endDate = loan.returned_date ? new Date(loan.returned_date) :
                (loan.status === 'On Loan' ? new Date() : new Date(loan.return_date));

            const diffTime = Math.abs(endDate - startDate);
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        } catch (error) {
            console.error('Error calculating loan duration:', error);
            return 0;
        }
    }

    // Helper method untuk menghitung rata-rata durasi peminjaman
    calculateAverageLoanDuration(loans) {
        if (!loans || loans.length === 0) return 0;

        try {
            const totalDuration = loans.reduce((sum, loan) => {
                return sum + this.calculateLoanDuration(loan);
            }, 0);

            return Math.round(totalDuration / loans.length);
        } catch (error) {
            console.error('Error calculating average loan duration:', error);
            return 0;
        }
    }

    async loadLoansPage() {
        try {
            const loans = await window.dbService.getAllLoans();
            const loanStats = await window.dbService.getLoanStats();
            const overdueLoans = await window.dbService.getOverdueLoans();

            const loansHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Peminjaman</h3>
                    <button class="btn btn-primary" onclick="app.showBorrowModal()">
                        <span style="margin-right: 8px;">+</span> Peminjaman Baru
                    </button>
                </div>
                
                <!-- Loan Statistics -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${loanStats.totalLoans}</span>
                        <span class="stat-label">Total Peminjaman</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${loanStats.activeLoans}</span>
                        <span class="stat-label">Sedang Dipinjam</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number" style="color: ${loanStats.overdueLoans > 0 ? 'var(--danger)' : 'var(--text)'}">
                            ${loanStats.overdueLoans}
                        </span>
                        <span class="stat-label">Terlambat</span>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="books-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="loanSearch" placeholder="Cari buku, pengunjung, atau status..." 
                            style="flex: 1;" onkeyup="app.searchLoans()">
                        <button class="btn btn-primary" onclick="app.searchLoans()">🔍</button>
                    </div>
                    
                    <select id="loanStatusFilter" onchange="app.filterLoansByStatus()">
                        <option value="all">Semua Status</option>
                        <option value="On Loan">Sedang Dipinjam</option>
                        <option value="Returned">Sudah Dikembalikan</option>
                        <option value="overdue">Terlambat</option>
                    </select>
                </div>

                <!-- Overdue Warning -->
                ${overdueLoans.length > 0 ? `
                    <div class="alert alert-warning" style="background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 12px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <strong>⚠️ Peringatan:</strong> Ada ${overdueLoans.length} buku yang belum dikembalikan melewati batas waktu.
                    </div>
                ` : ''}
                
                <!-- Tabel Peminjaman -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Buku</th>
                                <th>Peminjam</th>
                                <th>Tanggal Pinjam</th>
                                <th>Batas Kembali</th>
                                <th>Status</th>
                                <th>Hari Terlambat</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${loans.map(loan => {
                const isOverdue = this.isLoanOverdue(loan);
                const daysOverdue = isOverdue ? this.calculateDaysOverdue(loan.return_date) : 0;
                const statusClass = loan.status === 'On Loan' ?
                    (isOverdue ? 'overdue' : 'on-loan') : 'returned';

                return `
                                <tr>
                                    <td>${loan.id}</td>
                                    <td>
                                        <strong>${loan.book_title}</strong>
                                        <br>
                                        <small style="color: var(--text-gray);">${loan.author || ''}</small>
                                    </td>
                                    <td>
                                        <strong>${loan.visitor_name}</strong>
                                        <br>
                                        <small style="color: var(--text-gray);">${loan.institution || ''}</small>
                                    </td>
                                    <td>${this.formatDate(loan.loan_date)}</td>
                                    <td style="color: ${isOverdue ? 'var(--danger)' : 'inherit'}; font-weight: ${isOverdue ? '600' : 'normal'}">
                                        ${this.formatDate(loan.return_date)}
                                        ${isOverdue ? ' ⚠️' : ''}
                                    </td>
                                    <td>
                                        <span class="status-badge ${statusClass}">
                                            ${loan.status === 'On Loan' ?
                        (isOverdue ? 'Terlambat' : 'Dipinjam') :
                        'Dikembalikan'}
                                        </span>
                                    </td>
                                    <td style="color: ${daysOverdue > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600">
                                        ${daysOverdue > 0 ? `${daysOverdue} hari` : '-'}
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-primary" onclick="app.viewLoanDetail(${loan.id})" title="Detail">
                                                👁️
                                            </button>
                                            ${loan.status === 'On Loan' ? `
                                                <button class="btn btn-sm btn-success" onclick="app.returnBook(${loan.id})" title="Kembalikan">
                                                    🔄
                                                </button>
                                                <button class="btn btn-sm btn-warning" onclick="app.extendLoan(${loan.id})" title="Perpanjang">
                                                    📅
                                                </button>
                                            ` : ''}
                                            ${window.authService.isAdmin() ? `
                                                <button class="btn btn-sm btn-danger" onclick="app.deleteLoan(${loan.id})" title="Hapus">
                                                    🗑️
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                                `;
            }).join('')}
                        </tbody>
                    </table>
                </div>
                
                ${loans.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">📚</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada peminjaman</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Mulai proses peminjaman buku pertama</p>
                            <button class="btn btn-primary" onclick="app.showBorrowModal()">Tambah Peminjaman Pertama</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            document.getElementById('loansPage').innerHTML = loansHTML;

        } catch (error) {
            console.error('Error loading loans page:', error);
            this.showMessage('Gagal memuat data peminjaman', 'error');
        }
    }

    async loadVisitorsPage() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            const visitorStats = await window.dbService.getVisitorStats();

            // Preload active loan counts for all visitors to avoid using await inside template literals
            const visitorsWithCounts = await Promise.all(visitors.map(async (v) => {
                const activeCount = await this.getVisitorActiveLoansCount(v.id);
                return { ...v, activeLoansCount: activeCount };
            }));

            const visitorsHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Pengunjung</h3>
                    <button class="btn btn-primary" onclick="app.showAddVisitorModal()">
                        <span style="margin-right: 8px;">+</span> Daftarkan Pengunjung
                    </button>
                </div>
                
                <!-- Visitor Statistics -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.totalVisitors}</span>
                        <span class="stat-label">Total Pengunjung</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.todayVisitors}</span>
                        <span class="stat-label">Hari Ini</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${visitorStats.uniqueInstitutions}</span>
                        <span class="stat-label">Institusi</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${await this.getActiveBorrowersCount()}</span>
                        <span class="stat-label">Sedang Meminjam</span>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="books-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="visitorSearch" placeholder="Cari nama, nomor identitas, atau institusi..." 
                            style="flex: 1;" onkeyup="app.searchVisitors()">
                        <button class="btn btn-primary" onclick="app.searchVisitors()">🔍</button>
                    </div>
                    
                    <select id="institutionFilter" onchange="app.filterVisitorsByInstitution()">
                        <option value="all">Semua Institusi</option>
                        <option value="Umum">Umum</option>
                        <option value="Sekolah">Sekolah</option>
                        <option value="Universitas">Universitas</option>
                        <option value="Perusahaan">Perusahaan</option>
                        <option value="Pemerintah">Pemerintah</option>
                        <option value="custom">Lainnya</option>
                    </select>
                </div>
                
                <!-- Tabel Pengunjung -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nama</th>
                                <th>Nomor Identitas</th>
                                <th>Institusi</th>
                                <th>Tujuan Kunjungan</th>
                                <th>Tanggal Daftar</th>
                                <th>Status</th>
                                <th>Peminjaman Aktif</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${visitorsWithCounts.map(visitor => `
                                <tr>
                                    <td>${visitor.id}</td>
                                    <td>
                                        <strong>${visitor.name}</strong>
                                        ${this.isNewVisitor(visitor) ? '<span class="new-badge">BARU</span>' : ''}
                                    </td>
                                    <td>${visitor.identity_number || '-'}</td>
                                    <td>${visitor.institution || '-'}</td>
                                    <td>${visitor.visit_purpose || '-'}</td>
                                    <td>${this.formatDate(visitor.visit_date)}</td>
                                    <td>
                                        <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                            ${this.getVisitorStatusText(visitor)}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="loan-count">${visitor.activeLoansCount}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons" style="display: flex; gap: 5px; flex-wrap: wrap;">
                                            <button class="btn btn-sm btn-success" onclick="app.borrowForVisitor(${visitor.id})" title="Pinjam Buku">
                                                📋
                                            </button>
                                            <button class="btn btn-sm btn-info" onclick="app.viewVisitorLoans(${visitor.id})" title="Lihat Peminjaman">
                                                📚
                                            </button>
                                            ${window.authService.isAdmin() ? `
                                                <button class="btn btn-sm btn-warning" onclick="app.showEditVisitorModal(${visitor.id})" title="Edit">
                                                    ✏️
                                                </button>
                                                <button class="btn btn-sm btn-danger" onclick="app.deleteVisitor(${visitor.id})" title="Hapus">
                                                    🗑️
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                ${visitorsWithCounts.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">👥</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada pengunjung terdaftar</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Daftarkan pengunjung pertama untuk memulai</p>
                            <button class="btn btn-primary" onclick="app.showAddVisitorModal()">Daftarkan Pengunjung Pertama</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            document.getElementById('visitorsPage').innerHTML = visitorsHTML;

        } catch (error) {
            console.error('Error loading visitors page:', error);
            this.showMessage('Gagal memuat data pengunjung', 'error');
        }
    }

    // Method untuk menampilkan modal peminjaman (versi enhanced)
    showBorrowModal(book = null, visitor = null) {
        const modalHTML = `
        <div class="modal" id="borrowModal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">📋 Form Peminjaman Buku</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('borrowModal')">✕</button>
                </div>
                
                <form id="borrowForm">
                    <div class="form-section">
                        <h4>📖 Informasi Buku</h4>
                        ${book ? `
                            <div class="form-group">
                                <label>Buku yang Dipinjam</label>
                                <div class="selected-book" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">📚</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${book.title}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${book.author} • ${book.year || 'Tahun tidak diketahui'} • ${book.pages || '0'} halaman
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge available">Tersedia</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowBookId" name="book_id" value="${book.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-group">
                                <label for="borrowBookSelect">Pilih Buku <span class="required">*</span></label>
                                <select id="borrowBookSelect" name="book_id" required onchange="app.onBookSelectChange(this)">
                                    <option value="">Pilih Buku yang Akan Dipinjam</option>
                                </select>
                                <div class="book-info-preview" id="bookInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                    <!-- Book info will be displayed here -->
                                </div>
                            </div>
                        `}
                    </div>

                    <div class="form-section">
                        <h4>👤 Informasi Peminjam</h4>
                        ${visitor ? `
                            <div class="form-group">
                                <label>Data Peminjam</label>
                                <div class="selected-visitor" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">👤</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${visitor.name}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${visitor.identity_number} • ${visitor.institution || 'Tidak ada institusi'}
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge active">Pengunjung Terdaftar</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowVisitorId" name="visitor_id" value="${visitor.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="borrowVisitorSelect">Pilih Pengunjung <span class="required">*</span></label>
                                    <select id="borrowVisitorSelect" name="visitor_id" required onchange="app.onVisitorSelectChange(this)">
                                        <option value="">Pilih Pengunjung</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label style="color: transparent;">.</label>
                                    <button type="button" class="btn btn-outline" onclick="app.showAddVisitorModal()" style="width: 100%;">
                                        + Daftarkan Pengunjung Baru
                                    </button>
                                </div>
                            </div>
                            <div class="visitor-info-preview" id="visitorInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                <!-- Visitor info will be displayed here -->
                            </div>
                        `}
                    </div>

                    <div class="form-section">
                        <h4>📅 Periode Peminjaman</h4>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="borrowDate">Tanggal Pinjam <span class="required">*</span></label>
                                <input type="date" id="borrowDate" name="loan_date" required 
                                    value="${new Date().toISOString().split('T')[0]}"
                                    onchange="app.calculateReturnDate()">
                            </div>
                            <div class="form-group">
                                <label for="borrowDuration">Durasi Pinjam (hari) <span class="required">*</span></label>
                                <select id="borrowDuration" name="duration" required onchange="app.calculateReturnDate()">
                                    <option value="3">3 Hari</option>
                                    <option value="7" selected>7 Hari</option>
                                    <option value="14">14 Hari</option>
                                    <option value="30">30 Hari</option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group" id="customDurationGroup" style="display: none;">
                            <label for="customDuration">Jumlah Hari</label>
                            <input type="number" id="customDuration" name="custom_duration" min="1" max="60" 
                                value="7" onchange="app.calculateCustomReturnDate()">
                        </div>

                        <div class="form-group">
                            <label for="borrowReturnDate">Tanggal Kembali <span class="required">*</span></label>
                            <input type="date" id="borrowReturnDate" name="return_date" required
                                value="${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}"
                                readonly style="background: var(--input-bg);">
                            <small class="text-muted">Tanggal kembali dihitung otomatis berdasarkan durasi</small>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>📝 Informasi Tambahan</h4>
                        <div class="form-group">
                            <label for="borrowNotes">Catatan Peminjaman (Opsional)</label>
                            <textarea id="borrowNotes" name="notes" rows="3" placeholder="Catatan khusus mengenai peminjaman ini..."></textarea>
                        </div>
                    </div>

                    <div class="borrow-summary" style="background: var(--menu-hover); padding: 15px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px;">📊 Ringkasan Peminjaman</h4>
                        <div id="borrowSummary">
                            <div style="color: var(--text-gray); text-align: center;">
                                Pilih buku dan pengunjung untuk melihat ringkasan
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('borrowModal')">
                            ❌ Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitBorrowBtn">
                            ✅ Simpan Peminjaman
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Load data if needed
        if (!book) {
            this.loadAvailableBooksForBorrow();
        }
        if (!visitor) {
            this.loadVisitorsForBorrow();
        }

        // Setup form event listeners
        this.setupBorrowForm();
    }

    // Setup form peminjaman
    // Setup form peminjaman
    setupBorrowForm() {
        const form = document.getElementById('borrowForm');
        const durationSelect = document.getElementById('borrowDuration');
        const customDurationGroup = document.getElementById('customDurationGroup');

        if (durationSelect && customDurationGroup) {
            durationSelect.addEventListener('change', function () {
                if (this.value === 'custom') {
                    customDurationGroup.style.display = 'block';
                    app.calculateCustomReturnDate();
                } else {
                    customDurationGroup.style.display = 'none';
                    app.calculateReturnDate();
                }
            });
        }

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processBorrow();
        });
    }

    // Method ketika buku dipilih
    onBookSelectChange(selectElement) {
        const bookId = selectElement.value;
        const preview = document.getElementById('bookInfoPreview');

        if (bookId) {
            // Show loading
            preview.innerHTML = '<div style="text-align: center; color: var(--text-gray);">Memuat informasi buku...</div>';
            preview.style.display = 'block';

            // Load book info
            this.loadBookInfo(bookId);
        } else {
            preview.style.display = 'none';
        }
        this.updateBorrowSummary();
    }

    // Method ketika pengunjung dipilih
    onVisitorSelectChange(selectElement) {
        const visitorId = selectElement.value;
        const preview = document.getElementById('visitorInfoPreview');

        if (visitorId) {
            // Show loading
            preview.innerHTML = '<div style="text-align: center; color: var(--text-gray);">Memuat informasi pengunjung...</div>';
            preview.style.display = 'block';

            // Load visitor info
            this.loadVisitorInfo(visitorId);
        } else {
            preview.style.display = 'none';
        }
        this.updateBorrowSummary();
    }

    // Load book info for preview
    async loadBookInfo(bookId) {
        try {
            const book = await window.dbService.getBookById(bookId);
            const preview = document.getElementById('bookInfoPreview');

            if (book) {
                preview.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 1.5rem;">📚</div>
                    <div style="flex: 1;">
                        <strong>${book.title}</strong>
                        <div style="color: var(--text-gray); font-size: 0.9rem; margin-top: 4px;">
                            ${book.author} • ${book.year || 'Tahun tidak diketahui'} • ${book.pages || '0'} halaman
                        </div>
                        <div style="margin-top: 6px;">
                            <span class="status-badge ${book.status === 'Available' ? 'available' : 'unavailable'}">
                                ${book.status === 'Available' ? 'Tersedia' : 'Tidak Tersedia'}
                            </span>
                            ${book.category ? `<span class="category-tag">${book.category}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
            }
        } catch (error) {
            console.error('Error loading book info:', error);
        }
    }

    // Load visitor info for preview
    async loadVisitorInfo(visitorId) {
        try {
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            const activeLoans = await this.getVisitorActiveLoansCount(visitorId);
            const preview = document.getElementById('visitorInfoPreview');

            if (visitor) {
                preview.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 1.5rem;">👤</div>
                    <div style="flex: 1;">
                        <strong>${visitor.name}</strong>
                        <div style="color: var(--text-gray); font-size: 0.9rem; margin-top: 4px;">
                            ${visitor.identity_number} • ${visitor.institution || 'Tidak ada institusi'}
                        </div>
                        <div style="margin-top: 6px;">
                            <span class="status-badge ${this.getVisitorStatus(visitor)}">
                                ${this.getVisitorStatusText(visitor)}
                            </span>
                            <span class="loan-count-badge">
                                ${activeLoans} pinjaman aktif
                            </span>
                        </div>
                    </div>
                </div>
            `;
            }
        } catch (error) {
            console.error('Error loading visitor info:', error);
        }
    }

    // Calculate return date based on duration
    // Calculate return date based on duration
    calculateReturnDate() {
        const loanDate = document.getElementById('borrowDate').value;
        const durationSelect = document.getElementById('borrowDuration');
        const returnDateInput = document.getElementById('borrowReturnDate');

        if (!loanDate || durationSelect.value === 'custom') return;

        const duration = parseInt(durationSelect.value);
        const loanDateObj = new Date(loanDate);
        const returnDateObj = new Date(loanDateObj);
        returnDateObj.setDate(loanDateObj.getDate() + duration);

        returnDateInput.value = returnDateObj.toISOString().split('T')[0];
        this.updateBorrowSummary();
    }

    // Calculate custom return date
    calculateCustomReturnDate() {
        const loanDate = document.getElementById('borrowDate').value;
        const customDuration = document.getElementById('customDuration').value;
        const returnDateInput = document.getElementById('borrowReturnDate');

        if (!loanDate || !customDuration) return;

        const duration = parseInt(customDuration);
        const loanDateObj = new Date(loanDate);
        const returnDateObj = new Date(loanDateObj);
        returnDateObj.setDate(loanDateObj.getDate() + duration);

        returnDateInput.value = returnDateObj.toISOString().split('T')[0];
        this.updateBorrowSummary();
    }


    // Update borrow summary
    updateBorrowSummary() {
        const summary = document.getElementById('borrowSummary');
        const bookId = document.getElementById('borrowBookId') ?
            document.getElementById('borrowBookId').value :
            document.getElementById('borrowBookSelect')?.value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect')?.value;

        const loanDate = document.getElementById('borrowDate')?.value;
        const returnDate = document.getElementById('borrowReturnDate')?.value;

        if (bookId && visitorId && loanDate && returnDate) {
            const loanDateObj = new Date(loanDate);
            const returnDateObj = new Date(returnDate);
            const diffTime = Math.abs(returnDateObj - loanDateObj);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            summary.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                    <strong>Durasi:</strong> ${diffDays} hari
                </div>
                <div>
                    <strong>Status:</strong> <span class="status-badge on-loan">Akan Dipinjam</span>
                </div>
                <div>
                    <strong>Mulai:</strong> ${this.formatDate(loanDate)}
                </div>
                <div>
                    <strong>Selesai:</strong> ${this.formatDate(returnDate)}
                </div>
            </div>
        `;
        } else {
            summary.innerHTML = '<div style="color: var(--text-gray); text-align: center;">Pilih buku dan pengunjung untuk melihat ringkasan</div>';
        }
    }

    // Method untuk menampilkan modal tambah pengunjung (versi enhanced)
    showAddVisitorModal() {
        const modalHTML = `
        <div class="modal" id="addVisitorModal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">👤 Form Pendaftaran Pengunjung Baru</h3>
                    <button type="button" class="btn btn-icon" onclick="app.closeModal('addVisitorModal')">✕</button>
                </div>
                
                <form id="addVisitorForm">
                    <div class="form-section">
                        <h4>📝 Data Pribadi</h4>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="visitorName">Nama Lengkap <span class="required">*</span></label>
                                <input type="text" id="visitorName" name="name" required 
                                    placeholder="Masukkan nama lengkap pengunjung"
                                    oninput="app.validateVisitorName(this)">
                                <div class="error-message" id="nameError"></div>
                            </div>
                            <div class="form-group">
                                <label for="visitorIdentity">Nomor Identitas <span class="required">*</span></label>
                                <input type="text" id="visitorIdentity" name="identity_number" required 
                                    placeholder="NIK/KTP/SIM/Nomor Identitas"
                                    oninput="app.validateIdentityNumber(this)">
                                <div class="error-message" id="identityError"></div>
                                <small class="text-muted">Nomor identitas harus unik untuk setiap pengunjung</small>
                            </div>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>🏢 Informasi Institusi</h4>
                        <div class="form-group">
                            <label for="visitorInstitution">Jenis Institusi</label>
                            <select id="visitorInstitution" name="institution" onchange="app.onInstitutionChange(this)">
                                <option value="">Pilih Jenis Institusi</option>
                                <option value="Umum">Umum</option>
                                <option value="Sekolah">Sekolah</option>
                                <option value="Universitas">Universitas</option>
                                <option value="Perusahaan">Perusahaan</option>
                                <option value="Pemerintah">Pemerintah</option>
                                <option value="custom">Lainnya</option>
                            </select>
                        </div>
                        
                        <div class="form-group" id="customInstitutionGroup" style="display: none;">
                            <label for="customInstitution">Nama Institusi <span class="required">*</span></label>
                            <input type="text" id="customInstitution" name="custom_institution" 
                                placeholder="Masukkan nama institusi">
                            <div class="error-message" id="institutionError"></div>
                        </div>

                        <div class="form-group" id="institutionNameGroup" style="display: none;">
                            <label for="institutionName">Nama Institusi</label>
                            <input type="text" id="institutionName" name="institution_name" 
                                placeholder="Contoh: SMP Negeri 1 Jakarta, PT. Contoh, dll.">
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>🎯 Tujuan Kunjungan</h4>
                        <div class="form-group">
                            <label for="visitorPurpose">Tujuan Utama</label>
                            <select id="visitorPurpose" name="visit_purpose" onchange="app.onPurposeChange(this)">
                                <option value="">Pilih Tujuan Kunjungan</option>
                                <option value="Membaca">Membaca</option>
                                <option value="Meminjam Buku">Meminjam Buku</option>
                                <option value="Riset/Studi">Riset/Studi</option>
                                <option value="Konsultasi">Konsultasi</option>
                                <option value="Tour/Pengenalan">Tour/Pengenalan</option>
                                <option value="Lainnya">Lainnya</option>
                            </select>
                        </div>

                        <div class="form-group" id="customPurposeGroup" style="display: none;">
                            <label for="customPurpose">Tujuan Lainnya</label>
                            <input type="text" id="customPurpose" name="custom_purpose" 
                                placeholder="Jelaskan tujuan kunjungan">
                        </div>

                        <div class="form-group">
                            <label for="visitorNotes">Catatan Tambahan (Opsional)</label>
                            <textarea id="visitorNotes" name="notes" rows="3" placeholder="Catatan khusus mengenai pengunjung..."></textarea>
                        </div>
                    </div>

                    <div class="form-section">
                        <h4>📅 Informasi Kunjungan</h4>
                        <div class="form-group">
                            <label for="visitorDate">Tanggal Kunjungan <span class="required">*</span></label>
                            <input type="date" id="visitorDate" name="visit_date" required 
                                value="${new Date().toISOString().split('T')[0]}">
                        </div>
                    </div>

                    <div class="visitor-summary" style="background: var(--menu-hover); padding: 15px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px;">📊 Ringkasan Pendaftaran</h4>
                        <div id="visitorSummary">
                            <div style="color: var(--text-gray); text-align: center;">
                                Isi form untuk melihat ringkasan
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('addVisitorModal')">
                            ❌ Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitVisitorBtn">
                            ✅ Daftarkan Pengunjung
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Setup form event listeners
        this.setupVisitorForm();
        this.setupVisitorFormValidation();
    }

    // Setup form validation untuk pengunjung
    setupVisitorFormValidation() {
        const form = document.getElementById('addVisitorForm');

        // Real-time validation
        const nameInput = document.getElementById('visitorName');
        const identityInput = document.getElementById('visitorIdentity');

        if (nameInput) {
            nameInput.addEventListener('blur', () => this.validateVisitorName(nameInput));
        }

        if (identityInput) {
            identityInput.addEventListener('blur', () => this.validateIdentityNumber(identityInput));
        }

        // Update summary on input
        form.addEventListener('input', () => this.updateVisitorSummary());
    }

    // Validasi nama pengunjung
    validateVisitorName(input) {
        const errorElement = document.getElementById('nameError');
        const value = input.value.trim();

        if (!value) {
            errorElement.textContent = 'Nama harus diisi';
            input.classList.add('error');
            return false;
        }

        if (value.length < 3) {
            errorElement.textContent = 'Nama terlalu pendek (minimal 3 karakter)';
            input.classList.add('error');
            return false;
        }

        errorElement.textContent = '';
        input.classList.remove('error');
        this.updateVisitorSummary();
        return true;
    }

    //Validasi nomor identitas
    validateIdentityNumber(input) {
        const errorElement = document.getElementById('identityError');
        const value = input.value.trim();

        if (!value) {
            errorElement.textContent = 'Nomor identitas harus diisi';
            input.classList.add('error');
            return false;
        }

        if (value.length < 5) {
            errorElement.textContent = 'Nomor identitas terlalu pendek';
            input.classList.add('error');
            return false;
        }

        errorElement.textContent = '';
        input.classList.remove('error');
        this.updateVisitorSummary();
        return true;
    }

    // Method ketika institusi berubah
    onInstitutionChange(selectElement) {
        const customGroup = document.getElementById('customInstitutionGroup');
        const nameGroup = document.getElementById('institutionNameGroup');

        if (selectElement.value === 'custom') {
            customGroup.style.display = 'block';
            nameGroup.style.display = 'none';
        } else if (selectElement.value) {
            customGroup.style.display = 'none';
            nameGroup.style.display = 'block';
        } else {
            customGroup.style.display = 'none';
            nameGroup.style.display = 'none';
        }
        this.updateVisitorSummary();
    }

    // Method ketika tujuan berubah
    onPurposeChange(selectElement) {
        const customGroup = document.getElementById('customPurposeGroup');

        if (selectElement.value === 'Lainnya') {
            customGroup.style.display = 'block';
        } else {
            customGroup.style.display = 'none';
        }
        this.updateVisitorSummary();
    }

    // Update visitor summary
    updateVisitorSummary() {
        const summary = document.getElementById('visitorSummary');
        const name = document.getElementById('visitorName')?.value;
        const identity = document.getElementById('visitorIdentity')?.value;
        const institution = document.getElementById('visitorInstitution')?.value;
        const customInstitution = document.getElementById('customInstitution')?.value;
        const institutionName = document.getElementById('institutionName')?.value;
        const purpose = document.getElementById('visitorPurpose')?.value;
        const customPurpose = document.getElementById('customPurpose')?.value;
        const visitDate = document.getElementById('visitorDate')?.value;

        if (name && identity) {
            const finalInstitution = institution === 'custom' ? customInstitution :
                institution && institutionName ? `${institution} - ${institutionName}` :
                    institution || 'Tidak ada';

            const finalPurpose = purpose === 'Lainnya' ? customPurpose : purpose || 'Tidak disebutkan';

            summary.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.9rem;">
                <div><strong>Nama:</strong> ${name}</div>
                <div><strong>ID:</strong> ${identity}</div>
                <div><strong>Institusi:</strong> ${finalInstitution}</div>
                <div><strong>Tujuan:</strong> ${finalPurpose}</div>
                <div><strong>Tanggal:</strong> ${visitDate ? this.formatDate(visitDate) : '-'}</div>
                <div><strong>Status:</strong> <span class="status-badge active">Aktif</span></div>
            </div>
        `;
        } else {
            summary.innerHTML = '<div style="color: var(--text-gray); text-align: center;">Isi form untuk melihat ringkasan</div>';
        }
    }

    // Helper method untuk mendapatkan status pengunjung
    getVisitorStatus(visitor) {
        if (!visitor || !visitor.visit_date) return 'inactive';

        try {
            const visitDate = new Date(visitor.visit_date);
            const today = new Date();
            const diffTime = Math.abs(today - visitDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays <= 1) return 'active';
            if (diffDays <= 7) return 'recent';
            return 'inactive';
        } catch (error) {
            console.error('Error calculating visitor status:', error);
            return 'inactive';
        }
    }

    // Helper method untuk mendapatkan teks status pengunjung
    getVisitorStatusText(visitor) {
        const status = this.getVisitorStatus(visitor);
        switch (status) {
            case 'active': return 'Aktif';
            case 'recent': return 'Baru';
            case 'inactive': return 'Lama';
            default: return 'Tidak Aktif';
        }
    }

    // Method untuk melihat detail pengunjung
    async viewVisitorDetail(visitorId) {
        try {
            const visitor = await window.dbService.get('SELECT * FROM visitors WHERE id = ?', [visitorId]);
            if (!visitor) {
                this.showMessage('Pengunjung tidak ditemukan', 'error');
                return;
            }

            // Get visitor's loan history
            const loans = await window.dbService.query(`
            SELECT l.*, b.title as book_title, b.author
            FROM loans l
            LEFT JOIN books b ON l.book_id = b.id
            WHERE l.visitor_id = ?
            ORDER BY l.loan_date DESC
        `, [visitorId]);

            const modalHTML = `
            <div class="modal" id="visitorDetailModal">
                <div class="modal-content" style="max-width: 700px;">
                    <div class="modal-header">
                        <h3 class="modal-title">Detail Pengunjung</h3>
                        <button type="button" class="btn btn-icon" onclick="app.closeModal('visitorDetailModal')">✕</button>
                    </div>
                    
                    <div class="visitor-detail">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Nama Lengkap</label>
                                <div class="detail-value">${visitor.name}</div>
                            </div>
                            <div class="form-group">
                                <label>Nomor Identitas</label>
                                <div class="detail-value">${visitor.identity_number || '-'}</div>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>Institusi</label>
                                <div class="detail-value">${visitor.institution || '-'}</div>
                            </div>
                            <div class="form-group">
                                <label>Tujuan Kunjungan</label>
                                <div class="detail-value">${visitor.visit_purpose || '-'}</div>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Tanggal Kunjungan</label>
                            <div class="detail-value">${this.formatDate(visitor.visit_date)}</div>
                        </div>
                        
                        <div class="loan-history">
                            <h4>Riwayat Peminjaman (${loans.length})</h4>
                            ${loans.length > 0 ? `
                                <div class="table-container" style="max-height: 300px; overflow-y: auto;">
                                    <table class="table">
                                        <thead>
                                            <tr>
                                                <th>Buku</th>
                                                <th>Tanggal Pinjam</th>
                                                <th>Tanggal Kembali</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${loans.map(loan => `
                                                <tr>
                                                    <td>${loan.book_title} - ${loan.author}</td>
                                                    <td>${this.formatDate(loan.loan_date)}</td>
                                                    <td>${this.formatDate(loan.return_date)}</td>
                                                    <td>
                                                        <span class="status-badge ${loan.status === 'On Loan' ? 'on-loan' : 'returned'}">
                                                            ${loan.status === 'On Loan' ? 'Dipinjam' : 'Dikembalikan'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            ` : `
                                <p style="text-align: center; color: var(--text-gray); padding: 20px;">
                                    Belum ada riwayat peminjaman
                                </p>
                            `}
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('visitorDetailModal')">
                            Tutup
                        </button>
                        <button type="button" class="btn btn-success" onclick="app.borrowForVisitor(${visitor.id})">
                            Pinjam Buku untuk Pengunjung Ini
                        </button>
                    </div>
                </div>
            </div>
        `;

            document.getElementById('modalContainer').innerHTML = modalHTML;

        } catch (error) {
            console.error('Error loading visitor detail:', error);
            this.showMessage('Gagal memuat detail pengunjung', 'error');
        }
    }

    showAddLoanModal() {
        this.showMessage('Fitur tambah peminjaman akan segera diimplementasikan', 'info');
    }

    // Method untuk menampilkan modal detail peminjaman
    async showLoanDetailModal(loanId) {
        try {
            console.log('🔍 Loading loan detail:', loanId);

            // Dapatkan data peminjaman lengkap
            const loan = await window.dbService.query(`
            SELECT 
                l.*,
                b.title as book_title,
                b.author as book_author,
                b.publisher as book_publisher,
                b.year as book_year,
                b.pages as book_pages,
                b.category as book_category,
                b.isbn as book_isbn,
                b.cover_image,
                b.synopsis as book_synopsis,
                v.name as visitor_name,
                v.identity_number,
                v.institution,
                v.visit_purpose,
                v.visit_date as visitor_join_date
            FROM loans l
            LEFT JOIN books b ON l.book_id = b.id
            LEFT JOIN visitors v ON l.visitor_id = v.id
            WHERE l.id = ?
        `, [loanId]);

            if (!loan || loan.length === 0) {
                this.showMessage('Data peminjaman tidak ditemukan', 'error');
                return;
            }

            const loanData = loan[0];
            const isOverdue = this.isLoanOverdue(loanData);
            const daysOverdue = isOverdue ? this.calculateDaysOverdue(loanData.return_date) : 0;

            const modalHTML = `
            <div class="modal" id="loanDetailModal">
                <div class="modal-content" style="max-width: 700px;">
                    <div class="modal-header">
                        <h3 class="modal-title">📋 Detail Peminjaman</h3>
                        <button type="button" class="btn btn-icon" onclick="app.closeModal('loanDetailModal')">✕</button>
                    </div>
                    
                    <div class="loan-detail-container">
                        <!-- Informasi Buku -->
                        <div class="detail-section">
                            <h4>📖 Informasi Buku</h4>
                            <div class="detail-card">
                                <div style="display: flex; gap: 15px; align-items: flex-start;">
                                    ${loanData.cover_image ? `
                                        <img src="${loanData.cover_image}" alt="${loanData.book_title}" 
                                            style="width: 80px; height: 100px; object-fit: cover; border-radius: 8px;">
                                    ` : `
                                        <div style="width: 80px; height: 100px; background: var(--input-bg); 
                                            display: flex; align-items: center; justify-content: center; 
                                            border-radius: 8px; font-size: 1.5rem;">📚</div>
                                    `}
                                    <div style="flex: 1;">
                                        <h4 style="margin: 0 0 8px 0;">${this.escapeHtml(loanData.book_title)}</h4>
                                        <p style="margin: 0 0 5px 0; color: var(--text-gray);">
                                            ${loanData.book_author || 'Penulis tidak diketahui'}
                                        </p>
                                        <div style="display: flex; flex-wrap: wrap; gap: 10px; font-size: 0.85rem;">
                                            ${loanData.book_publisher ? `<span><strong>Penerbit:</strong> ${loanData.book_publisher}</span>` : ''}
                                            ${loanData.book_year ? `<span><strong>Tahun:</strong> ${loanData.book_year}</span>` : ''}
                                            ${loanData.book_pages ? `<span><strong>Halaman:</strong> ${loanData.book_pages}</span>` : ''}
                                            ${loanData.book_category ? `<span><strong>Kategori:</strong> ${loanData.book_category}</span>` : ''}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Informasi Peminjam -->
                        <div class="detail-section">
                            <h4>👤 Informasi Peminjam</h4>
                            <div class="detail-card">
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                    <div>
                                        <strong>Nama:</strong> ${this.escapeHtml(loanData.visitor_name)}
                                    </div>
                                    <div>
                                        <strong>ID:</strong> ${loanData.identity_number || '-'}
                                    </div>
                                    <div>
                                        <strong>Institusi:</strong> ${loanData.institution || '-'}
                                    </div>
                                    <div>
                                        <strong>Bergabung:</strong> ${this.formatDate(loanData.visitor_join_date)}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Informasi Peminjaman -->
                        <div class="detail-section">
                            <h4>📅 Informasi Peminjaman</h4>
                            <div class="detail-card">
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                    <div>
                                        <strong>ID Peminjaman:</strong> #${loanData.id}
                                    </div>
                                    <div>
                                        <strong>Status:</strong> 
                                        <span class="status-badge ${loanData.status === 'On Loan' ? (isOverdue ? 'overdue' : 'on-loan') : 'returned'}">
                                            ${loanData.status === 'On Loan' ? (isOverdue ? 'TERLAMBAT' : 'DIPINJAM') : 'DIKEMBALIKAN'}
                                        </span>
                                    </div>
                                    <div>
                                        <strong>Tanggal Pinjam:</strong> ${this.formatDate(loanData.loan_date)}
                                    </div>
                                    <div>
                                        <strong>Batas Kembali:</strong> 
                                        <span style="color: ${isOverdue ? 'var(--danger)' : 'inherit'}; font-weight: ${isOverdue ? '600' : 'normal'}">
                                            ${this.formatDate(loanData.return_date)}
                                        </span>
                                    </div>
                                    ${isOverdue ? `
                                        <div>
                                            <strong>Keterlambatan:</strong> 
                                            <span style="color: var(--danger); font-weight: 600;">
                                                ${daysOverdue} hari
                                            </span>
                                        </div>
                                    ` : ''}
                                    ${loanData.returned_date ? `
                                        <div>
                                            <strong>Dikembalikan:</strong> ${this.formatDate(loanData.returned_date)}
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <!-- Sinopsis Buku -->
                        ${loanData.book_synopsis ? `
                            <div class="detail-section">
                                <h4>📝 Sinopsis Buku</h4>
                                <div class="detail-card">
                                    <p style="margin: 0; line-height: 1.5;">${this.escapeHtml(loanData.book_synopsis)}</p>
                                </div>
                            </div>
                        ` : ''}
                    </div>

                    <div class="form-actions" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border);">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal('loanDetailModal')">
                            Tutup
                        </button>
                        ${loanData.status === 'On Loan' ? `
                            <button type="button" class="btn btn-success" onclick="app.returnBook(${loanData.id})">
                                🔄 Kembalikan Buku
                            </button>
                            <button type="button" class="btn btn-warning" onclick="app.extendLoan(${loanData.id})">
                                📅 Perpanjang Peminjaman
                            </button>
                        ` : ''}
                        ${window.authService.isAdmin() ? `
                            <button type="button" class="btn btn-danger" onclick="app.deleteLoan(${loanData.id})">
                                🗑️ Hapus Peminjaman
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

            document.getElementById('modalContainer').innerHTML = modalHTML;

        } catch (error) {
            console.error('❌ Error loading loan detail:', error);
            this.showMessage('Gagal memuat detail peminjaman', 'error');
        }
    }

    // Method untuk memperpanjang peminjaman
    async extendLoan(loanId) {
        try {
            // Dapatkan data peminjaman
            const loan = await window.dbService.get('SELECT * FROM loans WHERE id = ?', [loanId]);
            if (!loan) {
                this.showMessage('Data peminjaman tidak ditemukan', 'error');
                return;
            }

            if (loan.status !== 'On Loan') {
                this.showMessage('Hanya peminjaman aktif yang dapat diperpanjang', 'warning');
                return;
            }

            // Hitung tanggal perpanjangan (tambah 7 hari dari return_date)
            const currentReturnDate = new Date(loan.return_date);
            const newReturnDate = new Date(currentReturnDate);
            newReturnDate.setDate(currentReturnDate.getDate() + 7);

            const formattedNewDate = newReturnDate.toISOString().split('T')[0];

            if (!confirm(`Perpanjang peminjaman hingga ${this.formatDate(formattedNewDate)}?`)) {
                return;
            }

            // Update tanggal kembali di database
            const result = await window.dbService.run(
                'UPDATE loans SET return_date = ? WHERE id = ?',
                [formattedNewDate, loanId]
            );

            if (result && result.changes > 0) {
                this.showMessage('Peminjaman berhasil diperpanjang!', 'success');

                // Tutup modal detail jika terbuka
                this.closeModal('loanDetailModal');

                // Refresh halaman loans
                if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                }
            } else {
                this.showMessage('Gagal memperpanjang peminjaman', 'error');
            }

        } catch (error) {
            console.error('❌ Error extending loan:', error);
            this.showMessage('Terjadi kesalahan saat memperpanjang peminjaman: ' + error.message, 'error');
        }
    }

    // Method untuk menghapus peminjaman
    async deleteLoan(loanId) {
        try {
            if (!confirm('Apakah Anda yakin ingin menghapus data peminjaman ini? Tindakan ini tidak dapat dibatalkan.')) {
                return;
            }

            // Dapatkan data peminjaman untuk mengembalikan status buku
            const loan = await window.dbService.get('SELECT * FROM loans WHERE id = ?', [loanId]);
            if (!loan) {
                this.showMessage('Data peminjaman tidak ditemukan', 'error');
                return;
            }

            // Jika peminjaman masih aktif, kembalikan buku terlebih dahulu
            if (loan.status === 'On Loan' && loan.book_id) {
                await window.dbService.run(
                    'UPDATE books SET status = "Available" WHERE id = ?',
                    [loan.book_id]
                );
            }

            // Hapus data peminjaman
            const result = await window.dbService.run('DELETE FROM loans WHERE id = ?', [loanId]);

            if (result && result.changes > 0) {
                this.showMessage('Data peminjaman berhasil dihapus!', 'success');

                // Tutup modal detail jika terbuka
                this.closeModal('loanDetailModal');

                // Refresh halaman yang sesuai
                if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                } else if (this.currentPage === 'books') {
                    await this.loadBooksPage();
                }
            } else {
                this.showMessage('Gagal menghapus data peminjaman', 'error');
            }

        } catch (error) {
            console.error('❌ Error deleting loan:', error);
            this.showMessage('Terjadi kesalahan saat menghapus peminjaman: ' + error.message, 'error');
        }
    }

    viewVisitorDetail(visitorId) {
        // Implementasi view visitor detail
        console.log('View visitor detail:', visitorId);
        this.showVisitorDetailModal(visitorId);
    }

    // Method untuk melihat detail peminjaman - PERBAIKI INI
    async viewLoanDetail(loanId) {
        try {
            await this.showLoanDetailModal(loanId);
        } catch (error) {
            console.error('Error in viewLoanDetail:', error);
            this.showMessage('Gagal memuat detail peminjaman', 'error');
        }
    }

    // Method untuk filter berdasarkan kategori
    async filterByCategory() {
        try {
            const category = document.getElementById('categoryFilter').value;
            const statusFilter = document.getElementById('statusFilter').value;
            const searchInput = document.getElementById('bookSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';

            let books = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                books = await window.dbService.searchBooks(keyword);
            } else {
                books = await window.dbService.getAllBooks();
            }

            // Apply category filter
            if (category !== 'all') {
                books = books.filter(book => book.category === category);
            }

            // Apply status filter
            if (statusFilter && statusFilter !== 'all') {
                books = books.filter(book => book.status === statusFilter);
            }

            // Update tampilan
            document.getElementById('booksGrid').innerHTML = this.generateBooksGrid(books);

            // Update info hasil filter
            this.updateFilterInfo('books', books.length);

        } catch (error) {
            console.error('Error filtering by category:', error);
        }
    }

    // Method untuk laporan
    generateBookReport() {
        this.showMessage('Membuat laporan buku...', 'info');
    }

    generateVisitorReport() {
        this.showMessage('Membuat laporan pengunjung...', 'info');
    }

    generateLoanReport() {
        this.showMessage('Membuat laporan peminjaman...', 'info');
    }

    generateOverdueReport() {
        this.showMessage('Membuat laporan keterlambatan...', 'info');
    }

    exportReportToPDF() {
        this.showMessage('Mengekspor laporan ke PDF...', 'info');
    }

    printReport() {
        this.showMessage('Mencetak laporan...', 'info');
    }

    /**
     * Method untuk menghapus laporan
     */
    clearReport() {
        document.getElementById('reportOutput').textContent = '';
        this.showMessage('Laporan telah dihapus', 'info');
    }
    
    /**
     * Method untuk menghasilkan laporan buku tersedia
     */
    async generateBookReport() {
        try {
            console.log('📚 Generating book report...');

            // Dapatkan semua buku
            const books = await window.dbService.getAllBooks();

            if (!books || books.length === 0) {
                this.showMessage('Tidak ada buku ditemukan', 'info');
                document.getElementById('reportOutput').textContent = 'Tidak ada data buku untuk dilaporkan.';
                return;
            }

            // Hitung statistik kategori
            const categoryStats = {};
            books.forEach(book => {
                const category = book.category || 'Tidak Berkategori';
                if (!categoryStats[category]) {
                    categoryStats[category] = 0;
                }
                categoryStats[category]++;
            });

            const totalBooks = books.length;
            const categories = Object.keys(categoryStats);

            // Generate report content
            let report = 'LAPORAN BUKU TERSEDIA\n';
            report += '='.repeat(80) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Total Buku: ${totalBooks}\n\n`;

            // Header tabel dengan padding yang disesuaikan
            report += 'No.  ' + 'Judul'.padEnd(40) + 'Pengarang'.padEnd(25) + 'Tahun'.padEnd(8) + 'Kategori'.padEnd(20) + 'Status\n';
            report += '-'.repeat(105) + '\n';

            // Data buku dengan padding yang konsisten
            books.forEach((book, index) => {
                const no = (index + 1).toString().padEnd(5);
                const title = (book.title || '-').substring(0, 38).padEnd(40);
                const author = (book.author || '-').substring(0, 23).padEnd(25);
                const year = (book.year || '-').toString().padEnd(8);
                const category = (book.category || '-').substring(0, 18).padEnd(20);
                const status = book.status === 'Available' ? 'Tersedia' : 'Dipinjam';

                report += `${no}${title}${author}${year}${category}${status}\n`;
            });

            // Summary dengan persentase kategori
            report += '\n' + '='.repeat(80) + '\n';
            report += 'RINGKASAN STATISTIK:\n';
            report += '-'.repeat(50) + '\n';
            report += `Total Seluruh Buku: ${totalBooks}\n`;
            report += `Total Kategori: ${categories.length}\n\n`;

            // Persentase distribusi kategori
            report += 'DISTRIBUSI KATEGORI:\n';
            report += '-'.repeat(50) + '\n';

            // Urutkan kategori berdasarkan jumlah buku (descending)
            const sortedCategories = Object.entries(categoryStats)
                .sort(([, a], [, b]) => b - a);

            sortedCategories.forEach(([category, count]) => {
                const percentage = ((count / totalBooks) * 100).toFixed(1);
                const categoryName = category.padEnd(25);
                const countStr = count.toString().padStart(3);
                report += `${categoryName}: ${countStr} buku (${percentage}%)\n`;
            });

            // Statistik tambahan
            report += '\nINFORMASI LAIN:\n';
            report += '-'.repeat(30) + '\n';

            // Kategori dengan buku terbanyak
            if (sortedCategories.length > 0) {
                const [topCategory, topCount] = sortedCategories[0];
                report += `Kategori dengan Buku Terbanyak: ${topCategory} (${topCount} buku)\n`;
            }

            // Statistik status
            const availableBooks = books.filter(book => book.status === 'Available').length;
            const onLoanBooks = books.filter(book => book.status === 'On Loan').length;
            report += `Buku Tersedia: ${availableBooks} (${((availableBooks / totalBooks) * 100).toFixed(1)}%)\n`;
            report += `Buku Dipinjam: ${onLoanBooks} (${((onLoanBooks / totalBooks) * 100).toFixed(1)}%)\n`;

            // Statistik tahun
            const years = [...new Set(books.map(b => b.year).filter(Boolean))];
            if (years.length > 0) {
                const minYear = Math.min(...years);
                const maxYear = Math.max(...years);
                report += `Rentang Tahun: ${minYear} - ${maxYear}\n`;
            }

            // Tampilkan report
            document.getElementById('reportOutput').textContent = report;

            this.showMessage('Laporan buku berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating book report:', error);
            this.showMessage('Gagal menghasilkan laporan buku: ' + error.message, 'error');
        }
    }

    /**
     * Method untuk menghasilkan laporan pengunjung
     */
    async generateVisitorReport() {
        try {
            console.log('👥 Generating visitor report...');

            // Dapatkan semua pengunjung
            const visitors = await window.dbService.getAllVisitors();

            if (!visitors || visitors.length === 0) {
                this.showMessage('Tidak ada pengunjung ditemukan', 'info');
                document.getElementById('reportOutput').textContent = 'Tidak ada data pengunjung untuk dilaporkan.';
                return;
            }

            // Hitung statistik institusi
            const institutionStats = {};
            visitors.forEach(visitor => {
                const institution = visitor.institution || 'Tidak Diketahui';
                if (!institutionStats[institution]) {
                    institutionStats[institution] = 0;
                }
                institutionStats[institution]++;
            });

            const totalVisitors = visitors.length;
            const institutions = Object.keys(institutionStats);

            // Generate report content
            let report = 'LAPORAN PENGUNJUNG\n';
            report += '='.repeat(80) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Total Pengunjung: ${totalVisitors}\n\n`;

            // Header tabel
            report += 'No.  ' + 'Nama'.padEnd(30) + 'Institusi'.padEnd(25) + 'Tujuan'.padEnd(20) + 'Tanggal Daftar\n';
            report += '-'.repeat(85) + '\n';

            // Data pengunjung
            visitors.forEach((visitor, index) => {
                const no = (index + 1).toString().padEnd(5);
                const name = (visitor.name || '-').substring(0, 28).padEnd(30);
                const institution = (visitor.institution || '-').substring(0, 23).padEnd(25);
                const purpose = (visitor.visit_purpose || '-').substring(0, 18).padEnd(20);
                const visitDate = visitor.visit_date ? new Date(visitor.visit_date).toLocaleDateString('id-ID') : '-';

                report += `${no}${name}${institution}${purpose}${visitDate}\n`;
            });

            // Summary
            report += '\n' + '='.repeat(80) + '\n';
            report += 'RINGKASAN STATISTIK:\n';
            report += '-'.repeat(50) + '\n';
            report += `Total Pengunjung: ${totalVisitors}\n`;
            report += `Total Institusi: ${institutions.length}\n\n`;

            // Distribusi institusi
            report += 'DISTRIBUSI INSTITUSI:\n';
            report += '-'.repeat(50) + '\n';

            const sortedInstitutions = Object.entries(institutionStats)
                .sort(([, a], [, b]) => b - a);

            sortedInstitutions.forEach(([institution, count]) => {
                const percentage = ((count / totalVisitors) * 100).toFixed(1);
                const institutionName = institution.padEnd(25);
                const countStr = count.toString().padStart(3);
                report += `${institutionName}: ${countStr} pengunjung (${percentage}%)\n`;
            });

            // Statistik tambahan
            report += '\nINFORMASI LAIN:\n';
            report += '-'.repeat(30) + '\n';

            // Pengunjung hari ini
            const today = new Date().toISOString().split('T')[0];
            const todayVisitors = visitors.filter(v => v.visit_date === today).length;
            report += `Pengunjung Hari Ini: ${todayVisitors}\n`;

            // Institusi dengan pengunjung terbanyak
            if (sortedInstitutions.length > 0) {
                const [topInstitution, topCount] = sortedInstitutions[0];
                report += `Institusi Terbanyak: ${topInstitution} (${topCount} pengunjung)\n`;
            }

            // Rentang tanggal
            const visitDates = visitors.map(v => v.visit_date).filter(Boolean);
            if (visitDates.length > 0) {
                const minDate = new Date(Math.min(...visitDates.map(d => new Date(d))));
                const maxDate = new Date(Math.max(...visitDates.map(d => new Date(d))));
                report += `Rentang Tanggal: ${minDate.toLocaleDateString('id-ID')} - ${maxDate.toLocaleDateString('id-ID')}\n`;
            }

            // Tampilkan report
            document.getElementById('reportOutput').textContent = report;

            this.showMessage('Laporan pengunjung berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating visitor report:', error);
            this.showMessage('Gagal menghasilkan laporan pengunjung: ' + error.message, 'error');
        }
    }

    /**
     * Method untuk menghasilkan laporan peminjaman
     */
    async generateLoanReport() {
        try {
            console.log('📋 Generating loan report...');

            // Dapatkan semua peminjaman
            const loans = await window.dbService.getAllLoans();

            if (!loans || loans.length === 0) {
                this.showMessage('Tidak ada data peminjaman ditemukan', 'info');
                document.getElementById('reportOutput').textContent = 'Tidak ada data peminjaman untuk dilaporkan.';
                return;
            }

            const totalLoans = loans.length;
            const activeLoans = loans.filter(loan => loan.status === 'On Loan').length;
            const returnedLoans = loans.filter(loan => loan.status === 'Returned').length;
            const overdueLoans = loans.filter(loan => {
                if (loan.status !== 'On Loan') return false;
                const returnDate = new Date(loan.return_date);
                return returnDate < new Date();
            }).length;

            // Generate report content
            let report = 'LAPORAN PEMINJAMAN\n';
            report += '='.repeat(80) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Total Peminjaman: ${totalLoans}\n\n`;

            // Header tabel
            report += 'No.  ' + 'Buku'.padEnd(30) + 'Peminjam'.padEnd(25) + 'Pinjam'.padEnd(12) + 'Kembali'.padEnd(12) + 'Status\n';
            report += '-'.repeat(90) + '\n';

            // Data peminjaman
            loans.forEach((loan, index) => {
                const no = (index + 1).toString().padEnd(5);
                const bookTitle = (loan.book_title || '-').substring(0, 28).padEnd(30);
                const visitorName = (loan.visitor_name || '-').substring(0, 23).padEnd(25);
                const loanDate = loan.loan_date ? new Date(loan.loan_date).toLocaleDateString('id-ID') : '-'.padEnd(12);
                const returnDate = loan.return_date ? new Date(loan.return_date).toLocaleDateString('id-ID') : '-'.padEnd(12);

                let status = loan.status === 'On Loan' ? 'Dipinjam' : 'Dikembalikan';
                if (loan.status === 'On Loan' && new Date(loan.return_date) < new Date()) {
                    status = 'Terlambat';
                }

                report += `${no}${bookTitle}${visitorName}${loanDate}${returnDate}${status}\n`;
            });

            // Summary
            report += '\n' + '='.repeat(80) + '\n';
            report += 'RINGKASAN STATISTIK:\n';
            report += '-'.repeat(50) + '\n';
            report += `Total Seluruh Peminjaman: ${totalLoans}\n`;
            report += `Peminjaman Aktif: ${activeLoans}\n`;
            report += `Sudah Dikembalikan: ${returnedLoans}\n`;
            report += `Terlambat: ${overdueLoans}\n\n`;

            // Persentase
            report += 'PERSENTASE:\n';
            report += '-'.repeat(30) + '\n';
            report += `Aktif: ${((activeLoans / totalLoans) * 100).toFixed(1)}%\n`;
            report += `Dikembalikan: ${((returnedLoans / totalLoans) * 100).toFixed(1)}%\n`;
            report += `Terlambat: ${((overdueLoans / totalLoans) * 100).toFixed(1)}%\n`;

            // Statistik tambahan
            report += '\nINFORMASI LAIN:\n';
            report += '-'.repeat(30) + '\n';

            // Peminjam aktif terbanyak
            const visitorStats = {};
            loans.forEach(loan => {
                if (loan.visitor_name) {
                    visitorStats[loan.visitor_name] = (visitorStats[loan.visitor_name] || 0) + 1;
                }
            });

            const sortedVisitors = Object.entries(visitorStats)
                .sort(([, a], [, b]) => b - a);

            if (sortedVisitors.length > 0) {
                const [topVisitor, topCount] = sortedVisitors[0];
                report += `Peminjam Teraktif: ${topVisitor} (${topCount} peminjaman)\n`;
            }

            // Buku paling populer
            const bookStats = {};
            loans.forEach(loan => {
                if (loan.book_title) {
                    bookStats[loan.book_title] = (bookStats[loan.book_title] || 0) + 1;
                }
            });

            const sortedBooks = Object.entries(bookStats)
                .sort(([, a], [, b]) => b - a);

            if (sortedBooks.length > 0) {
                const [topBook, topCount] = sortedBooks[0];
                report += `Buku Paling Populer: ${topBook} (${topCount} peminjaman)\n`;
            }

            // Tampilkan report
            document.getElementById('reportOutput').textContent = report;

            this.showMessage('Laporan peminjaman berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating loan report:', error);
            this.showMessage('Gagal menghasilkan laporan peminjaman: ' + error.message, 'error');
        }
    }

    /**
    * Method untuk menghasilkan laporan keterlambatan
    */
    async generateOverdueReport() {
        try {
            console.log('⚠️ Generating overdue report...');

            // Dapatkan semua peminjaman aktif
            const loans = await window.dbService.getAllLoans();
            const overdueLoans = loans.filter(loan => {
                if (loan.status !== 'On Loan') return false;
                const returnDate = new Date(loan.return_date);
                return returnDate < new Date();
            });

            if (!overdueLoans || overdueLoans.length === 0) {
                this.showMessage('Tidak ada peminjaman yang terlambat', 'info');
                document.getElementById('reportOutput').textContent = 'Tidak ada data keterlambatan untuk dilaporkan.';
                return;
            }

            const totalOverdue = overdueLoans.length;

            // Generate report content
            let report = 'LAPORAN KETERLAMBATAN\n';
            report += '='.repeat(80) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Total Keterlambatan: ${totalOverdue}\n\n`;

            // Header tabel
            report += 'No.  ' + 'Buku'.padEnd(30) + 'Peminjam'.padEnd(25) + 'Batas Kembali'.padEnd(15) + 'Hari Terlambat\n';
            report += '-'.repeat(85) + '\n';

            // Data keterlambatan
            overdueLoans.forEach((loan, index) => {
                const no = (index + 1).toString().padEnd(5);
                const bookTitle = (loan.book_title || '-').substring(0, 28).padEnd(30);
                const visitorName = (loan.visitor_name || '-').substring(0, 23).padEnd(25);
                const returnDate = loan.return_date ? new Date(loan.return_date).toLocaleDateString('id-ID') : '-'.padEnd(15);

                const daysOverdue = this.calculateDaysOverdue(loan.return_date);
                const daysStr = `${daysOverdue} hari`.padEnd(15);

                report += `${no}${bookTitle}${visitorName}${returnDate}${daysStr}\n`;
            });

            // Summary
            report += '\n' + '='.repeat(80) + '\n';
            report += 'RINGKASAN STATISTIK:\n';
            report += '-'.repeat(50) + '\n';
            report += `Total Keterlambatan: ${totalOverdue}\n`;

            // Statistik hari terlambat
            const overdueDays = overdueLoans.map(loan => this.calculateDaysOverdue(loan.return_date));
            const avgOverdue = overdueDays.reduce((a, b) => a + b, 0) / totalOverdue;
            const maxOverdue = Math.max(...overdueDays);
            const minOverdue = Math.min(...overdueDays);

            report += `Rata-rata Keterlambatan: ${avgOverdue.toFixed(1)} hari\n`;
            report += `Keterlambatan Terlama: ${maxOverdue} hari\n`;
            report += `Keterlambatan Terpendek: ${minOverdue} hari\n`;

            // Distribusi keterlambatan
            report += '\nDISTRIBUSI KETERLAMBATAN:\n';
            report += '-'.repeat(40) + '\n';

            const dayRanges = {
                '1-7 hari': 0,
                '8-14 hari': 0,
                '15-30 hari': 0,
                '>30 hari': 0
            };

            overdueDays.forEach(days => {
                if (days <= 7) dayRanges['1-7 hari']++;
                else if (days <= 14) dayRanges['8-14 hari']++;
                else if (days <= 30) dayRanges['15-30 hari']++;
                else dayRanges['>30 hari']++;
            });

            Object.entries(dayRanges).forEach(([range, count]) => {
                const percentage = ((count / totalOverdue) * 100).toFixed(1);
                report += `${range.padEnd(12)}: ${count.toString().padStart(2)} (${percentage}%)\n`;
            });

            // Peminjam dengan keterlambatan terbanyak
            report += '\nPEMINJAM DENGAN KETERLAMBATAN:\n';
            report += '-'.repeat(40) + '\n';

            const visitorOverdueStats = {};
            overdueLoans.forEach(loan => {
                if (loan.visitor_name) {
                    if (!visitorOverdueStats[loan.visitor_name]) {
                        visitorOverdueStats[loan.visitor_name] = 0;
                    }
                    visitorOverdueStats[loan.visitor_name]++;
                }
            });

            const sortedOverdueVisitors = Object.entries(visitorOverdueStats)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 5); // Top 5

            sortedOverdueVisitors.forEach(([visitor, count]) => {
                report += `${visitor.padEnd(25)}: ${count} buku\n`;
            });

            // Tampilkan report
            document.getElementById('reportOutput').textContent = report;

            this.showMessage('Laporan keterlambatan berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating overdue report:', error);
            this.showMessage('Gagal menghasilkan laporan keterlambatan: ' + error.message, 'error');
        }
    }

    /**
     * Method untuk export laporan ke PDF
     */
    async exportReportToPDF() {
        try {
            const reportContent = document.getElementById('reportOutput').textContent;

            if (!reportContent || reportContent.trim() === '') {
                this.showMessage('Tidak ada laporan untuk diexport', 'warning');
                return;
            }

            // Simulasikan export PDF (dalam implementasi nyata, gunakan library seperti jsPDF)
            this.showMessage('Fitur export PDF akan segera diimplementasikan', 'info');

            // Untuk sementara, buat download file teks
            const blob = new Blob([reportContent], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `laporan-perpustakaan-${new Date().toISOString().split('T')[0]}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            this.showMessage('Laporan berhasil diunduh sebagai file teks', 'success');

        } catch (error) {
            console.error('❌ Error exporting report:', error);
            this.showMessage('Gagal mengexport laporan: ' + error.message, 'error');
        }
    }

    /**
     * Method untuk mencetak laporan
     */
    printReport() {
        try {
            const reportContent = document.getElementById('reportOutput').textContent;

            if (!reportContent || reportContent.trim() === '') {
                this.showMessage('Tidak ada laporan untuk dicetak', 'warning');
                return;
            }

            // Buat window baru untuk mencetak
            const printWindow = window.open('', '_blank');
            printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Laporan Perpustakaan</title>
                <style>
                    body { 
                        font-family: 'Courier New', monospace; 
                        font-size: 12px; 
                        line-height: 1.4;
                        margin: 20px;
                    }
                    .header { 
                        text-align: center; 
                        margin-bottom: 20px;
                        border-bottom: 2px solid #000;
                        padding-bottom: 10px;
                    }
                    pre { 
                        white-space: pre-wrap;
                        word-wrap: break-word;
                    }
                    @media print {
                        body { margin: 0; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>LAPORAN PERPUSTAKAAN DIGITAL</h2>
                    <p>Dicetak pada: ${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID')}</p>
                </div>
                <pre>${reportContent}</pre>
            </body>
            </html>
        `);
            printWindow.document.close();

            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);

        } catch (error) {
            console.error('❌ Error printing report:', error);
            this.showMessage('Gagal mencetak laporan: ' + error.message, 'error');
        }
    }

    exportReport() {
        this.showMessage('Fitur export PDF akan diimplementasikan', 'info');
    }

    printReport() {
        window.print();
    }

    changePassword() {
        this.showMessage('Fitur ubah password akan diimplementasikan', 'info');
    }
}

// Universal Search System - Fixed
// Universal Search System - Fixed Dropdown Issue
class UniversalSearch {
    constructor() {
        this.searchResults = [];
        this.isSearching = false;
        this.setupSearch();
        console.log('✅ UniversalSearch initialized');
    }

    setupSearch() {
        const searchInput = document.getElementById('globalSearch');
        if (!searchInput) {
            console.error('❌ Global search input not found');
            return;
        }

        console.log('🔧 Setting up universal search...');

        // Create dropdown container
        this.createSearchDropdown();

        // Debounce search input
        let timeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                console.log('🔍 Universal search triggered:', e.target.value);
                this.handleSearch(e.target.value);
            }, 300);
        });

        searchInput.addEventListener('focus', () => {
            console.log('📝 Search input focused');
            if (this.searchResults.length > 0) {
                this.showSearchDropdown();
            }
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideSearchDropdown();
            }
        });

        // Remove any existing problematic handlers
        const searchContainer = document.querySelector('.search-container');
        if (searchContainer) {
            const searchButton = searchContainer.querySelector('.btn-icon');
            if (searchButton) {
                searchButton.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.handleSearch(searchInput.value);
                };
            }
        }

        console.log('✅ Universal search setup complete');
    }

    createSearchDropdown() {
        const searchContainer = document.querySelector('.nav-center .search-container');
        if (!searchContainer) {
            console.error('❌ Search container not found in nav-center');
            return;
        }

        // Remove existing dropdown if any
        const existingDropdown = searchContainer.querySelector('.search-dropdown');
        if (existingDropdown) {
            existingDropdown.remove();
        }

        const dropdown = document.createElement('div');
        dropdown.className = 'search-dropdown';
        dropdown.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid var(--card-shadow);
            border-radius: var(--radius-md);
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            max-height: 400px;
            overflow-y: auto;
            z-index: 1000;
            display: none;
        `;

        searchContainer.style.position = 'relative';
        searchContainer.appendChild(dropdown);
        this.searchDropdown = dropdown;

        console.log('✅ Search dropdown created');
    }

    async handleSearch(query) {
        const trimmedQuery = query.trim();
        console.log('🔍 Handling search:', trimmedQuery);

        if (!trimmedQuery || trimmedQuery.length < 2) {
            console.log('⏹️ Search query too short, hiding dropdown');
            this.hideSearchDropdown();
            return;
        }

        if (this.isSearching) {
            console.log('⏳ Search already in progress');
            return;
        }

        this.isSearching = true;

        try {
            console.log('🔄 Starting search...');
            this.showLoadingState();

            this.searchResults = await this.performSearch(trimmedQuery);
            console.log('✅ Search completed, results:', this.searchResults.length);

            this.updateSearchDropdown();
            this.showSearchDropdown();
        } catch (error) {
            console.error('❌ Search error:', error);
            this.showErrorState('Terjadi kesalahan saat mencari');
        } finally {
            this.isSearching = false;
        }
    }

    showLoadingState() {
        if (!this.searchDropdown) {
            console.error('❌ Search dropdown not available for loading state');
            return;
        }

        this.searchDropdown.innerHTML = `
            <div class="search-result-item" style="padding: 20px; text-align: center; color: var(--text-gray);">
                <div class="loading-spinner-small"></div>
                <div style="margin-top: 8px;">Mencari...</div>
            </div>
        `;
        this.showSearchDropdown();
    }

    showErrorState(message) {
        if (!this.searchDropdown) return;

        this.searchDropdown.innerHTML = `
            <div class="search-result-item" style="padding: 20px; text-align: center; color: var(--danger);">
                <div>❌</div>
                <div style="margin-top: 8px;">${message}</div>
            </div>
        `;
    }

    async performSearch(query) {
        const results = [];
        const searchTerm = `%${query}%`;

        try {
            // Search books - HANYA dari tabel books
            const books = await window.dbService.query(`
            SELECT * FROM books 
            WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
            OR category LIKE ? OR isbn LIKE ?
            ORDER BY title ASC
            LIMIT 10
        `, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]);

            books.forEach(book => {
                results.push({
                    type: 'book',
                    id: book.id,
                    title: book.title,
                    author: book.author,
                    category: book.category,
                    status: book.status,
                    icon: '📖',
                    subtitle: `${book.author || 'Penulis tidak diketahui'} • ${book.category || 'Tanpa kategori'}`,
                    statusBadge: this.getBookStatusBadge(book.status),
                    action: () => this.navigateToBook(book.id)
                });
            });

            // Search archives - HANYA dari tabel archives
            const archives = await window.dbService.query(`
            SELECT * FROM archives 
            WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
            OR category LIKE ? OR isbn LIKE ?
            ORDER BY title ASC
            LIMIT 10
        `, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]);

            archives.forEach(archive => {
                results.push({
                    type: 'archive',
                    id: archive.id,
                    title: archive.title,
                    author: archive.author,
                    category: archive.category,
                    status: archive.status,
                    icon: '📁',
                    subtitle: `${archive.author || 'Penulis tidak diketahui'} • ${archive.category || 'Tanpa kategori'}`,
                    statusBadge: this.getArchiveStatusBadge(archive.status),
                    action: () => this.navigateToArchive(archive.id)
                });
            });

            return results;

        } catch (error) {
            console.error('❌ Database search error:', error);
            throw error;
        }
    }

    getBookStatusBadge(status) {
        const statusConfig = {
            'Available': { class: 'available', text: 'Tersedia' },
            'On Loan': { class: 'on-loan', text: 'Dipinjam' },
            'Maintenance': { class: 'unavailable', text: 'Perawatan' }
        };

        const config = statusConfig[status] || { class: 'unavailable', text: status };
        return `<span class="status-badge ${config.class}">${config.text}</span>`;
    }

    getLoanStatusBadge(status, isOverdue) {
        if (isOverdue) {
            return '<span class="status-badge overdue">TERLAMBAT</span>';
        }

        const statusConfig = {
            'On Loan': { class: 'on-loan', text: 'Dipinjam' },
            'Returned': { class: 'returned', text: 'Dikembalikan' }
        };

        const config = statusConfig[status] || { class: 'unavailable', text: status };
        return `<span class="status-badge ${config.class}">${config.text}</span>`;
    }

    updateSearchDropdown() {
        if (!this.searchDropdown) {
            console.error('❌ Search dropdown not available for update');
            return;
        }

        console.log('🔄 Updating dropdown with', this.searchResults.length, 'results');

        if (this.searchResults.length === 0) {
            this.searchDropdown.innerHTML = `
                <div class="search-result-item" style="padding: 20px; text-align: center; color: var(--text-gray);">
                    <div>🔍</div>
                    <div style="margin-top: 8px;">Tidak ada hasil ditemukan</div>
                    <div style="font-size: 0.8rem; margin-top: 4px;">Coba dengan kata kunci lain</div>
                </div>
            `;
            return;
        }

        // Group results by type
        const groupedResults = this.groupResultsByType(this.searchResults);

        let resultsHTML = '';

        Object.keys(groupedResults).forEach(type => {
            const typeResults = groupedResults[type];
            const typeLabel = this.getTypeLabel(type);

            resultsHTML += `
                <div class="search-result-group">
                    ${typeLabel} (${typeResults.length})
                </div>
            `;

            typeResults.forEach(result => {
                resultsHTML += this.createResultItemHTML(result);
            });
        });

        // Add footer with search info
        resultsHTML += `
            <div class="search-result-footer">
                Menampilkan ${this.searchResults.length} hasil
            </div>
        `;

        this.searchDropdown.innerHTML = resultsHTML;

        // Add hover effects
        this.searchDropdown.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.backgroundColor = 'var(--menu-hover)';
            });
            item.addEventListener('mouseleave', () => {
                item.style.backgroundColor = 'transparent';
            });
        });

        console.log('✅ Dropdown updated successfully');
    }

    groupResultsByType(results) {
        return results.reduce((groups, result) => {
            const type = result.type;
            if (!groups[type]) {
                groups[type] = [];
            }
            groups[type].push(result);
            return groups;
        }, {});
    }

    getTypeLabel(type) {
        const labels = {
            'book': 'Buku',
            'visitor': 'Pengunjung',
            'loan': 'Peminjaman',
            'category': 'Kategori'
        };
        return labels[type] || type;
    }

    createResultItemHTML(result) {
        return `
            <div class="search-result-item" 
                 onclick="universalSearch.selectResult(${this.searchResults.indexOf(result)})">
                <div style="display: flex; align-items: flex-start; gap: 12px;">
                    <span style="font-size: 1.2rem; margin-top: 2px;">${result.icon}</span>
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: var(--text); margin-bottom: 4px; line-height: 1.3;">
                            ${result.title}
                            ${result.statusBadge || ''}
                        </div>
                        <div style="font-size: 0.85rem; color: var(--text-gray); line-height: 1.2;">
                            ${result.subtitle}
                        </div>
                    </div>
                    <span style="font-size: 0.7rem; color: var(--primary); text-transform: uppercase; background: var(--menu-hover); padding: 2px 6px; border-radius: 8px;">
                        ${this.getTypeLabel(result.type)}
                    </span>
                </div>
            </div>
        `;
    }

    showSearchDropdown() {
        if (this.searchDropdown) {
            console.log('👁️ Showing search dropdown');
            this.searchDropdown.style.display = 'block';
        } else {
            console.error('❌ Cannot show dropdown - not available');
        }
    }

    hideSearchDropdown() {
        if (this.searchDropdown) {
            this.searchDropdown.style.display = 'none';
        }
    }

    selectResult(index) {
        console.log('🎯 Selecting result:', index);
        const result = this.searchResults[index];
        if (result && result.action) {
            console.log('🚀 Executing action for:', result.type, result.id);
            result.action();
            this.hideSearchDropdown();
            // Clear search input
            document.getElementById('globalSearch').value = '';
        }
    }

    // Navigation methods
    navigateToBook(bookId) {
        console.log('📚 Navigating to book:', bookId);
        if (window.app) {
            window.app.navigateTo('books');
            setTimeout(() => {
                if (window.app.viewBookDetail) {
                    window.app.viewBookDetail(bookId);
                } else {
                    console.error('❌ viewBookDetail method not found');
                }
            }, 500);
        }
    }

    navigateToVisitor(visitorId) {
        console.log('👤 Navigating to visitor:', visitorId);
        if (window.app) {
            window.app.navigateTo('visitors');
            setTimeout(() => {
                if (window.app.viewVisitorDetail) {
                    window.app.viewVisitorDetail(visitorId);
                } else {
                    console.error('❌ viewVisitorDetail method not found');
                }
            }, 500);
        }
    }

    navigateToLoan(loanId) {
        console.log('📋 Navigating to loan:', loanId);
        if (window.app) {
            window.app.navigateTo('loans');
            setTimeout(() => {
                if (window.app.viewLoanDetail) {
                    window.app.viewLoanDetail(loanId);
                } else {
                    console.error('❌ viewLoanDetail method not found');
                }
            }, 500);
        }
    }
}

// Local Search Systems
class BookSearch {
    constructor(container) {
        this.container = container;
        this.setupSearch();
        console.log('✅ BookSearch initialized');
    }

    setupSearch() {
        // Clear existing search controls
        const existingControls = this.container.querySelector('.books-controls');
        if (existingControls) {
            existingControls.remove();
        }

        const searchHTML = `
            <div class="books-controls">
                <div class="search-container" style="flex: 1; min-width: 300px;">
                    <input type="text" id="bookSearch" placeholder="Cari buku berdasarkan judul, penulis, kategori, ISBN...">
                    <button class="btn btn-icon" id="bookSearchBtn">🔍</button>
                </div>
                <select id="bookCategoryFilter">
                    <option value="all">Semua Kategori</option>
                </select>
                <select id="bookStatusFilter">
                    <option value="all">Semua Status</option>
                    <option value="Available">Tersedia</option>
                    <option value="On Loan">Dipinjam</option>
                </select>
                <button class="btn btn-primary" id="addBookBtn">+ Tambah Buku</button>
            </div>
            <div id="booksGridContainer"></div>
        `;

        this.container.innerHTML = searchHTML;
        this.loadCategories();
        this.setupEventListeners();
        this.loadInitialBooks();
    }

    setupEventListeners() {
        const searchInput = document.getElementById('bookSearch');
        const searchButton = document.getElementById('bookSearchBtn');
        const categoryFilter = document.getElementById('bookCategoryFilter');
        const statusFilter = document.getElementById('bookStatusFilter');
        const addBookBtn = document.getElementById('addBookBtn');

        // Debounced search
        let timeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.performSearch();
            }, 300);
        });

        searchButton.onclick = (e) => {
            e.preventDefault();
            this.performSearch();
        };

        categoryFilter.onchange = () => this.performSearch();
        statusFilter.onchange = () => this.performSearch();

        addBookBtn.onclick = (e) => {
            e.preventDefault();
            if (window.app && window.app.showAddBookModal) {
                window.app.showAddBookModal();
            }
        };
    }

    async loadCategories() {
        try {
            const categories = await window.dbService.getBookCategories();
            const select = document.getElementById('bookCategoryFilter');

            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    async loadInitialBooks() {
        try {
            const books = await window.dbService.getAllBooks();
            this.displayResults(books);
        } catch (error) {
            console.error('Error loading initial books:', error);
            this.showError('Gagal memuat data buku');
        }
    }

    async performSearch() {
        const query = document.getElementById('bookSearch').value.trim();
        const category = document.getElementById('bookCategoryFilter').value;
        const status = document.getElementById('bookStatusFilter').value;

        console.log('🔍 Performing book search:', { query, category, status });

        try {
            let books = [];

            if (query) {
                // Gunakan query yang sama seperti di universal search
                books = await window.dbService.query(`
                    SELECT * FROM books 
                    WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
                    OR category LIKE ? OR isbn LIKE ?
                    ORDER BY title ASC
                `, [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`]);
            } else {
                books = await window.dbService.getAllBooks();
            }

            // Apply filters
            if (category !== 'all') {
                books = books.filter(book => book.category === category);
            }

            if (status !== 'all') {
                books = books.filter(book => book.status === status);
            }

            console.log('✅ Books found:', books.length);
            this.displayResults(books);

        } catch (error) {
            console.error('❌ Book search error:', error);
            this.showError('Terjadi kesalahan saat mencari buku');
        }
    }

    displayResults(books) {
        const container = document.getElementById('booksGridContainer');
        if (!container) return;

        if (books.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>📚 Tidak ada buku ditemukan</h3>
                    <p>Coba ubah kata kunci pencarian atau filter</p>
                </div>
            `;
            return;
        }

        const booksHTML = books.map(book => `
            <div class="book-card">
                <div class="book-cover">
                    ${book.cover_image ?
                `<img src="${book.cover_image}" alt="${book.title}" onerror="this.style.display='none'">` :
                `<div class="book-cover-placeholder">📚</div>`
            }
                    <div class="book-status ${book.status === 'Available' ? 'available' : 'unavailable'}">
                        ${book.status === 'Available' ? 'Tersedia' : 'Dipinjam'}
                    </div>
                </div>
                <div class="book-info">
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">${book.author || 'Penulis tidak diketahui'}</p>
                    <p class="book-meta">${book.publisher || ''} ${book.year ? `• ${book.year}` : ''}</p>
                    <span class="book-category">${book.category || 'Umum'}</span>
                    <div class="book-actions">
                        <button class="btn btn-sm btn-primary" onclick="app.viewBookDetail(${book.id})">Detail</button>
                        ${book.pdf_file ?
                `<button class="btn btn-sm btn-outline" onclick="app.openPDF(${book.id})">Baca PDF</button>` :
                ''
            }
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="search-results-count">
                Menampilkan ${books.length} buku
            </div>
            <div class="books-grid-container">
                ${booksHTML}
            </div>
        `;
    }

    showError(message) {
        if (window.app && window.app.showMessage) {
            window.app.showMessage(message, 'error');
        } else {
            alert(message);
        }
    }
}

class VisitorSearch {
    constructor(container) {
        this.container = container;
        this.setupSearch();
        console.log('✅ VisitorSearch initialized');
    }

    setupSearch() {
        // Clear existing controls
        const existingControls = this.container.querySelector('.books-controls');
        if (existingControls) {
            existingControls.remove();
        }

        const searchHTML = `
            <div class="books-controls">
                <div class="search-container" style="flex: 1; min-width: 300px;">
                    <input type="text" id="visitorSearch" placeholder="Cari pengunjung berdasarkan nama, nomor identitas, institusi...">
                    <button class="btn btn-icon" id="visitorSearchBtn">🔍</button>
                </div>
                <input type="date" id="visitorDateFilter">
                <button class="btn btn-primary" id="addVisitorBtn">+ Tambah Pengunjung</button>
            </div>
            <div id="visitorsListContainer"></div>
        `;

        this.container.innerHTML = searchHTML;
        this.setupEventListeners();
        this.loadInitialVisitors();
    }

    setupEventListeners() {
        const searchInput = document.getElementById('visitorSearch');
        const searchButton = document.getElementById('visitorSearchBtn');
        const dateFilter = document.getElementById('visitorDateFilter');
        const addVisitorBtn = document.getElementById('addVisitorBtn');

        // Debounced search
        let timeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.performSearch();
            }, 300);
        });

        searchButton.onclick = (e) => {
            e.preventDefault();
            this.performSearch();
        };

        dateFilter.onchange = () => this.performSearch();

        addVisitorBtn.onclick = (e) => {
            e.preventDefault();
            if (window.app && window.app.showAddVisitorModal) {
                window.app.showAddVisitorModal();
            }
        };
    }

    async loadInitialVisitors() {
        try {
            const visitors = await window.dbService.getAllVisitors();
            this.displayResults(visitors);
        } catch (error) {
            console.error('Error loading initial visitors:', error);
            this.showError('Gagal memuat data pengunjung');
        }
    }

    async performSearch() {
        const query = document.getElementById('visitorSearch').value.trim();
        const dateFilter = document.getElementById('visitorDateFilter').value;

        console.log('🔍 Performing visitor search:', { query, dateFilter });

        try {
            let visitors = [];

            if (query) {
                // Gunakan query yang sama seperti di universal search
                visitors = await window.dbService.query(`
                    SELECT * FROM visitors 
                    WHERE name LIKE ? OR identity_number LIKE ? OR institution LIKE ?
                    ORDER BY name ASC
                `, [`%${query}%`, `%${query}%`, `%${query}%`]);
            } else {
                visitors = await window.dbService.getAllVisitors();
            }

            // Apply date filter
            if (dateFilter) {
                visitors = visitors.filter(visitor => visitor.visit_date === dateFilter);
            }

            console.log('✅ Visitors found:', visitors.length);
            this.displayResults(visitors);

        } catch (error) {
            console.error('❌ Visitor search error:', error);
            this.showError('Terjadi kesalahan saat mencari pengunjung');
        }
    }

    displayResults(visitors) {
        const container = document.getElementById('visitorsListContainer');
        if (!container) return;

        if (visitors.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>👤 Tidak ada pengunjung ditemukan</h3>
                    <p>Coba ubah kata kunci pencarian atau filter tanggal</p>
                </div>
            `;
            return;
        }

        const visitorsHTML = visitors.map(visitor => `
            <div class="card visitor-card">
                <div class="visitor-info">
                    <h4>${visitor.name}</h4>
                    <div class="visitor-details">
                        <div><strong>ID:</strong> ${visitor.identity_number || 'Tidak ada'}</div>
                        <div><strong>Institusi:</strong> ${visitor.institution || 'Tidak ada'}</div>
                        <div><strong>Tujuan:</strong> ${visitor.visit_purpose || 'Tidak disebutkan'}</div>
                        <div><strong>Tanggal:</strong> ${visitor.visit_date || 'Tidak ada'}</div>
                    </div>
                    <div class="visitor-actions">
                        <button class="btn btn-sm btn-primary" onclick="app.viewVisitorDetail(${visitor.id})">Detail</button>
                        <button class="btn btn-sm btn-outline" onclick="app.editVisitor(${visitor.id})">Edit</button>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="search-results-count">
                Menampilkan ${visitors.length} pengunjung
            </div>
            <div class="visitors-list">
                ${visitorsHTML}
            </div>
        `;
    }

    showError(message) {
        if (window.app && window.app.showMessage) {
            window.app.showMessage(message, 'error');
        } else {
            alert(message);
        }
    }
}

class LoanSearch {
    constructor(container) {
        this.container = container;
        this.setupSearch();
    }

    setupSearch() {
        const searchHTML = `
            <div class="books-controls">
                <div class="search-container" style="flex: 1; min-width: 300px;">
                    <input type="text" id="loanSearch" placeholder="Cari peminjaman berdasarkan judul buku, nama pengunjung, status...">
                    <button class="btn btn-icon" onclick="loanSearch.performSearch()">🔍</button>
                </div>
                <select id="loanStatusFilter" onchange="loanSearch.filterByStatus()">
                    <option value="all">Semua Status</option>
                    <option value="On Loan">Sedang Dipinjam</option>
                    <option value="Returned">Dikembalikan</option>
                    <option value="overdue">Terlambat</option>
                </select>
                <input type="date" id="loanDateFrom" placeholder="Dari Tanggal" onchange="loanSearch.filterByDate()">
                <input type="date" id="loanDateTo" placeholder="Sampai Tanggal" onchange="loanSearch.filterByDate()">
            </div>
        `;

        this.container.insertAdjacentHTML('afterbegin', searchHTML);

        // Setup event listeners
        document.getElementById('loanSearch').addEventListener('input', (e) => {
            if (e.target.value.length === 0) {
                this.clearSearch();
            }
        });

        document.getElementById('loanSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });
    }

    async performSearch() {
        const query = document.getElementById('loanSearch').value.trim();
        const status = document.getElementById('loanStatusFilter').value;
        const dateFrom = document.getElementById('loanDateFrom').value;
        const dateTo = document.getElementById('loanDateTo').value;

        try {
            let loans = [];

            if (query) {
                loans = await window.dbService.query(`
                    SELECT l.*, b.title as book_title, v.name as visitor_name 
                    FROM loans l
                    LEFT JOIN books b ON l.book_id = b.id
                    LEFT JOIN visitors v ON l.visitor_id = v.id
                    WHERE b.title LIKE ? OR v.name LIKE ? OR l.status LIKE ?
                    ORDER BY l.created_at DESC
                `, [`%${query}%`, `%${query}%`, `%${query}%`]);
            } else {
                loans = await window.dbService.getAllLoans();
            }

            // Apply status filter
            if (status !== 'all') {
                if (status === 'overdue') {
                    loans = loans.filter(loan =>
                        loan.status === 'On Loan' &&
                        new Date(loan.return_date) < new Date()
                    );
                } else {
                    loans = loans.filter(loan => loan.status === status);
                }
            }

            // Apply date filter
            if (dateFrom) {
                loans = loans.filter(loan => new Date(loan.loan_date) >= new Date(dateFrom));
            }
            if (dateTo) {
                loans = loans.filter(loan => new Date(loan.loan_date) <= new Date(dateTo));
            }

            this.displayResults(loans);

        } catch (error) {
            console.error('Search error:', error);
            this.showError('Terjadi kesalahan saat mencari peminjaman');
        }
    }

    async filterByStatus() {
        await this.performSearch();
    }

    async filterByDate() {
        await this.performSearch();
    }

    displayResults(loans) {
        // Update loans table dengan hasil pencarian
        const loansTable = this.container.querySelector('.loans-table');
        if (loansTable && window.app) {
            window.app.renderLoansTable(loans, loansTable);
        }
    }

    clearSearch() {
        document.getElementById('loanSearch').value = '';
        document.getElementById('loanStatusFilter').value = 'all';
        document.getElementById('loanDateFrom').value = '';
        document.getElementById('loanDateTo').value = '';
        this.performSearch();
    }

    showError(message) {
        if (window.app) {
            window.app.showMessage(message, 'error');
        }
    }
}

// Additional CSS untuk status badges
const additionalCSS = `
    .status-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .status-badge.available {
        background-color: #d4edda;
        color: #155724;
    }
    
    .status-badge.unavailable {
        background-color: #f8d7da;
        color: #721c24;
    }
    
    .status-badge.on-loan {
        background-color: #fff3cd;
        color: #856404;
    }
    
    .status-badge.returned {
        background-color: #d1ecf1;
        color: #0c5460;
    }
    
    .recent-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    
    .recent-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background-color: var(--menu-hover);
        border-radius: var(--radius-md);
    }
    
    .btn-sm {
        padding: 6px 12px;
        font-size: 0.875rem;
    }
`;

// Inject additional CSS
const style = document.createElement('style');
style.textContent = additionalCSS;
document.head.appendChild(style);

// Initialize app when DOM is loaded - PERBAIKI INI
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing App...');
    try {
        window.app = new DigitalLibraryApp();
        console.log('App instance created successfully');

        // Initialize universal search after app is ready
        setTimeout(() => {
            if (typeof UniversalSearch !== 'undefined') {
                window.universalSearch = new UniversalSearch();
                console.log('Universal Search initialized successfully');
            }
        }, 1000);

    } catch (error) {
        console.error('Error creating app instance:', error);
        // Fallback: show login screen
        document.getElementById('loadingScreen').style.display = 'none';
        document.getElementById('loginScreen').classList.add('active');
    }

    document.addEventListener('click', (e) => {
        const el = e.target.closest && e.target.closest('[data-action="logout"]');
        if (!el) return;
        e.preventDefault();
        try {
            if (window.authService && typeof window.authService.logout === 'function') {
                window.authService.logout();
            }
        } catch (err) {
            console.warn('Logout error:', err);
        }
        if (window.showMessage) window.showMessage('Anda telah logout', 'info');
        setTimeout(() => { window.location.href = 'login.html'; }, 250);
    });
});