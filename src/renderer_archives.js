// Main application controller
class DigitalArchiveApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.pdfViewer = null;
        this.isInitialized = false;

        // Search instances
        this.archiveSearch = null;
        this.visitorSearch = null;
        this.loanSearch = null;

        console.log('🎯 DigitalArchiveApp constructor started');

        // Pre-initialize components dengan error handling
        try {
            this.preInitPDFViewer();
            this.initializeUniversalSearch();
        } catch (error) {
            console.error('Error in pre-initialization:', error);
        }

        // Delay main initialization dengan timeout yang lebih panjang
        setTimeout(() => {
            try {
                this.init();
            } catch (error) {
                console.error('Error in app initialization:', error);
                this.showLogin();
            }
        }, 500); // Increased from 100 to 500ms
    }

    // Tambahkan method ini untuk memastikan semua page elements ada
    ensurePageElements() {
        const pages = ['dashboard', 'archives', 'visitors', 'loans', 'reports', 'settings', 'addArchive'];

        pages.forEach(page => {
            const pageId = `${page}Page`;
            let pageElement = document.getElementById(pageId);

            if (!pageElement) {
                console.log(`Creating missing page element: ${pageId}`);
                pageElement = document.createElement('div');
                pageElement.id = pageId;
                pageElement.className = 'page';
                document.getElementById('contentPages').appendChild(pageElement);
            }
        });
    }

    // Tambahkan method ini untuk debugging
    debugPages() {
        console.log('=== DEBUG PAGES ===');
        const pages = ['dashboard', 'archives', 'visitors', 'loans', 'reports', 'settings'];

        pages.forEach(page => {
            const element = document.getElementById(`${page}Page`);
            console.log(`${page}Page:`, element ? '✅ Found' : '❌ Not found');
        });
    }

    // Panggil di constructor atau init
    // this.debugPages();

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
            case 'archives':
                this.archiveSearch = new archiveSearch(pageElement);
                window.archiveSearch = this.archiveSearch;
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
        this.archiveSearch = null;
        this.visitorSearch = null;
        this.loanSearch = null;

        // Clear global references
        window.archiveSearch = null;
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

            // Pastikan semua element page ada
            this.ensurePageElements();

            // Debug pages
            this.debugPages();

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
        try {
            // Pastikan semua page elements ada sebelum navigasi
            this.ensurePageElements();

            // Update navigation
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });

            // Untuk halaman Tambah Arsip, aktifkan menu archives
            if (page === 'add-archive') {
                const archivesNav = document.querySelector('[data-page="archives"]');
                if (archivesNav) archivesNav.classList.add('active');
            } else {
                const currentNav = document.querySelector(`[data-page="${page}"]`);
                if (currentNav) currentNav.classList.add('active');
            }

            // Update page title
            const titles = {
                'dashboard': 'Dashboard',
                'archives': 'Manajemen Dokumen Tulisan Dinas',
                'add-archive': 'Tambah Tulisan Dinas Baru',
                'visitors': 'Manajemen Pengunjung',
                'loans': 'Manajemen Peminjaman',
                'reports': 'Laporan',
                //'settings': 'Pengaturan'
            };

            const pageTitleElement = document.getElementById('pageTitle');
            if (pageTitleElement) {
                pageTitleElement.textContent = titles[page] || 'Digital Library';
            }

            // Load page content
            await this.loadPage(page);
            this.currentPage = page;

        } catch (error) {
            console.error(`Error navigating to ${page}:`, error);
            this.showMessage(`Gagal navigasi ke halaman ${page}`, 'error');
        }
    }

    async loadPage(page) {
        try {
            console.log(`🔄 Loading page: ${page}`);

            // Pastikan element page ada sebelum digunakan
            this.ensurePageElements();

            // Hide all pages
            document.querySelectorAll('.page').forEach(p => {
                p.classList.remove('active');
            });

            // Show current page
            const pageElement = document.getElementById(`${page}Page`);
            if (pageElement) {
                pageElement.classList.add('active');
                console.log(`✅ Page ${page} found and activated`);
            } else {
                console.error(`❌ Element ${page}Page tidak ditemukan`);
                this.showMessage(`Halaman ${page} tidak ditemukan`, 'error');
                return;
            }

            // Tunggu sebentar untuk memastikan DOM stabil
            await new Promise(resolve => setTimeout(resolve, 300));

            // Load page-specific content TERLEBIH DAHULU
            console.log(`📦 Loading content for: ${page}`);
            switch (page) {
                case 'dashboard':
                    await this.loadDashboard();
                    break;
                case 'archives':
                    await this.loadArchivesPage(); // Grid normal di-load dulu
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
                case 'add-archive':
                    await this.loadAddArchivePage();
                    break;
            }

            // Setelah konten dimuat, baru inisialisasi local search dengan mode PASSIVE
            console.log(`🔍 Initializing PASSIVE search for: ${page}`);
            await this.initializeLocalSearch(page);

        } catch (error) {
            console.error(`❌ Error loading page ${page}:`, error);
            this.showMessage(`Gagal memuat halaman ${page}`, 'error');
        }
    }

    async initializeLocalSearch(page) {
        try {
            console.log(`🔄 Initializing local search for: ${page}`);

            // Clear existing search instances
            this.clearLocalSearch();

            // Tunggu sebentar untuk memastikan DOM fully loaded
            await new Promise(resolve => setTimeout(resolve, 500));

            const pageElement = document.getElementById(`${page}Page`);
            if (!pageElement) {
                console.warn(`❌ Page element ${page}Page not found for local search`);
                // Coba buat element jika tidak ada
                this.ensurePageElements();
                return;
            }

            // Pastikan konten page sudah dimuat sebelum inisialisasi search
            switch (page) {
                case 'archives':
                    await this.initializeArchiveSearch(pageElement);
                    break;
                case 'visitors':
                    await this.initializeVisitorSearch(pageElement);
                    break;
                case 'loans':
                    await this.initializeLoanSearch(pageElement);
                    break;
            }
        } catch (error) {
            console.error(`❌ Error in initializeLocalSearch for ${page}:`, error);
        }
    }

    // Method khusus untuk inisialisasi archive search - PERBAIKAN
    async initializeArchiveSearch(pageElement) {
        try {
            console.log('🔄 Initializing archive search...');

            // Tunggu hingga struktur DOM siap dan grid normal selesai render
            let retryCount = 0;
            const maxRetries = 8; // Tambah retry count

            while (retryCount < maxRetries) {
                const searchContainer = pageElement.querySelector('.archives-controls');
                const gridContainer = pageElement.querySelector('#archivesGridContainer');
                const normalGrid = pageElement.querySelector('.archives-grid');

                // Prioritaskan grid normal yang sudah di-render oleh loadArchivesPage
                if (normalGrid && normalGrid.children.length > 0) {
                    console.log('✅ Normal grid already rendered, search system will be passive');
                    break;
                }

                if (searchContainer || gridContainer) {
                    console.log('✅ Archive search structure found');
                    break;
                }

                console.log(`⏳ Waiting for archive search structure... (${retryCount + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, 400)); // Tambah delay
                retryCount++;
            }

            if (retryCount >= maxRetries) {
                console.warn('⚠️ Archive search structure not found, search system will be passive');
            }

            // Inisialisasi search system TANPA memuat data awal
            // Biarkan grid normal yang menangani render pertama
            this.archiveSearch = new archiveSearch(pageElement);

            // Set flag untuk mencegah load data duplikat
            if (this.archiveSearch) {
                this.archiveSearch.shouldLoadInitialData = false;
            }

            window.archiveSearch = this.archiveSearch;
            console.log('✅ Archive search initialized in PASSIVE mode');

        } catch (error) {
            console.error('❌ Error initializing archive search:', error);
            throw error;
        }
    }

    // Method khusus untuk inisialisasi visitor search
    async initializeVisitorSearch(pageElement) {
        try {
            console.log('🔄 Initializing visitor search...');

            // Tunggu hingga struktur visitor page siap
            await new Promise(resolve => setTimeout(resolve, 300));

            this.visitorSearch = new VisitorSearch(pageElement);
            window.visitorSearch = this.visitorSearch;
            console.log('✅ Visitor search initialized successfully');

        } catch (error) {
            console.error('❌ Error initializing visitor search:', error);
        }
    }

    // Method khusus untuk inisialisasi loan search  
    async initializeLoanSearch(pageElement) {
        try {
            console.log('🔄 Initializing loan search...');

            // Tunggu hingga struktur loan page siap
            await new Promise(resolve => setTimeout(resolve, 300));

            this.loanSearch = new LoanSearch(pageElement);
            window.loanSearch = this.loanSearch;
            console.log('✅ Loan search initialized successfully');

        } catch (error) {
            console.error('❌ Error initializing loan search:', error);
        }
    }

    async loadDashboard() {
        try {
            const stats = await window.dbService.getDashboardStats();
            const recentArchives = await window.dbService.getRecentArchives();
            const categories = await window.dbService.getArchiveCategories();

            // Hitung statistik kategori
            const categoryStats = [];
            let totalArchivesInCategories = 0;

            for (const category of categories) {
                const archivesCount = await window.dbService.query(
                    'SELECT COUNT(*) as count FROM archives WHERE category = ?',
                    [category]
                );
                const count = archivesCount[0].count;
                totalArchivesInCategories += count;

                categoryStats.push({
                    name: category,
                    count: count,
                    percentage: stats.totalArchives > 0 ? ((count / stats.totalArchives) * 100).toFixed(1) : 0
                });
            }

            // Urutkan kategori berdasarkan jumlah arsip (descending)
            categoryStats.sort((a, b) => b.count - a.count);

            const dashboardHTML = `
            <div class="grid grid-2">
                <!-- Total Arsip -->
                <div class="card stat-card">
                    <div class="stat-icon" style="color: var(--primary);">📚</div>
                    <div class="stat-value">${stats.totalArchives}</div>
                    <div class="stat-label">Total Arsip</div>
                </div>
                
                <!-- Total Kategori -->
                <div class="card stat-card">
                    <div class="stat-icon" style="color: var(--secondary);">📊</div>
                    <div class="stat-value">${categories.length}</div>
                    <div class="stat-label">Total Kategori</div>
                </div>
            </div>

            <div class="grid grid-2" style="margin-top: 20px;">
                <!-- Arsip Terbaru -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Arsip Terbaru</h3>
                    </div>
                    <div class="recent-list">
                        ${recentArchives.map(archive => `
                            <div class="recent-item">
                                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                    <div style="flex: 1;">
                                        <strong>${archive.title}</strong>
                                        <div style="font-size: 0.85rem; color: var(--text-gray); margin-top: 4px;">
                                            ${archive.author || 'Penulis tidak diketahui'}
                                        </div>
                                        <div style="font-size: 0.8rem; color: var(--text-light); margin-top: 2px;">
                                            ${archive.year || 'Tahun tidak diketahui'} • ${archive.category || 'Tanpa kategori'}
                                        </div>
                                    </div>
                                    <span class="status-badge ${archive.status === 'Available' ? 'available' : 'unavailable'}" style="margin-left: 10px;">
                                        ${archive.status === 'Available' ? 'Tersedia' : 'Dipinjam'}
                                    </span>
                                </div>
                            </div>
                        `).join('')}
                        
                        ${recentArchives.length === 0 ? `
                            <div class="empty-state-small">
                                <div style="text-align: center; padding: 20px; color: var(--text-gray);">
                                    <div>📚</div>
                                    <div style="margin-top: 8px;">Belum ada arsip</div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <!-- Distribusi Kategori -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Distribusi Kategori</h3>
                        <small class="text-muted">${stats.totalArchives} total arsip</small>
                    </div>
                    <div class="categories-list">
                        ${categoryStats.map(category => `
                            <div class="category-item">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                    <span style="font-weight: 500; flex: 1;">${category.name}</span>
                                    <span style="font-size: 0.85rem; color: var(--text-gray); margin: 0 10px;">
                                        ${category.count} arsip
                                    </span>
                                    <span style="font-size: 0.8rem; color: var(--primary); font-weight: 600; min-width: 45px;">
                                        ${category.percentage}%
                                    </span>
                                </div>
                                <div class="progress-bar" style="height: 6px; background: var(--menu-hover); border-radius: 3px; overflow: hidden;">
                                    <div class="progress-fill" 
                                         style="height: 100%; background: var(--primary); border-radius: 3px; width: ${category.percentage}%"></div>
                                </div>
                            </div>
                        `).join('')}
                        
                        ${categoryStats.length === 0 ? `
                            <div class="empty-state-small">
                                <div style="text-align: center; padding: 20px; color: var(--text-gray);">
                                    <div>📊</div>
                                    <div style="margin-top: 8px;">Belum ada kategori</div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                    
                    <!-- Summary Kategori -->
                    ${categoryStats.length > 0 ? `
                        <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border);">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-gray);">
                                <span>Kategori Terbanyak:</span>
                                <span style="font-weight: 600; color: var(--text);">
                                    ${categoryStats[0].name} (${categoryStats[0].count} arsip)
                                </span>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

            document.getElementById('dashboardPage').innerHTML = dashboardHTML;

        } catch (error) {
            console.error('Error loading dashboard:', error);
            this.showMessage('Gagal memuat dashboard', 'error');
        }
    }

    // Method untuk navigasi ke halaman Tambah Arsip
    showAddArchivePage() {
        this.currentPage = 'add-archive';
        this.loadAddArchivePage();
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

    // Helper method untuk menghitung hari keterlambatan
    calculateDaysOverdue(returnDate) {
        const returnDateObj = new Date(returnDate);
        const today = new Date();
        const diffTime = Math.abs(today - returnDateObj);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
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
        try {
            const institution = document.getElementById('institutionFilter').value;
            const searchInput = document.getElementById('visitorSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';

            let visitors = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                visitors = await window.dbService.query(`
                SELECT * FROM visitors 
                WHERE name LIKE ? OR identity_number LIKE ? OR institution LIKE ?
                OR visit_purpose LIKE ?
                ORDER BY name ASC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                visitors = await window.dbService.getAllVisitors();
            }

            // Apply institution filter
            if (institution !== 'all') {
                if (institution === 'custom') {
                    // Filter untuk institusi selain yang ada di option
                    visitors = visitors.filter(visitor =>
                        !['Umum', 'Sekolah', 'Universitas', 'Perusahaan', 'Pemerintah'].includes(visitor.institution)
                    );
                } else {
                    visitors = visitors.filter(visitor => visitor.institution === institution);
                }
            }

            // Update table display
            this.updateVisitorsTable(visitors);

            // Update info hasil filter
            this.updateFilterInfo('visitors', visitors.length);

        } catch (error) {
            console.error('Error filtering visitors by institution:', error);
            this.showMessage('Gagal memfilter berdasarkan institusi', 'error');
        }
    }

    // Method untuk filter pengunjung berdasarkan tanggal
    async filterVisitorsByDate() {
        try {
            const dateFilter = document.getElementById('visitorDateFilter');
            if (!dateFilter) return;

            const selectedDate = dateFilter.value;
            const searchInput = document.getElementById('visitorSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';
            const institutionFilter = document.getElementById('institutionFilter');
            const institution = institutionFilter ? institutionFilter.value : 'all';

            let visitors = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                visitors = await window.dbService.query(`
                SELECT * FROM visitors 
                WHERE name LIKE ? OR identity_number LIKE ? OR institution LIKE ?
                OR visit_purpose LIKE ?
                ORDER BY name ASC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                visitors = await window.dbService.getAllVisitors();
            }

            // Apply date filter
            if (selectedDate) {
                visitors = visitors.filter(visitor => visitor.visit_date === selectedDate);
            }

            // Apply institution filter
            if (institution !== 'all') {
                if (institution === 'custom') {
                    visitors = visitors.filter(visitor =>
                        !['Umum', 'Sekolah', 'Universitas', 'Perusahaan', 'Pemerintah'].includes(visitor.institution)
                    );
                } else {
                    visitors = visitors.filter(visitor => visitor.institution === institution);
                }
            }

            // Update table display
            this.updateVisitorsTable(visitors);

            // Update info hasil filter
            this.updateFilterInfo('visitors', visitors.length);

        } catch (error) {
            console.error('Error filtering visitors by date:', error);
            this.showMessage('Gagal memfilter berdasarkan tanggal', 'error');
        }
    }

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
                <div class="archives-stats">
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
                <div class="archives-controls">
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

                    <button class="btn btn-success" onclick="app.showQuickBorrowModal()">
                        📋 Pinjam Cepat
                    </button>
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

    // Method untuk memuat halaman Tambah Arsip
    async loadAddArchivePage() {
        // Sembunyikan semua halaman
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Buat halaman Tambah Arsip jika belum ada
        let addArchivePage = document.getElementById('addArchivePage');
        if (!addArchivePage) {
            addArchivePage = document.createElement('div');
            addArchivePage.id = 'addArchivePage';
            addArchivePage.className = 'page';
            document.getElementById('contentPages').appendChild(addArchivePage);
        }

        // Dapatkan kategori yang sudah ada
        const existingCategories = await window.dbService.getArchiveCategories();

        const addArchiveHTML = `
            <div class="card">
                <div class="card-header">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <button class="btn btn-icon" onclick="app.navigateTo('archives')" 
                                style="background: var(--menu-hover); border: none;">
                            ←
                        </button>
                        <div>
                            <h3 class="card-title">Tambah Tulisan Dinas Baru</h3>
                            <p class="text-muted" style="margin: 0;">Isi informasi arsip yang akan ditambahkan</p>
                        </div>
                    </div>
                </div>
                
                <form id="addArchiveForm" class="archive-form">
                    <div class="form-section">
                        <h4>Informasi Dasar Tulisan Dinas</h4>
                        
                        <div class="form-row">
                            <div class="form-group full-width">
                                <label for="archiveTitle">Judul Tulisan Dinas <span class="required">*</span></label>
                                <input type="text" id="archiveTitle" name="title" required
                                    placeholder="Masukkan judul tulisan dinas">
                                <div class="error-message" id="titleError"></div>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archivePublisher">Instansi Pengguna Materi (IPN)</label>
                                <input type="text" id="archivePublisher" name="publisher" 
                                    placeholder="Nama instansi pengguna materi">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archiveYear">Tahun Terbit</label>
                                <input type="number" id="archiveYear" name="year" 
                                    min="1900" max="${new Date().getFullYear()}"
                                    placeholder="${new Date().getFullYear()}">
                            </div>
                            <div class="form-group">
                                <label for="archivePages">Jumlah Halaman</label>
                                <input type="number" id="archivePages" name="pages" 
                                    min="1" placeholder="0">
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h4>Kategori dan Klasifikasi</h4>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archiveCategory">Kategori</label>
                                <select id="archiveCategory" name="category" onchange="app.toggleCustomCategory()">
                                    <option value="">Pilih Kategori</option>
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
                                <label for="archiveStatus">Status</label>
                                <select id="archiveStatus" name="status">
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
                            <label for="archiveISBN">
                                Kode Tulisan Dinas <span class="required">*</span>
                                <span class="info-icon" data-tooltip="Kode ini dapat berupa ISBN, ISSN, kode inventaris, atau nomor identifikasi unik lainnya yang mewakili arsip atau buku">
                                    ℹ
                                </span>
                            </label>
                            <input type="text" id="archiveISBN" name="isbn" 
                                placeholder="Contoh: 978-623-123-456-7, ART-2024-001, INV/2024/B/123">
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h4>Deskripsi Tulisan Dinas</h4>
                        
                        <div class="form-group full-width">
                            <label for="archiveSynopsis">Deskripsi</label>
                            <textarea id="archiveSynopsis" name="synopsis" rows="6" 
                                    placeholder="Tulis sinopsis atau deskripsi tulisan dinas..."></textarea>
                            <div class="char-counter">
                                <span id="synopsisCounter">0</span>/1000 karakter
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h4>File dan Media</h4>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archiveCover">Cover Tulisan Dinas</label>
                                <div class="file-upload">
                                    <input type="file" id="archiveCover" name="cover" accept="image/*" 
                                        onchange="app.previewCover(event)">
                                    <label for="archiveCover" class="file-upload-label">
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
                                <label for="archivePDF">File Tulisan Dinas (PDF)</label>
                                <div class="file-upload">
                                    <input type="file" id="archivePDF" name="pdf" accept=".pdf">
                                    <label for="archivePDF" class="file-upload-label">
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
                        <button type="button" class="btn btn-secondary" onclick="app.navigateTo('archives')">
                            Batal
                        </button>
                        <button type="submit" class="btn btn-primary" id="submitArchiveBtn">
                            Simpan Arsip
                        </button>
                    </div>
                </form>
            </div>
        `;

        addArchivePage.innerHTML = addArchiveHTML;
        addArchivePage.classList.add('active');

        // Update judul halaman
        document.getElementById('pageTitle').textContent = 'Manajemen Dokumen Tulisan Dinas';

        // Setup form event listeners
        this.setupAddArchiveForm();
    }

    // Setup form event listeners
    setupAddArchiveForm() {
        const form = document.getElementById('addArchiveForm');
        const synopsisTextarea = document.getElementById('archiveSynopsis');
        const submitBtn = document.getElementById('submitArchiveBtn');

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
        const pdfInput = document.getElementById('archivePDF');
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
            await this.saveNewArchive();
        });

        // Real-time validation
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.addEventListener('blur', () => this.validateArchiveField(field));
            field.addEventListener('input', () => this.clearArchiveFieldError(field));
        });
    }

    // Method untuk toggle kategori custom
    toggleCustomCategory() {
        const categorySelect = document.getElementById('archiveCategory');
        const customCategoryRow = document.getElementById('customCategoryRow');

        if (categorySelect.value === 'custom') {
            customCategoryRow.style.display = 'flex';
        } else {
            customCategoryRow.style.display = 'none';
        }
    }

    // Method untuk memilih kategori dari tag
    selectCategory(category) {
        const categorySelect = document.getElementById('archiveCategory');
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
        const coverInput = document.getElementById('archiveCover');

        if (preview) {
            preview.style.display = 'none';
        }
        if (coverInput) {
            coverInput.value = '';
        }
    }

    // Validasi field buku
    validateArchiveField(field) {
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
    clearArchiveFieldError(field) {
        const errorElement = document.getElementById(field.id + 'Error');

        if (errorElement) {
            errorElement.textContent = '';
        }
        field.classList.remove('error');
    }

    // Method untuk menyimpan buku baru - VERSI DIPERBAIKI
    async saveNewArchive() {
        const form = document.getElementById('addArchiveForm');
        const submitBtn = document.getElementById('submitArchiveBtn');

        if (!form) {
            console.error('❌ Form tidak ditemukan');
            return;
        }

        // Validasi form - HANYA field yang benar-benar ada
        const title = document.getElementById('archiveTitle')?.value.trim();

        // PERBAIKAN: Hapus validasi author karena field-nya tidak ada di form
        // const author = document.getElementById('archiveAuthor')?.value.trim();

        if (!title) {
            this.showMessage('Judul buku harus diisi', 'error');
            this.validateArchiveField(document.getElementById('archiveTitle'));
            return;
        }

        // PERBAIKAN: Hapus validasi author yang menyebabkan error
        // if (!author) {
        //     this.showMessage('Pengarang buku harus diisi', 'error');
        //     this.validateArchiveField(document.getElementById('archiveAuthor'));
        //     return;
        // }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            // Kumpulkan data form dengan null-safe operator
            const title = document.getElementById('archiveTitle')?.value.trim() || '';
            // PERBAIKAN: Set author sebagai string kosong karena field tidak ada
            const author = ''; // Field author tidak ada di form
            const publisher = document.getElementById('archivePublisher')?.value.trim() || '';
            const year = document.getElementById('archiveYear')?.value;
            const pages = document.getElementById('archivePages')?.value;
            const isbn = document.getElementById('archiveISBN')?.value.trim() || '';
            const status = document.getElementById('archiveStatus')?.value || 'Available';
            const synopsis = document.getElementById('archiveSynopsis')?.value.trim() || '';

            // Handle kategori dengan pengecekan null
            let category = document.getElementById('archiveCategory')?.value || '';
            if (category === 'custom') {
                category = document.getElementById('customCategory')?.value.trim() || '';
                if (!category) {
                    this.showMessage('Harap isi kategori baru', 'error');
                    return;
                }
            }

            // Handle file uploads dengan error handling yang better
            let coverPath = null;
            let pdfPath = null;

            const coverFile = document.getElementById('archiveCover')?.files[0];
            const pdfFile = document.getElementById('archivePDF')?.files[0];

            if (coverFile) {
                try {
                    const arrayBuffer = await coverFile.arrayBuffer();
                    const fileName = `cover_${Date.now()}_${coverFile.name}`;
                    coverPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'covers');
                    console.log('✅ Cover saved to:', coverPath);
                } catch (error) {
                    console.error('❌ Error saving cover:', error);
                    this.showMessage('Gagal menyimpan cover: ' + error.message, 'error');
                    // Lanjutkan tanpa cover
                }
            }

            if (pdfFile) {
                try {
                    const arrayBuffer = await pdfFile.arrayBuffer();
                    const fileName = `archive_${Date.now()}_${pdfFile.name}`;
                    pdfPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'pdfs');
                    console.log('✅ PDF saved to:', pdfPath);
                } catch (error) {
                    console.error('❌ Error saving PDF:', error);
                    this.showMessage('Gagal menyimpan file PDF: ' + error.message, 'error');
                    // Tetap lanjutkan proses tanpa PDF
                }
            }

            // Siapkan data buku
            const archiveData = {
                title: title,
                author: author, // Akan kosong karena field tidak ada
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

            console.log('📦 Data yang akan disimpan:', archiveData);

            // Simpan ke database
            const result = await window.dbService.createArchive(archiveData);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil ditambahkan!', 'success');

                // Kembali ke halaman manajemen tulisan dinas secara otomatis
                setTimeout(() => {
                    this.navigateTo('archives');
                }, 1000);

            } else {
                this.showMessage('Gagal menambahkan buku', 'error');
            }

        } catch (error) {
            console.error('❌ Error saving archive:', error);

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

    async loadArchivesPage() {
        try {
            console.log('🔄 Loading archives page...');

            const archivesPageElement = document.getElementById('archivesPage');
            if (!archivesPageElement) {
                console.error('❌ Element archivesPage tidak ditemukan di DOM');
                this.ensurePageElements();
                return;
            }

            // Tampilkan loading state
            archivesPageElement.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Manajemen Dokumen Tulisan Dinas</h3>
                </div>
                <div style="text-align: center; padding: 40px;">
                    <div class="loading-spinner"></div>
                    <p>Memuat data tulisan dinas...</p>
                </div>
            </div>
        `;

            // Tunggu sebentar untuk memastikan DOM siap
            await new Promise(resolve => setTimeout(resolve, 100));

            const archives = await window.dbService.getAllArchives();
            const categories = await window.dbService.getArchiveCategories();
            const stats = await window.dbService.getDashboardStats();

            console.log(`📚 Loaded ${archives.length} archives`);

            // Pastikan element masih ada sebelum mengisi content
            const currentArchivesPageElement = document.getElementById('archivesPage');
            if (!currentArchivesPageElement) {
                console.error('❌ Element archivesPage hilang selama loading');
                return;
            }

            const archivesHTML = `
        <div class="card">
            <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                <h3 class="card-title">Manajemen Dokumen Tulisan Dinas</h3>
                <button class="btn btn-primary" onclick="app.showAddArchivePage()">
                    <span style="margin-right: 8px;">+</span> Tambah Tulisan Dinas
                </button>
            </div>
            
            <!-- Filter dan Search - TANPA STATUS FILTER -->
            <div class="archives-controls">
                <div class="search-container" style="flex: 1; min-width: 300px;">
                    <input type="text" id="archiveSearch" placeholder="Cari judul, pengarang, atau kategori..." 
                        style="flex: 1;">
                    <button class="btn btn-primary" id="archiveSearchBtn">🔍</button>
                </div>
                
                <select id="categoryFilter">
                    <option value="all">Semua Kategori</option>
                    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                </select>
                
                <select id="sortFilter">
                    <option value="newest">Terbaru</option>
                    <option value="oldest">Terlama</option>
                    <option value="title_asc">Judul A-Z</option>
                    <option value="title_desc">Judul Z-A</option>
                </select>
            </div>
            
            <!-- Info statistik -->
            <div class="archives-stats">
                <div class="stat-item">
                    <span class="stat-number">${stats.totalArchives}</span>
                    <span class="stat-label">Total Tulisan Dinas</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${categories.length}</span>
                    <span class="stat-label">Kategori</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number" style="color: ${stats.availableArchives === 0 ? 'var(--warning)' : 'inherit'}">
                        ${stats.availableArchives}
                    </span>
                    <span class="stat-label">Tersedia</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${stats.activeLoans}</span>
                    <span class="stat-label">Dipinjam</span>
                </div>
            </div>
            
            <!-- Grid Arsip -->
            <div id="archivesGrid" class="archives-grid">
                ${this.generateArchivesGrid(archives)}
            </div>
            
            ${archives.length === 0 ? `
                <div class="empty-state">
                    <div style="text-align: center; padding: 40px;">
                        <div style="font-size: 48px; margin-bottom: 16px;">📚</div>
                        <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada tulisan dinas</h3>
                        <p style="color: var(--text-gray); margin-bottom: 20px;">Tambahkan tulisan dinas pertama Anda untuk memulai</p>
                        <button class="btn btn-primary" onclick="app.showAddArchivePage()">Tambah Tulisan Dinas Pertama</button>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

            currentArchivesPageElement.innerHTML = archivesHTML;

            // Setup event listeners untuk grid normal
            this.setupArchiveEventListeners();
            console.log('✅ Archives page loaded successfully with NORMAL grid');

        } catch (error) {
            console.error('❌ Error loading archives page:', error);
            // Error handling tetap sama...
        }
    }

    // Method untuk generate grid buku - Pastikan menggunakan class yang benar
    generateArchivesGrid(archives) {
        if (archives.length === 0) {
            return '<div class="empty-state">Tidak ada buku yang ditemukan</div>';
        }

        return `
    <div class="archives-grid-container">
        ${archives.map(archive => `
            <div class="archive-card" data-archive-id="${archive.id}">
                <div class="archive-cover">
                    ${archive.cover_image ?
                `<img src="${archive.cover_image}" alt="${archive.title}" 
                                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                                style="width: 100%; height: 100%; object-fit: cover;">` :
                `<div class="archive-cover-placeholder">📖</div>`
            }
                    <div class="archive-status ${archive.status === 'Available' ? 'available' : 'unavailable'}">
                        ${archive.status === 'Available' ? 'Tersedia' : 'Dipinjam'}
                    </div>
                </div>
                
                <div class="archive-info">
                    <h4 class="archive-title" title="${archive.title}">${archive.title}</h4>
                    <p class="archive-author">${archive.author || 'Tidak diketahui'}</p>
                    <p class="archive-meta">
                        ${archive.year ? `Tahun: ${archive.year}` : ''}
                        ${archive.pages ? ` | ${archive.pages} halaman` : ''}
                    </p>
                    <div class="archive-category">${archive.category || 'Umum'}</div>
                    
                    <div class="archive-actions">
                        ${archive.pdf_file ? `
                            <button class="btn btn-sm btn-success" onclick="app.readArchive(${archive.id})" 
                                    title="Baca Arsip">
                                📖 Baca
                            </button>
                        ` : ''}
                        
                        ${archive.status === 'Available' ? `
                        ` : `
                            <button class="btn btn-sm btn-secondary" disabled title="Buku Sedang Dipinjam">
                                ❌ Dipinjam
                            </button>
                        `}

                             <button class="btn btn-success" onclick="app.borrowArchive(${archive.id})">
                                📋 Pinjam
                            </button>
                        
                            <button class="btn btn-sm btn-info" onclick="app.viewArchiveDetail(${archive.id})">
                                👁️ Detail
                            </button>
                    
                            <button class="btn btn-sm btn-warning" onclick="app.editArchive(${archive.id})">
                                ✏️ Edit
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.deleteArchive(${archive.id})">
                                🗑️ Hapus
                            </button>
                    </div>
                </div>
            </div>
        `).join('')}
    </div>
    `;
    }

    // Method untuk melihat detail buku
    viewArchiveDetail(archiveId) {
        // Implementasi view archive detail
        console.log('View archive detail:', archiveId);
        this.showArchiveDetailModal(archiveId);
    }


    // Modal detail buku
    async showArchiveDetailModal(archiveId) {
        try {
            const archive = await window.dbService.getArchiveById(archiveId);
            if (!archive) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            const modalHTML = `
                <div class="modal" id="archiveDetailModal">
                    <div class="modal-content" style="max-width: 800px;">
                        <div class="modal-header">
                            <h3 class="modal-title">Detail Buku</h3>
                            <button type="button" class="btn btn-icon" onclick="app.closeModal('archiveDetailModal')">✕</button>
                        </div>
                        
                        <div class="archive-detail">
                            <div class="archive-detail-left">
                                <div class="archive-cover-large">
                                    ${archive.cover_image ?
                    `<img src="${archive.cover_image}" alt="${archive.title}">` :
                    `<div class="archive-cover-placeholder-large">📖</div>`
                }
                                </div>
                                
                                ${archive.pdf_file ? `
                                    <button class="btn btn-primary" style="width: 100%; margin-top: 15px;" 
                                            onclick="app.readArchive(${archive.id})">
                                        📖 Baca Arsip
                                    </button>
                                ` : ''}
                            </div>
                            
                            <div class="archive-detail-right">
                                <h2>${archive.title}</h2>
                                <div class="archive-detail-info">
                                    <div class="detail-row">
                                        <label>Pengarang:</label>
                                        <span>${archive.author || 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Penerbit:</label>
                                        <span>${archive.publisher || 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Tahun Terbit:</label>
                                        <span>${archive.year || 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Jumlah Halaman:</label>
                                        <span>${archive.pages ? `${archive.pages} halaman` : 'Tidak diketahui'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Kategori:</label>
                                        <span>${archive.category || 'Umum'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>ISBN:</label>
                                        <span>${archive.isbn || 'Tidak ada'}</span>
                                    </div>
                                    <div class="detail-row">
                                        <label>Status:</label>
                                        <span class="status-badge ${archive.status === 'Available' ? 'available' : 'unavailable'}">
                                            ${archive.status === 'Available' ? 'Tersedia' : 'Tidak Tersedia'}
                                        </span>
                                    </div>
                                </div>
                                
                                <div class="archive-synopsis">
                                    <h4>Sinopsis</h4>
                                    <p>${archive.synopsis || 'Tidak ada sinopsis.'}</p>
                                </div>
                                
                                <div class="archive-actions-detail">
                                    ${archive.status === 'Available' ? `
                                    ` : ''}
                                    
                                    ${window.authService.isAdmin() ? `
                                        <button class="btn btn-warning" onclick="app.editArchive(${archive.id})">
                                            ✏️ Edit
                                        </button>
                                        <button class="btn btn-danger" onclick="app.deleteArchive(${archive.id})">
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
            console.error('Error loading archive detail:', error);
            this.showMessage('Gagal memuat detail buku', 'error');
        }
    }

    async searchArchives() {
        try {
            const searchInput = document.getElementById('archiveSearch');
            if (!searchInput) {
                console.error('❌ archiveSearch element not found');
                return;
            }

            const keyword = searchInput.value;
            const categoryFilter = document.getElementById('categoryFilter');

            let archives = [];

            if (keyword && keyword.trim() !== '') {
                // Search in database
                archives = await window.dbService.query(`
                SELECT * FROM archives 
                WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
                OR category LIKE ? OR isbn LIKE ?
                ORDER BY title ASC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                // If no keyword, get all archives
                archives = await window.dbService.getAllArchives();
            }

            // Apply category filter only
            if (categoryFilter && categoryFilter.value !== 'all') {
                archives = archives.filter(archive => archive.category === categoryFilter.value);
            }

            // Update display
            const archivesGrid = document.getElementById('archivesGrid');
            if (archivesGrid) {
                archivesGrid.innerHTML = this.generateArchivesGrid(archives);
            }

            console.log(`✅ Archive search completed: ${archives.length} results found`);
            this.updateFilterInfo('archives', archives.length);

        } catch (error) {
            console.error('❌ Error in searchArchives:', error);
            this.showMessage('Gagal melakukan pencarian buku', 'error');
        }
    }

    async sortArchives() {
        try {
            const sortFilter = document.getElementById('sortFilter');
            if (!sortFilter) {
                console.error('❌ sortFilter element not found');
                return;
            }

            const sortBy = sortFilter.value;
            const categoryFilter = document.getElementById('categoryFilter');
            const searchInput = document.getElementById('archiveSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';

            let archives = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                archives = await window.dbService.searchArchives(keyword);
            } else {
                archives = await window.dbService.getAllArchives();
            }

            // Apply category filter only
            if (categoryFilter && categoryFilter.value !== 'all') {
                archives = archives.filter(archive => archive.category === categoryFilter.value);
            }

            // Apply sorting
            switch (sortBy) {
                case 'newest':
                    archives.sort((a, b) => new Date(b.created_at || b.id) - new Date(a.created_at || a.id));
                    break;
                case 'oldest':
                    archives.sort((a, b) => new Date(a.created_at || a.id) - new Date(b.created_at || b.id));
                    break;
                case 'title_asc':
                    archives.sort((a, b) => a.title.localeCompare(b.title));
                    break;
                case 'title_desc':
                    archives.sort((a, b) => b.title.localeCompare(a.title));
                    break;
                case 'author_asc':
                    archives.sort((a, b) => (a.author || '').localeCompare(b.author || ''));
                    break;
                case 'author_desc':
                    archives.sort((a, b) => (b.author || '').localeCompare(a.author || ''));
                    break;
            }

            const archivesGrid = document.getElementById('archivesGrid');
            if (archivesGrid) {
                archivesGrid.innerHTML = this.generateArchivesGrid(archives);
            }

            // Update info hasil filter
            this.updateFilterInfo('archives', archives.length);

        } catch (error) {
            console.error('❌ Error sorting archives:', error);
            this.showMessage('Gagal mengurutkan buku', 'error');
        }
    }

    // Placeholder methods untuk fungsi lainnya

    // Method untuk membaca arsip
    async readArchive(archiveId) {
        try {
            console.log('📖 Attempting to read ARCHIVE:', archiveId);

            // Pastikan ini adalah arsip, bukan buku
            const archive = await window.dbService.getArchiveById(archiveId);
            if (!archive) {
                throw new Error('Arsip tidak ditemukan');
            }

            // Validasi: pastikan item ada di tabel archives
            const isValidArchive = await window.dbService.get(
                'SELECT id FROM archives WHERE id = ?',
                [archiveId]
            );

            if (!isValidArchive) {
                throw new Error('Item ini bukan arsip yang valid');
            }

            if (!archive.pdf_file) {
                throw new Error('Arsip ini tidak memiliki file PDF');
            }

            // Gunakan PDF Viewer dengan type 'archive'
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

            console.log('✅ Opening ARCHIVE PDF:', archive.title);
            await pdfViewer.openPDF(archiveId, 'archive');

        } catch (error) {
            console.error('❌ Error reading archive:', error);
            this.showMessage('Gagal membuka PDF arsip: ' + error.message, 'error');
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
    borrowArchive(archiveId) {
        this.showMessage(`Meminjam buku ID: ${archiveId} - Fitur peminjaman akan diimplementasikan`, 'info');
    }

    editArchive(archiveId) {
        this.showMessage(`Edit buku ID: ${archiveId} - Fitur edit akan diimplementasikan`, 'info');
    }

    // Method untuk menghapus arsip - VERSI DIPERBAIKI DENGAN HANDLING DATABASE
    async deleteArchive(archiveId) {
        if (!window.authService.isArchiveAdmin()) {
            this.showMessage('Hanya administrator yang dapat menghapus arsip', 'error');
            return;
        }

        if (!confirm('Apakah Anda yakin ingin menghapus arsip ini? Tindakan ini tidak dapat dibatalkan.')) {
            return;
        }

        try {
            console.log('🗑️ Attempting to delete archive:', archiveId);

            // 1. Cek apakah arsip ada
            const archive = await window.dbService.getArchiveById(archiveId);
            if (!archive) {
                this.showMessage('Arsip tidak ditemukan', 'error');
                return;
            }

            // 2. Cek apakah arsip sedang dipinjam - DENGAN HANDLING ERROR
            let activeLoans;
            try {
                // Coba dengan archive_id terlebih dahulu
                activeLoans = await window.dbService.query(
                    'SELECT COUNT(*) as count FROM loans WHERE archive_id = ? AND status = "On Loan"',
                    [archiveId]
                );
            } catch (error) {
                console.log('⚠️ archive_id not found, trying book_id...');
                // Jika archive_id tidak ada, coba dengan book_id
                try {
                    activeLoans = await window.dbService.query(
                        'SELECT COUNT(*) as count FROM loans WHERE book_id = ? AND status = "On Loan"',
                        [archiveId]
                    );
                } catch (secondError) {
                    console.log('⚠️ book_id also not found, checking table structure...');
                    // Jika kedua kolom tidak ada, asumsikan tidak ada peminjaman aktif
                    activeLoans = [{ count: 0 }];
                }
            }

            // PERBAIKAN: Handle jika activeLoans undefined atau tidak memiliki struktur yang diharapkan
            const loanCount = activeLoans && activeLoans[0] ? activeLoans[0].count : 0;

            if (loanCount > 0) {
                this.showMessage('Arsip tidak dapat dihapus karena sedang dipinjam', 'error');
                return;
            }

            // 3. Hapus file terkait jika ada
            if (archive.cover_image) {
                try {
                    await window.electronAPI.deleteFile(archive.cover_image);
                    console.log('✅ Cover image deleted:', archive.cover_image);
                } catch (error) {
                    console.warn('⚠️ Could not delete cover image:', error);
                }
            }

            if (archive.pdf_file) {
                try {
                    await window.electronAPI.deleteFile(archive.pdf_file);
                    console.log('✅ PDF file deleted:', archive.pdf_file);
                } catch (error) {
                    console.warn('⚠️ Could not delete PDF file:', error);
                }
            }

            // 4. Hapus data terkait di loans table terlebih dahulu (jika ada)
            try {
                // Hapus riwayat peminjaman yang terkait dengan arsip ini
                await window.dbService.query('DELETE FROM loans WHERE archive_id = ?', [archiveId]);
            } catch (error) {
                console.log('⚠️ No loans with archive_id, trying book_id...');
                try {
                    await window.dbService.query('DELETE FROM loans WHERE book_id = ?', [archiveId]);
                } catch (secondError) {
                    console.log('⚠️ No loans to delete for this archive');
                }
            }

            // 5. Hapus dari database
            const result = await window.dbService.deleteArchive(archiveId);

            if (result && result.changes > 0) {
                this.showMessage('Arsip berhasil dihapus!', 'success');
                console.log('✅ Archive deleted successfully');

                // 6. Refresh halaman yang sesuai
                if (this.currentPage === 'archives') {
                    await this.loadArchivesPage();
                } else if (this.currentPage === 'dashboard') {
                    await this.loadDashboard();
                }

                // 7. Tutup modal detail jika terbuka
                this.closeModal('archiveDetailModal');

            } else {
                this.showMessage('Gagal menghapus arsip', 'error');
            }

        } catch (error) {
            console.error('❌ Error deleting archive:', error);

            if (error.message && error.message.includes('FOREIGN KEY constraint failed')) {
                this.showMessage('Tidak dapat menghapus arsip karena terdapat riwayat peminjaman terkait', 'error');
            } else if (error.message && error.message.includes('no such column')) {
                this.showMessage('Terjadi kesalahan struktur database. Silakan hubungi administrator.', 'error');
            } else {
                this.showMessage('Terjadi kesalahan saat menghapus arsip: ' + error.message, 'error');
            }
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
                <div class="archives-stats">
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
                <div class="archives-controls">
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

                    <!-- Tambahkan filter tanggal -->
                    <input type="date" id="visitorDateFilter" onchange="app.filterVisitorsByDate()" 
                        placeholder="Filter Tanggal">

                    <button class="btn btn-success" onclick="app.showQuickBorrowModal()">
                        📋 Pinjam Cepat
                    </button>

                    <!-- Tombol reset filter -->
                    <button class="btn btn-outline" onclick="app.resetVisitorFilters()" 
                        style="border: 1px solid var(--danger); color: var(--danger);">
                        🔄 Reset
                    </button>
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
            <div class="archives-stats">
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
            <div class="archives-controls">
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

                <div style="display: flex; gap: 10px;">
                    <input type="date" id="loanDateFrom" placeholder="Dari Tanggal" 
                        onchange="app.filterLoansByDate()" style="min-width: 140px;">
                    <input type="date" id="loanDateTo" placeholder="Sampai Tanggal" 
                        onchange="app.filterLoansByDate()" style="min-width: 140px;">
                </div>

                <button class="btn btn-success" onclick="app.showQuickReturnModal()">
                    🔄 Pengembalian Cepat
                </button>

                <!-- Tombol reset filter -->
                <button class="btn btn-outline" onclick="app.resetLoanFilters()" 
                    style="border: 1px solid var(--danger); color: var(--danger);">
                    🔄 Reset
                </button>
            </div>

            <!-- Overdue Warning -->
            ${overdueLoans.length > 0 ? `
                <div class="alert alert-warning" style="background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 12px; border-radius: var(--radius-md); margin-bottom: 20px;">
                    <strong>⚠️ Peringatan:</strong> Ada ${overdueLoans.length} buku yang belum dikembalikan melewati batas waktu.
                    <button class="btn btn-sm btn-outline" onclick="app.viewOverdueLoans()" style="margin-left: 10px;">
                        Lihat Detail
                    </button>
                </div>
            ` : ''}
            
            <!-- Tabel Peminjaman -->
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Buku</th>
                            <th>Pengarang</th>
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
                                        <strong>${loan.item_title || 'Tidak ada judul'}</strong>
                                        ${loan.item_type ? `<br><small class="item-type-badge">${loan.item_type}</small>` : ''}
                                    </td>
                                    <td>${loan.author || '-'}</td>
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
                                                <button class="btn btn-sm btn-success" onclick="app.returnArchive(${loan.id})" title="Kembalikan">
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

            const loansPageElement = document.getElementById('loansPage');
            if (loansPageElement) {
                loansPageElement.innerHTML = loansHTML;
            } else {
                console.error('Element loansPage tidak ditemukan');
            }

        } catch (error) {
            console.error('Error loading loans page:', error);
            this.showMessage('Gagal memuat data peminjaman', 'error');
        }
    }

    // Method untuk reset filter pengunjung
    resetVisitorFilters() {
        const searchInput = document.getElementById('visitorSearch');
        const institutionFilter = document.getElementById('institutionFilter');
        const dateFilter = document.getElementById('visitorDateFilter');

        if (searchInput) searchInput.value = '';
        if (institutionFilter) institutionFilter.value = 'all';
        if (dateFilter) dateFilter.value = '';

        this.filterVisitorsByInstitution();
    }

    // Method untuk reset filter arsip
    resetArchiveFilters() {
        try {
            const searchInput = document.getElementById('archiveSearch');
            const categoryFilter = document.getElementById('categoryFilter');
            const statusFilter = document.getElementById('statusFilter');
            const sortFilter = document.getElementById('sortFilter');

            if (searchInput) searchInput.value = '';
            if (categoryFilter) categoryFilter.value = 'all';
            if (statusFilter) statusFilter.value = 'all';
            if (sortFilter) sortFilter.value = 'newest';

            // Load semua data tanpa filter
            this.loadArchivesPage();

            this.showMessage('Filter berhasil direset', 'success');

        } catch (error) {
            console.error('Error resetting archive filters:', error);
            this.showMessage('Gagal mereset filter', 'error');
        }
    }

    async loadReportsPage() {
        try {
            const archives = await window.dbService.getAllArchives();
            const visitors = await window.dbService.getAllVisitors();
            const loans = await window.dbService.getAllLoans();
            const categoryCount = await this.getCategoryCount();

            const reportsHTML = `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Laporan Tulisan Dinas</h3>
            </div>
            
            <!-- Quick Stats dengan layout rata kiri-kanan -->
            <div class="stats-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 15px; background: var(--menu-hover); border-radius: var(--radius-md);">
                <div class="stat-item-left" style="text-align: left;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 1.5rem;">📚</span>
                        <div>
                            <div style="font-size: 1.8rem; font-weight: bold; color: var(--primary);">${archives.length}</div>
                            <div style="font-size: 0.9rem; color: var(--text-gray);">Total Arsip</div>
                        </div>
                    </div>
                </div>
                <div class="stat-item-right" style="text-align: right;">
                    <div style="display: flex; align-items: center; gap: 10px; justify-content: flex-end;">
                        <div>
                            <div style="font-size: 1.8rem; font-weight: bold; color: var(--secondary);">${categoryCount}</div>
                            <div style="font-size: 0.9rem; color: var(--text-gray);">Total Kategori</div>
                        </div>
                        <span style="font-size: 1.5rem;">📊</span>
                    </div>
                </div>
            </div>
            
            <!-- Report Options -->
            <div class="grid grid-2" style="margin-bottom: 20px; gap: 15px;">
                <button class="btn btn-primary" onclick="app.generateArchiveReport()">
                    📚 Laporan Tulisan Dinas Tersedia
                </button>
                <button class="btn btn-primary" onclick="app.generateCategoryReport()">
                    📊 Laporan Kategori Tulisan Dinas Tersedia
                </button>
            </div>
            
            <!-- Report Output -->
            <div class="report-output">
                <div class="card">
                    <div class="card-header">
                        <h4 class="card-title">Preview Laporan</h4>
                        <div class="report-actions">
                            <button class="btn btn-sm btn-success" onclick="app.exportReportToPDF()">
                                📄 Export ke PDF
                            </button>
                            <button class="btn btn-sm btn-primary" onclick="app.printReport()">
                                🖨️ Cetak Laporan
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.clearReport()">
                                🗑️ Hapus Laporan
                            </button>
                        </div>
                    </div>
                    <pre id="reportOutput" style="background: #f8f9fa; padding: 20px; border-radius: 5px; white-space: pre-wrap; font-family: 'Courier New', monospace; max-height: 400px; overflow-y: auto;"></pre>
                </div>
            </div>
        </div>
    `;

            const reportsPageElement = document.getElementById('reportsPage');
            if (reportsPageElement) {
                reportsPageElement.innerHTML = reportsHTML;
            } else {
                console.error('Element reportsPage tidak ditemukan');
            }

        } catch (error) {
            console.error('Error loading reports page:', error);
            this.showMessage('Gagal memuat halaman laporan', 'error');
        }
    }

    /**
     * Helper method untuk mendapatkan jumlah kategori
     */
    async getCategoryCount() {
        try {
            const categories = await window.dbService.getArchiveCategories();
            return categories.length;
        } catch (error) {
            console.error('Error getting category count:', error);
            return 0;
        }
    }

    showAddArchiveModal() {
        const modalHTML = `
            <div class="modal" id="addArchiveModal">
                <div class="modal-content" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3 class="modal-title">Tambah Tulisan Dinas Baru</h3>
                        <button type="button" class="btn btn-icon" onclick="app.closeModal('addArchiveModal')">✕</button>
                    </div>
                    
                    <form id="addArchiveForm" enctype="multipart/form-data">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archiveTitle">Judul Buku *</label>
                                <input type="text" id="archiveTitle" name="title" required>
                            </div>
                            <div class="form-group">
                                <label for="archiveAuthor">Pengarang</label>
                                <input type="text" id="archiveAuthor" name="author">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archivePublisher">Penerbit</label>
                                <input type="text" id="archivePublisher" name="publisher">
                            </div>
                            <div class="form-group">
                                <label for="archiveYear">Tahun Terbit</label>
                                <input type="number" id="archiveYear" name="year" min="1900" max="2030">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archivePages">Jumlah Halaman</label>
                                <input type="number" id="archivePages" name="pages" min="1">
                            </div>
                            <div class="form-group">
                                <label for="archiveCategory">Kategori</label>
                                <select id="archiveCategory" name="category">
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
                                <label for="archiveISBN">ISBN</label>
                                <input type="text" id="archiveISBN" name="isbn">
                            </div>
                            <div class="form-group">
                                <label for="archiveStatus">Status</label>
                                <select id="archiveStatus" name="status">
                                    <option value="Available">Tersedia</option>
                                    <option value="Not Available">Tidak Tersedia</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="archiveSynopsis">Sinopsis</label>
                            <textarea id="archiveSynopsis" name="synopsis" rows="4" placeholder="Tulis sinopsis buku..."></textarea>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="archiveCover">Cover Buku (Gambar)</label>
                                <input type="file" id="archiveCover" name="cover" accept="image/*">
                                <small class="text-muted">Format: JPG, PNG, GIF. Maksimal 2MB</small>
                            </div>
                            <div class="form-group">
                                <label for="archivePDF">File Buku (PDF)</label>
                                <input type="file" id="archivePDF" name="pdf" accept=".pdf">
                                <small class="text-muted">Format: PDF. Maksimal 10MB</small>
                            </div>
                        </div>
                        
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="app.closeModal('addArchiveModal')">Batal</button>
                            <button type="submit" class="btn btn-primary">Simpan Buku</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('modalContainer').innerHTML = modalHTML;

        // Handle form submission
        document.getElementById('addArchiveForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNewArchive();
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
                        <label for="loanArchive">Pilih Buku <span class="required">*</span></label>
                        <select id="loanArchive" name="archive_id" required>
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

        // Load available archives and visitors
        this.loadAvailableArchives();
        this.loadVisitorsForLoan();

        // Setup form submission
        document.getElementById('addLoanForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNewLoan();
        });
    }

    async loadAvailableArchives() {
        try {
            const availableArchives = await window.dbService.query(
                'SELECT * FROM archives WHERE status = "Available" ORDER BY title'
            );

            const archiveSelect = document.getElementById('loanArchive');
            archiveSelect.innerHTML = '<option value="">Pilih Buku</option>';

            availableArchives.forEach(archive => {
                const option = document.createElement('option');
                option.value = archive.id;
                option.textContent = `${archive.title} - ${archive.author}`;
                archiveSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available archives:', error);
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

        const archiveId = document.getElementById('loanArchive').value;
        const visitorId = document.getElementById('loanVisitor').value;
        const loanDate = document.getElementById('loanDate').value;
        const returnDate = document.getElementById('returnDate').value;

        if (!archiveId || !visitorId || !loanDate || !returnDate) {
            this.showMessage('Harap isi semua field yang wajib', 'error');
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            const loanData = {
                archive_id: parseInt(archiveId),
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

    // Method untuk mencari peminjaman
    async searchLoans() {
        try {
            const keyword = document.getElementById('loanSearch').value;
            let loans = [];

            if (keyword && keyword.trim() !== '') {
                // Search in database with joins
                loans = await window.dbService.query(`
                SELECT l.*, 
                       a.title as archive_title, 
                       a.author as author,
                       v.name as visitor_name,
                       v.institution as institution
                FROM loans l
                LEFT JOIN archives a ON l.archive_id = a.id
                LEFT JOIN visitors v ON l.visitor_id = v.id
                WHERE a.title LIKE ? OR v.name LIKE ? OR l.status LIKE ?
                OR a.author LIKE ? OR v.institution LIKE ?
                ORDER BY l.loan_date DESC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                // If no keyword, get all loans
                loans = await window.dbService.getAllLoans();
            }

            // Apply status filter
            const statusFilter = document.getElementById('loanStatusFilter');
            if (statusFilter && statusFilter.value !== 'all') {
                if (statusFilter.value === 'overdue') {
                    loans = loans.filter(loan => this.isLoanOverdue(loan));
                } else {
                    loans = loans.filter(loan => loan.status === statusFilter.value);
                }
            }

            // Update table display
            this.updateLoansTable(loans);
            console.log(`✅ Loan search completed: ${loans.length} results found`);

        } catch (error) {
            console.error('❌ Error in searchLoans:', error);
            this.showMessage('Gagal melakukan pencarian peminjaman', 'error');
        }
    }


    // Method untuk filter peminjaman berdasarkan status
    async filterLoansByStatus() {
        try {
            const status = document.getElementById('loanStatusFilter').value;
            const searchInput = document.getElementById('loanSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';
            const dateFrom = document.getElementById('loanDateFrom') ? document.getElementById('loanDateFrom').value : '';
            const dateTo = document.getElementById('loanDateTo') ? document.getElementById('loanDateTo').value : '';

            let loans = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                loans = await window.dbService.query(`
                SELECT l.*, 
                       a.title as archive_title, 
                       a.author as author,
                       v.name as visitor_name,
                       v.institution as institution
                FROM loans l
                LEFT JOIN archives a ON l.archive_id = a.id
                LEFT JOIN visitors v ON l.visitor_id = v.id
                WHERE a.title LIKE ? OR v.name LIKE ? OR l.status LIKE ?
                OR a.author LIKE ? OR v.institution LIKE ?
                ORDER BY l.loan_date DESC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                loans = await window.dbService.getAllLoans();
            }

            // Apply status filter
            if (status !== 'all') {
                if (status === 'overdue') {
                    loans = loans.filter(loan => this.isLoanOverdue(loan));
                } else {
                    loans = loans.filter(loan => loan.status === status);
                }
            }

            // Apply date filters
            if (dateFrom) {
                loans = loans.filter(loan => new Date(loan.loan_date) >= new Date(dateFrom));
            }
            if (dateTo) {
                loans = loans.filter(loan => new Date(loan.loan_date) <= new Date(dateTo));
            }

            // Update table display
            this.updateLoansTable(loans);

            // Update info hasil filter
            this.updateFilterInfo('loans', loans.length);

        } catch (error) {
            console.error('Error filtering loans by status:', error);
            this.showMessage('Gagal memfilter berdasarkan status', 'error');
        }
    }

    // Method untuk filter peminjaman berdasarkan tanggal
    async filterLoansByDate() {
        try {
            const dateFrom = document.getElementById('loanDateFrom') ? document.getElementById('loanDateFrom').value : '';
            const dateTo = document.getElementById('loanDateTo') ? document.getElementById('loanDateTo').value : '';
            const statusFilter = document.getElementById('loanStatusFilter');
            const status = statusFilter ? statusFilter.value : 'all';
            const searchInput = document.getElementById('loanSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';

            let loans = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                loans = await window.dbService.query(`
                SELECT l.*, 
                       a.title as archive_title, 
                       a.author as author,
                       v.name as visitor_name,
                       v.institution as institution
                FROM loans l
                LEFT JOIN archives a ON l.archive_id = a.id
                LEFT JOIN visitors v ON l.visitor_id = v.id
                WHERE a.title LIKE ? OR v.name LIKE ? OR l.status LIKE ?
                OR a.author LIKE ? OR v.institution LIKE ?
                ORDER BY l.loan_date DESC
            `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
            } else {
                loans = await window.dbService.getAllLoans();
            }

            // Apply date filters
            if (dateFrom) {
                loans = loans.filter(loan => new Date(loan.loan_date) >= new Date(dateFrom));
            }
            if (dateTo) {
                loans = loans.filter(loan => new Date(loan.loan_date) <= new Date(dateTo));
            }

            // Apply status filter
            if (status !== 'all') {
                if (status === 'overdue') {
                    loans = loans.filter(loan => this.isLoanOverdue(loan));
                } else {
                    loans = loans.filter(loan => loan.status === status);
                }
            }

            // Update table display
            this.updateLoansTable(loans);

            // Update info hasil filter
            this.updateFilterInfo('loans', loans.length);

        } catch (error) {
            console.error('Error filtering loans by date:', error);
            this.showMessage('Gagal memfilter berdasarkan tanggal', 'error');
        }
    }

    // Method untuk reset semua filter peminjaman
    resetLoanFilters() {
        const searchInput = document.getElementById('loanSearch');
        const statusFilter = document.getElementById('loanStatusFilter');
        const dateFrom = document.getElementById('loanDateFrom');
        const dateTo = document.getElementById('loanDateTo');

        if (searchInput) searchInput.value = '';
        if (statusFilter) statusFilter.value = 'all';
        if (dateFrom) dateFrom.value = '';
        if (dateTo) dateTo.value = '';

        this.filterLoansByStatus();
    }

    // Method untuk update informasi filter
    updateFilterInfo(pageType, count) {
        let infoElement = document.getElementById(`${pageType}FilterInfo`);

        if (!infoElement) {
            // Buat element info jika belum ada
            const controls = document.querySelector(`#${pageType}Page .archives-controls`);
            if (controls) {
                const infoHTML = `<div id="${pageType}FilterInfo" class="filter-info" style="padding: 8px 15px; background: var(--primary-light); color: var(--primary); border-radius: var(--radius-md); font-size: 0.9rem; margin-top: 10px;"></div>`;
                controls.insertAdjacentHTML('afterend', infoHTML);
                infoElement = document.getElementById(`${pageType}FilterInfo`);
            }
        }
    }

    // Method untuk update tabel peminjaman setelah pencarian
    updateLoansTable(loans) {
        const tbody = document.querySelector('#loansPage tbody');
        if (!tbody) return;

        const rows = loans.map(loan => {
            const isOverdue = this.isLoanOverdue(loan);
            const daysOverdue = isOverdue ? this.calculateDaysOverdue(loan.return_date) : 0;
            const statusClass = loan.status === 'On Loan' ?
                (isOverdue ? 'overdue' : 'on-loan') : 'returned';

            return `
            <tr>
                <td>${loan.id}</td>
                <td>
                    <strong>${loan.archive_title || 'Tidak ada judul'}</strong>
                    ${loan.item_type ? `<br><small class="item-type-badge">${loan.item_type}</small>` : ''}
                </td>
                <td>${loan.author || '-'}</td>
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
                            <button class="btn btn-sm btn-success" onclick="app.returnArchive(${loan.id})" title="Kembalikan">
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
        }).join('');

        tbody.innerHTML = rows;
    }

    // Method untuk mendapatkan status filter aktif
    getActiveFilters(pageType) {
        const filters = {};

        switch (pageType) {
            case 'archives':
                const categoryFilter = document.getElementById('categoryFilter');
                const statusFilter = document.getElementById('statusFilter');
                const sortFilter = document.getElementById('sortFilter');

                if (categoryFilter && categoryFilter.value !== 'all') {
                    filters.category = categoryFilter.value;
                }
                if (statusFilter && statusFilter.value !== 'all') {
                    filters.status = statusFilter.value;
                }
                if (sortFilter && sortFilter.value !== 'newest') {
                    filters.sort = sortFilter.value;
                }
                break;

            case 'visitors':
                const institutionFilter = document.getElementById('institutionFilter');
                const visitorDateFilter = document.getElementById('visitorDateFilter');

                if (institutionFilter && institutionFilter.value !== 'all') {
                    filters.institution = institutionFilter.value;
                }
                if (visitorDateFilter && visitorDateFilter.value) {
                    filters.date = visitorDateFilter.value;
                }
                break;

            case 'loans':
                const loanStatusFilter = document.getElementById('loanStatusFilter');
                const loanDateFrom = document.getElementById('loanDateFrom');
                const loanDateTo = document.getElementById('loanDateTo');

                if (loanStatusFilter && loanStatusFilter.value !== 'all') {
                    filters.status = loanStatusFilter.value;
                }
                if (loanDateFrom && loanDateFrom.value) {
                    filters.dateFrom = loanDateFrom.value;
                }
                if (loanDateTo && loanDateTo.value) {
                    filters.dateTo = loanDateTo.value;
                }
                break;
        }

        return filters;
    }

    async returnArchive(loanId) {
        if (!confirm('Apakah Anda yakin ingin mengembalikan buku ini?')) {
            return;
        }

        try {
            const result = await window.dbService.returnArchive(loanId);

            if (result.changes > 0) {
                this.showMessage('Buku berhasil dikembalikan!', 'success');

                // Refresh current page
                if (this.currentPage === 'loans') {
                    await this.loadLoansPage();
                } else if (this.currentPage === 'archives') {
                    await this.loadArchivesPage();
                }
            } else {
                this.showMessage('Gagal mengembalikan buku', 'error');
            }
        } catch (error) {
            console.error('Error returning archive:', error);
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

    getMostPopularCategory(archives) {
        const categories = archives.map(b => b.category).filter(Boolean);
        if (categories.length === 0) return '-';

        const categoryCount = {};
        categories.forEach(cat => {
            categoryCount[cat] = (categoryCount[cat] || 0) + 1;
        });

        return Object.keys(categoryCount).reduce((a, b) =>
            categoryCount[a] > categoryCount[b] ? a : b
        );
    }

    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    formatDateForInput(date) {
        return date.toISOString().split('T')[0];
    }

    // Method untuk menyimpan buku baru - VERSI DIPERBAIKI
    async saveNewArchive() {
        const form = document.getElementById('addArchiveForm');
        const submitBtn = document.getElementById('submitArchiveBtn');

        if (!form) {
            console.error('❌ Form tidak ditemukan');
            return;
        }

        // Validasi form - HANYA field yang benar-benar ada
        const title = document.getElementById('archiveTitle')?.value.trim();

        if (!title) {
            this.showMessage('Judul buku harus diisi', 'error');
            this.validateArchiveField(document.getElementById('archiveTitle'));
            return;
        }

        // Tampilkan loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Menyimpan...';

        try {
            // Kumpulkan data form dengan null-safe operator
            const title = document.getElementById('archiveTitle')?.value.trim() || '';
            const publisher = document.getElementById('archivePublisher')?.value.trim() || '';
            const year = document.getElementById('archiveYear')?.value;
            const pages = document.getElementById('archivePages')?.value;
            const isbn = document.getElementById('archiveISBN')?.value.trim() || '';
            const status = document.getElementById('archiveStatus')?.value || 'Available';
            const synopsis = document.getElementById('archiveSynopsis')?.value.trim() || '';

            // Handle kategori dengan pengecekan null
            let category = document.getElementById('archiveCategory')?.value || '';
            if (category === 'custom') {
                category = document.getElementById('customCategory')?.value.trim() || '';
                if (!category) {
                    this.showMessage('Harap isi kategori baru', 'error');
                    return;
                }
            }

            // Handle file uploads dengan error handling yang better
            let coverPath = null;
            let pdfPath = null;

            const coverFile = document.getElementById('archiveCover')?.files[0];
            const pdfFile = document.getElementById('archivePDF')?.files[0];

            if (coverFile) {
                try {
                    const arrayBuffer = await coverFile.arrayBuffer();
                    const fileName = `cover_${Date.now()}_${coverFile.name}`;
                    coverPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'covers');
                    console.log('✅ Cover saved to:', coverPath);
                } catch (error) {
                    console.error('❌ Error saving cover:', error);
                    this.showMessage('Gagal menyimpan cover: ' + error.message, 'error');
                    // Lanjutkan tanpa cover
                }
            }

            if (pdfFile) {
                try {
                    const arrayBuffer = await pdfFile.arrayBuffer();
                    const fileName = `archive_${Date.now()}_${pdfFile.name}`;
                    pdfPath = await window.electronAPI.saveFile(arrayBuffer, fileName, 'pdfs');
                    console.log('✅ PDF saved to:', pdfPath);
                } catch (error) {
                    console.error('❌ Error saving PDF:', error);
                    this.showMessage('Gagal menyimpan file PDF: ' + error.message, 'error');
                    // Tetap lanjutkan proses tanpa PDF
                }
            }

            // Siapkan data buku - AUTHOR DIHAPUS KARENA TIDAK ADA DI FORM
            const archiveData = {
                title: title,
                author: null, // Set sebagai null karena field tidak ada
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

            console.log('📦 Data yang akan disimpan:', archiveData);

            // Simpan ke database
            const result = await window.dbService.createArchive(archiveData);

            if (result && result.changes > 0) {
                this.showMessage('Buku berhasil ditambahkan!', 'success');

                // Kembali ke halaman manajemen dokumen tulisan dinas secara otomatis
                setTimeout(() => {
                    this.navigateTo('archives');
                }, 1000);

            } else {
                this.showMessage('Gagal menambahkan buku', 'error');
            }

        } catch (error) {
            console.error('❌ Error saving archive:', error);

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

    // Method untuk menutup modal
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.remove();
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

    async handleGlobalSearch(query) {
        console.log('🔍 Global search triggered:', query);

        if (!query || query.trim().length < 2) {
            this.hideSearchDropdown();
            return;
        }

        this.isSearching = true;

        try {
            this.showLoadingState();
            this.searchResults = await this.performSearch(query.trim());
            this.updateSearchDropdown();
            this.showSearchDropdown();
        } catch (error) {
            console.error('❌ Global search error:', error);
            this.showErrorState('Terjadi kesalahan saat mencari');
        } finally {
            this.isSearching = false;
        }
    }

    // Placeholder methods for modal operations
    showAddArchiveModal() {
        this.showMessage('Fitur Tambah Tulisan Dinas akan diimplementasikan', 'info');
    }

    viewArchive(id) {
        this.showMessage(`Melihat detail tulisan dinas ID: ${id}`, 'info');
    }

    editArchive(id) {
        this.showMessage(`Edit tulisan dinas ID: ${id}`, 'info');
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
    async borrowArchiveFromGrid(archiveId) {
        try {
            // Get archive details
            const archive = await window.dbService.getArchiveById(archiveId);
            if (!archive) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            if (archive.status !== 'Available') {
                this.showMessage('Buku sedang tidak tersedia untuk dipinjam', 'warning');
                return;
            }

            // Show borrow modal
            this.showBorrowModal(archive);
        } catch (error) {
            console.error('Error borrowing archive:', error);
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

    viewVisitor(id) {
        this.showMessage(`Melihat detail pengunjung ID: ${id}`, 'info');
    }

    showAddLoanModal() {
        this.showMessage('Fitur tambah peminjaman akan diimplementasikan', 'info');
    }

    showBorrowModal(archive = null, visitor = null) {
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
                        ${archive ? `
                            <div class="form-group">
                                <label>Buku yang Dipinjam</label>
                                <div class="selected-archive" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">📚</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${archive.title}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${archive.author} • ${archive.year || 'Tahun tidak diketahui'} • ${archive.pages || '0'} halaman
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge available">Tersedia</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowArchiveId" name="archive_id" value="${archive.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-group">
                                <label for="borrowArchiveSelect">Pilih Buku <span class="required">*</span></label>
                                <select id="borrowArchiveSelect" name="archive_id" required onchange="app.onArchiveSelectChange(this)">
                                    <option value="">Pilih Buku yang Akan Dipinjam</option>
                                </select>
                                <div class="archive-info-preview" id="archiveInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                    <!-- Archive info will be displayed here -->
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
        if (!archive) {
            this.loadAvailableArchivesForBorrow();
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
    onArchiveSelectChange(selectElement) {
        const archiveId = selectElement.value;
        const preview = document.getElementById('archiveInfoPreview');

        if (archiveId) {
            // Show loading
            preview.innerHTML = '<div style="text-align: center; color: var(--text-gray);">Memuat informasi buku...</div>';
            preview.style.display = 'block';

            // Load archive info
            this.loadArchiveInfo(archiveId);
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

    // Load archive info for preview
    async loadArchiveInfo(archiveId) {
        try {
            const archive = await window.dbService.getArchiveById(archiveId);
            const preview = document.getElementById('archiveInfoPreview');

            if (archive) {
                preview.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 1.5rem;">📚</div>
                    <div style="flex: 1;">
                        <strong>${archive.title}</strong>
                        <div style="color: var(--text-gray); font-size: 0.9rem; margin-top: 4px;">
                            ${archive.author} • ${archive.year || 'Tahun tidak diketahui'} • ${archive.pages || '0'} halaman
                        </div>
                        <div style="margin-top: 6px;">
                            <span class="status-badge ${archive.status === 'Available' ? 'available' : 'unavailable'}">
                                ${archive.status === 'Available' ? 'Tersedia' : 'Tidak Tersedia'}
                            </span>
                            ${archive.category ? `<span class="category-tag">${archive.category}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
            }
        } catch (error) {
            console.error('Error loading archive info:', error);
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
        const archiveId = document.getElementById('borrowArchiveId') ?
            document.getElementById('borrowArchiveId').value :
            document.getElementById('borrowArchiveSelect')?.value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect')?.value;

        const loanDate = document.getElementById('borrowDate')?.value;
        const returnDate = document.getElementById('borrowReturnDate')?.value;

        if (archiveId && visitorId && loanDate && returnDate) {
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

    async loadAvailableArchivesForBorrow() {
        try {
            const availableArchives = await window.dbService.query(
                'SELECT * FROM archives WHERE status = "Available" ORDER BY title'
            );

            const archiveSelect = document.getElementById('borrowArchiveSelect');
            archiveSelect.innerHTML = '<option value="">Pilih Buku</option>';

            availableArchives.forEach(archive => {
                const option = document.createElement('option');
                option.value = archive.id;
                option.textContent = `${archive.title} - ${archive.author}`;
                archiveSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available archives:', error);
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

        const archiveId = document.getElementById('borrowArchiveId') ?
            document.getElementById('borrowArchiveId').value :
            document.getElementById('borrowArchiveSelect').value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect').value;

        const loanDate = document.getElementById('borrowDate').value;
        const returnDate = document.getElementById('borrowReturnDate').value;

        if (!archiveId || !visitorId || !loanDate || !returnDate) {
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
                if (this.currentPage === 'archives') {
                    await this.loadArchivesPage();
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

    async loadArchivesPage() {
        try {
            console.log('🔄 Loading archives page...');

            const archivesPageElement = document.getElementById('archivesPage');
            if (!archivesPageElement) {
                console.error('❌ Element archivesPage tidak ditemukan di DOM');
                this.showMessage('Halaman buku tidak dapat dimuat', 'error');
                return;
            }

            // Tampilkan loading state
            archivesPageElement.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Manajemen Dokumen Tulisan Dinas</h3>
                </div>
                <div style="text-align: center; padding: 40px;">
                    <div class="loading-spinner"></div>
                    <p>Memuat data buku...</p>
                </div>
            </div>
        `;

            const archives = await window.dbService.getAllArchives();
            const categories = await window.dbService.getArchiveCategories();

            console.log(`📚 Loaded ${archives.length} archives and ${categories.length} categories`);

            const archivesHTML = `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">Manajemen Dokumen Tulisan Dinas</h3>
                    <button class="btn btn-primary" onclick="app.showAddArchivePage()">
                        <span style="margin-right: 8px;">+</span> Tambah Tulisan Dinas
                    </button>
                </div>
                
                <!-- Filter dan Search -->
                <div class="archives-controls">
                    <div class="search-container" style="flex: 1; min-width: 300px;">
                        <input type="text" id="archiveSearch" placeholder="Cari judul, pengarang, atau kategori..." 
                            style="flex: 1;" onkeyup="app.searchArchives()">
                        <button class="btn btn-primary" onclick="app.searchArchives()">🔍</button>
                    </div>
                    
                    <select id="categoryFilter" onchange="app.filterByCategory()">
                        <option value="all">Semua Kategori</option>
                        ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                    </select>
                    
                    <select id="sortFilter" onchange="app.sortArchives()">
                        <option value="newest">Terbaru</option>
                        <option value="oldest">Terlama</option>
                        <option value="title_asc">Judul A-Z</option>
                        <option value="title_desc">Judul Z-A</option>
                    </select>
                </div>
                
                <!-- Info statistik -->
                <div class="books-stats">
                    <div class="stat-item">
                        <span class="stat-number">${archives.length}</span>
                        <span class="stat-label">Total Tulisan Dinas</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${categories.length}</span>
                        <span class="stat-label">Kategori</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number" style="color: ${archives.filter(b => b.status === 'Available').length === 0 ? 'var(--warning)' : 'inherit'}">
                            ${archives.filter(b => b.status === 'Available').length}
                        </span>
                        <span class="stat-label">Tersedia</span>
                    </div>
                </div>
                
                <!-- Grid Buku -->
                <div id="archivesGrid" class="archives-grid">
                    ${this.generateArchivesGrid(archives)}
                </div>
                
                ${archives.length === 0 ? `
                    <div class="empty-state">
                        <div style="text-align: center; padding: 40px;">
                            <div style="font-size: 48px; margin-bottom: 16px;">📚</div>
                            <h3 style="margin-bottom: 8px; color: var(--text-gray);">Belum ada tulisan dinas</h3>
                            <p style="color: var(--text-gray); margin-bottom: 20px;">Tambahkan tulisan dinas pertama Anda untuk memulai</p>
                            <button class="btn btn-primary" onclick="app.showAddArchivePage()">Tambah Tulisan Dinas Pertama</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

            archivesPageElement.innerHTML = archivesHTML;
            this.setupArchiveEventListeners();
            console.log('✅ Archives page loaded successfully');

        } catch (error) {
            console.error('❌ Error loading archives page:', error);
        }
    }

    setupArchiveEventListeners() {
        try {
            console.log('🔧 Setting up archive event listeners for NORMAL grid...');

            // Tunggu sebentar untuk memastikan DOM sudah siap
            setTimeout(() => {
                const categoryFilter = document.getElementById('categoryFilter');
                const sortFilter = document.getElementById('sortFilter');
                const searchInput = document.getElementById('archiveSearch');
                const searchButton = document.getElementById('archiveSearchBtn');

                // Setup event listeners untuk grid normal
                if (categoryFilter) {
                    categoryFilter.onchange = () => this.filterByCategory();
                    console.log('✅ Category filter event listener added');
                }

                if (sortFilter) {
                    sortFilter.onchange = () => this.sortArchives();
                    console.log('✅ Sort filter event listener added');
                }

                if (searchInput && searchButton) {
                    // Debounced search untuk grid normal
                    let timeout;
                    searchInput.oninput = (e) => {
                        clearTimeout(timeout);
                        timeout = setTimeout(() => {
                            this.searchArchives();
                        }, 500);
                    };

                    searchButton.onclick = (e) => {
                        e.preventDefault();
                        this.searchArchives();
                    };
                    console.log('✅ Search event listeners added for NORMAL grid');
                }

                // Tambahkan juga event listener untuk Enter key di search input
                if (searchInput) {
                    searchInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            this.searchArchives();
                        }
                    });
                }

            }, 500);

        } catch (error) {
            console.error('❌ Error setting up archive event listeners:', error);
        }
    }

    // Method untuk generate grid buku dengan tombol pinjam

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
                <div class="archives-stats">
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
                <div class="archives-controls">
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

                    <button class="btn btn-success" onclick="app.showQuickBorrowModal()">
                        📋 Pinjam Cepat
                    </button>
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

    async borrowArchiveFromGrid(archiveId) {
        try {
            // Get archive details
            const archive = await window.dbService.getArchiveById(archiveId);
            if (!archive) {
                this.showMessage('Buku tidak ditemukan', 'error');
                return;
            }

            if (archive.status !== 'Available') {
                this.showMessage('Buku sedang tidak tersedia untuk dipinjam', 'warning');
                return;
            }

            // Show borrow modal
            this.showBorrowModal(archive);
        } catch (error) {
            console.error('Error borrowing archive:', error);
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
    showBorrowModal(archive = null, visitor = null) {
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
                        ${archive ? `
                            <div class="form-group">
                                <label>Buku yang Dipinjam</label>
                                <div class="selected-archive" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">📚</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${archive.title}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${archive.author} • ${archive.year || 'Tahun tidak diketahui'} • ${archive.pages || '0'} halaman
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge available">Tersedia</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowArchiveId" name="archive_id" value="${archive.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-group">
                                <label for="borrowArchiveSelect">Pilih Buku <span class="required">*</span></label>
                                <select id="borrowArchiveSelect" name="archive_id" required onchange="app.onArchiveSelectChange(this)">
                                    <option value="">Pilih Buku yang Akan Dipinjam</option>
                                </select>
                                <div class="archive-info-preview" id="archiveInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                    <!-- Archive info will be displayed here -->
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
        if (!archive) {
            this.loadAvailableArchivesForBorrow();
        }
        if (!visitor) {
            this.loadVisitorsForBorrow();
        }

        // Setup form event listeners
        this.setupBorrowForm();
    }

    async loadAvailableArchivesForBorrow() {
        try {
            const availableArchives = await window.dbService.query(
                'SELECT * FROM archives WHERE status = "Available" ORDER BY title'
            );

            const archiveSelect = document.getElementById('borrowArchiveSelect');
            archiveSelect.innerHTML = '<option value="">Pilih Buku</option>';

            availableArchives.forEach(archive => {
                const option = document.createElement('option');
                option.value = archive.id;
                option.textContent = `${archive.title} - ${archive.author}`;
                archiveSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available archives:', error);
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
            SELECT l.*, b.title as archive_title, b.author
            FROM loans l
            LEFT JOIN archives b ON l.archive_id = b.id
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
                                                    <td>${loan.archive_title} - ${loan.author}</td>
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
                <div class="archives-stats">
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
                <div class="archives-controls">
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

                    <button class="btn btn-success" onclick="app.showQuickReturnModal()">
                        🔄 Pengembalian Cepat
                    </button>
                </div>

                <!-- Overdue Warning -->
                ${overdueLoans.length > 0 ? `
                    <div class="alert alert-warning" style="background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 12px; border-radius: var(--radius-md); margin-bottom: 20px;">
                        <strong>⚠️ Peringatan:</strong> Ada ${overdueLoans.length} buku yang belum dikembalikan melewati batas waktu.
                        <button class="btn btn-sm btn-outline" onclick="app.viewOverdueLoans()" style="margin-left: 10px;">
                            Lihat Detail
                        </button>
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
                                        <strong>${loan.archive_title}</strong>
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
                                                <button class="btn btn-sm btn-success" onclick="app.returnArchive(${loan.id})" title="Kembalikan">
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
                <div class="archives-stats">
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
                <div class="archives-controls">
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

                    <button class="btn btn-success" onclick="app.showQuickBorrowModal()">
                        📋 Pinjam Cepat
                    </button>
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
    showBorrowModal(archive = null, visitor = null) {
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
                        ${archive ? `
                            <div class="form-group">
                                <label>Buku yang Dipinjam</label>
                                <div class="selected-archive" style="padding: 15px; background: var(--input-bg); border-radius: var(--radius-md); border: 2px solid var(--primary);">
                                    <div style="display: flex; align-items: center; gap: 15px;">
                                        <div style="font-size: 2rem;">📚</div>
                                        <div>
                                            <strong style="font-size: 1.1rem;">${archive.title}</strong>
                                            <div style="color: var(--text-gray); margin-top: 5px;">
                                                ${archive.author} • ${archive.year || 'Tahun tidak diketahui'} • ${archive.pages || '0'} halaman
                                            </div>
                                            <div style="margin-top: 5px;">
                                                <span class="status-badge available">Tersedia</span>
                                            </div>
                                        </div>
                                    </div>
                                    <input type="hidden" id="borrowArchiveId" name="archive_id" value="${archive.id}">
                                </div>
                            </div>
                        ` : `
                            <div class="form-group">
                                <label for="borrowArchiveSelect">Pilih Buku <span class="required">*</span></label>
                                <select id="borrowArchiveSelect" name="archive_id" required onchange="app.onArchiveSelectChange(this)">
                                    <option value="">Pilih Buku yang Akan Dipinjam</option>
                                </select>
                                <div class="archive-info-preview" id="archiveInfoPreview" style="display: none; margin-top: 10px; padding: 12px; background: var(--input-bg); border-radius: var(--radius-md);">
                                    <!-- Archive info will be displayed here -->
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
        if (!archive) {
            this.loadAvailableArchivesForBorrow();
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
    onArchiveSelectChange(selectElement) {
        const archiveId = selectElement.value;
        const preview = document.getElementById('archiveInfoPreview');

        if (archiveId) {
            // Show loading
            preview.innerHTML = '<div style="text-align: center; color: var(--text-gray);">Memuat informasi buku...</div>';
            preview.style.display = 'block';

            // Load archive info
            this.loadArchiveInfo(archiveId);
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

    // Load archive info for preview
    async loadArchiveInfo(archiveId) {
        try {
            const archive = await window.dbService.getArchiveById(archiveId);
            const preview = document.getElementById('archiveInfoPreview');

            if (archive) {
                preview.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 1.5rem;">📚</div>
                    <div style="flex: 1;">
                        <strong>${archive.title}</strong>
                        <div style="color: var(--text-gray); font-size: 0.9rem; margin-top: 4px;">
                            ${archive.author} • ${archive.year || 'Tahun tidak diketahui'} • ${archive.pages || '0'} halaman
                        </div>
                        <div style="margin-top: 6px;">
                            <span class="status-badge ${archive.status === 'Available' ? 'available' : 'unavailable'}">
                                ${archive.status === 'Available' ? 'Tersedia' : 'Tidak Tersedia'}
                            </span>
                            ${archive.category ? `<span class="category-tag">${archive.category}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
            }
        } catch (error) {
            console.error('Error loading archive info:', error);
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
        const archiveId = document.getElementById('borrowArchiveId') ?
            document.getElementById('borrowArchiveId').value :
            document.getElementById('borrowArchiveSelect')?.value;

        const visitorId = document.getElementById('borrowVisitorId') ?
            document.getElementById('borrowVisitorId').value :
            document.getElementById('borrowVisitorSelect')?.value;

        const loanDate = document.getElementById('borrowDate')?.value;
        const returnDate = document.getElementById('borrowReturnDate')?.value;

        if (archiveId && visitorId && loanDate && returnDate) {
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
            SELECT l.*, b.title as archive_title, b.author
            FROM loans l
            LEFT JOIN archives b ON l.archive_id = b.id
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
                                                    <td>${loan.archive_title} - ${loan.author}</td>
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

    viewVisitorDetail(visitorId) {
        // Implementasi view visitor detail
        console.log('View visitor detail:', visitorId);
        this.showVisitorDetailModal(visitorId);
    }

    viewLoanDetail(loanId) {
        // Implementasi view loan detail
        console.log('View loan detail:', loanId);
        this.showLoanDetailModal(loanId);
    }

    // Method untuk filter berdasarkan kategori
    async filterByCategory() {
        try {
            const categoryFilter = document.getElementById('categoryFilter');
            if (!categoryFilter) {
                console.error('❌ categoryFilter element not found');
                return;
            }

            const category = categoryFilter.value;
            const searchInput = document.getElementById('archiveSearch');
            const keyword = searchInput ? searchInput.value.trim() : '';

            let archives = [];

            // Jika ada keyword, lakukan pencarian terlebih dahulu
            if (keyword) {
                archives = await window.dbService.searchArchives(keyword);
            } else {
                archives = await window.dbService.getAllArchives();
            }

            // Apply category filter only
            if (category !== 'all') {
                archives = archives.filter(archive => archive.category === category);
            }

            // Update tampilan
            const archivesGrid = document.getElementById('archivesGrid');
            if (archivesGrid) {
                archivesGrid.innerHTML = this.generateArchivesGrid(archives);
            }

            // Update info hasil filter
            this.updateFilterInfo('archives', archives.length);

        } catch (error) {
            console.error('❌ Error filtering by category:', error);
            this.showMessage('Gagal memfilter berdasarkan kategori', 'error');
        }
    }

    returnArchive(loanId) {
        this.showMessage(`Mengembalikan buku dari peminjaman ID: ${loanId}`, 'info');
    }

    // Method untuk laporan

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

    clearReport() {
        document.getElementById('reportOutput').textContent = '';
        this.showMessage('Laporan dihapus', 'info');
    }

    returnArchive(id) {
        this.showMessage(`Mengembalikan buku dari peminjaman ID: ${id}`, 'info');
    }

    // Tambahkan method ini di dalam class DigitalArchiveApp, di sekitar method generateArchiveReport()

    /**
     * Method untuk menghasilkan laporan kategori yang tersedia
     */
    async generateCategoryReport() {
        try {
            console.log('📊 Generating category report...');

            // Dapatkan semua kategori dari database
            const categories = await window.dbService.getArchiveCategories();

            if (!categories || categories.length === 0) {
                this.showMessage('Tidak ada kategori ditemukan', 'info');
                document.getElementById('reportOutput').textContent = 'Tidak ada data kategori untuk dilaporkan.';
                return;
            }

            // Dapatkan semua arsip untuk menghitung total
            const allArchives = await window.dbService.getAllArchives();
            const totalAllArchives = allArchives.length;

            // Dapatkan statistik untuk setiap kategori
            const categoryStats = [];

            for (const category of categories) {
                // Hitung jumlah arsip per kategori
                const archivesCount = await window.dbService.query(
                    'SELECT COUNT(*) as count FROM archives WHERE category = ?',
                    [category]
                );

                const totalInCategory = archivesCount[0].count;

                categoryStats.push({
                    name: category,
                    totalArchives: totalInCategory,
                    percentage: totalAllArchives > 0 ? ((totalInCategory / totalAllArchives) * 100).toFixed(1) : 0
                });
            }

            // Generate report content
            let report = 'LAPORAN KATEGORI ARSIP\n';
            report += '='.repeat(70) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Total Kategori: ${categories.length}\n`;
            report += `Total Seluruh Arsip: ${totalAllArchives}\n\n`;

            // Header tabel dengan alignment yang rapi
            report += 'No.  ' + 'Kategori'.padEnd(30) + 'Jumlah Arsip'.padEnd(15) + '\n';
            report += '-'.repeat(65) + '\n';

            // Data kategori dengan alignment yang konsisten
            categoryStats.forEach((stat, index) => {
                const no = (index + 1).toString().padEnd(5);
                const categoryName = (stat.name || '-').substring(0, 28).padEnd(30);
                const totalStr = stat.totalArchives.toString().padStart(6).padEnd(15);

                report += `${no}${categoryName}${totalStr}\n`;
            });

            // Summary statistik
            report += '\n' + '='.repeat(70) + '\n';
            report += 'RINGKASAN STATISTIK:\n';
            report += '-'.repeat(40) + '\n';

            // Kategori dengan arsip terbanyak
            const topCategory = categoryStats.reduce((prev, current) =>
                (prev.totalArchives > current.totalArchives) ? prev : current
            );

            report += `Kategori dengan Arsip Terbanyak: ${topCategory.name} (${topCategory.totalArchives} arsip)\n`;

            // Kategori dengan persentase tertinggi
            const highestPercentageCategory = categoryStats.reduce((prev, current) =>
                (parseFloat(prev.percentage) > parseFloat(current.percentage)) ? prev : current
            );

            // Rata-rata arsip per kategori
            const averagePerCategory = (totalAllArchives / categories.length).toFixed(1);

            // Distribusi kategori
            report += '\nDISTRIBUSI KATEGORI:\n';
            report += '-'.repeat(50) + '\n';

            // Urutkan berdasarkan jumlah arsip (descending)
            const sortedCategories = [...categoryStats].sort((a, b) => b.totalArchives - a.totalArchives);

            sortedCategories.forEach((stat) => {
                const categoryName = stat.name.padEnd(25);
                const countStr = stat.totalArchives.toString().padStart(3);
                report += `${categoryName}: ${countStr} arsip (${stat.percentage}%)\n`;
            });

            // Tampilkan report
            document.getElementById('reportOutput').textContent = report;

            this.showMessage('Laporan kategori berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating category report:', error);
            this.showMessage('Gagal menghasilkan laporan kategori: ' + error.message, 'error');
        }
    }

    /**
     * Method untuk laporan kategori dengan analisis lebih detail
     */
    async generateDetailedCategoryReport() {
        try {
            console.log('📊 Generating detailed category report...');

            const categories = await window.dbService.getArchiveCategories();

            if (!categories || categories.length === 0) {
                document.getElementById('reportOutput').textContent = 'Tidak ada data kategori untuk dilaporkan.';
                return;
            }

            const categoryStats = [];

            for (const category of categories) {
                // Data dasar
                const archivesCount = await window.dbService.query(
                    'SELECT COUNT(*) as count FROM archives WHERE category = ?',
                    [category]
                );

                const availableCount = await window.dbService.query(
                    'SELECT COUNT(*) as count FROM archives WHERE category = ? AND status = "Available"',
                    [category]
                );

                const onLoanCount = await window.dbService.query(
                    'SELECT COUNT(*) as count FROM archives WHERE category = ? AND status = "On Loan"',
                    [category]
                );

                // Data tambahan: tahun terbit
                const yearStats = await window.dbService.query(
                    'SELECT year, COUNT(*) as count FROM archives WHERE category = ? AND year IS NOT NULL GROUP BY year ORDER BY year DESC',
                    [category]
                );

                // Data tambahan: pengarang
                const authorStats = await window.dbService.query(
                    'SELECT author, COUNT(*) as count FROM archives WHERE category = ? AND author IS NOT NULL GROUP BY author ORDER BY count DESC LIMIT 5',
                    [category]
                );

                categoryStats.push({
                    name: category,
                    totalArchives: archivesCount[0].count,
                    available: availableCount[0].count,
                    onLoan: onLoanCount[0].count,
                    yearStats: yearStats,
                    topAuthors: authorStats
                });
            }

            // Generate detailed report
            let report = 'LAPORAN DETAIL KATEGORI ARSIP\n';
            report += '='.repeat(70) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Waktu Generate: ${new Date().toLocaleTimeString('id-ID')}\n`;
            report += `Total Kategori: ${categories.length}\n\n`;

            categoryStats.forEach((stat, index) => {
                const percentage = stat.totalArchives > 0
                    ? ((stat.available / stat.totalArchives) * 100).toFixed(1)
                    : 0;

                report += `${index + 1}. KATEGORI: ${stat.name}\n`;
                report += '   ' + '-'.repeat(50) + '\n';
                report += `   Total Arsip: ${stat.totalArchives}\n`;
                report += `   Tersedia: ${stat.available}\n`;
                report += `   Dipinjam: ${stat.onLoan}\n`;
                report += `   Tingkat Ketersediaan: ${percentage}%\n`;

                // Tahun terbit
                if (stat.yearStats.length > 0) {
                    report += `   Distribusi Tahun Terbit:\n`;
                    stat.yearStats.slice(0, 5).forEach(ys => {
                        report += `     - ${ys.year}: ${ys.count} arsip\n`;
                    });
                }

                // Pengarang teratas
                if (stat.topAuthors.length > 0) {
                    report += `   Pengarang Teratas:\n`;
                    stat.topAuthors.forEach(author => {
                        report += `     - ${author.author}: ${author.count} arsip\n`;
                    });
                }

                report += '\n';
            });

            // Analytics summary
            report += 'ANALISIS:\n';
            report += '-'.repeat(50) + '\n';

            const totalArchives = categoryStats.reduce((sum, stat) => sum + stat.totalArchives, 0);
            const avgPerCategory = (totalArchives / categories.length).toFixed(1);

            report += `Rata-rata arsip per kategori: ${avgPerCategory}\n`;

            // Kategori dengan variasi tahun terbit terbesar
            const diverseCategory = categoryStats.reduce((prev, current) =>
                (prev.yearStats.length > current.yearStats.length) ? prev : current
            );
            report += `Kategori dengan variasi tahun terbit terbanyak: ${diverseCategory.name} (${diverseCategory.yearStats.length} tahun berbeda)\n`;

            // Distribusi kategori
            report += '\nDISTRIBUSI KATEGORI:\n';
            categoryStats.sort((a, b) => b.totalArchives - a.totalArchives).forEach(stat => {
                const percentage = ((stat.totalArchives / totalArchives) * 100).toFixed(1);
                report += `   ${stat.name}: ${stat.totalArchives} arsip (${percentage}%)\n`;
            });

            document.getElementById('reportOutput').textContent = report;
            this.showMessage('Laporan detail kategori berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating detailed category report:', error);
            this.showMessage('Gagal menghasilkan laporan detail kategori', 'error');
        }
    }

    /**
     * Method untuk menghasilkan laporan arsip tersedia
     */
    async generateArchiveReport() {
        try {
            console.log('📚 Generating archive report...');

            // Dapatkan semua arsip
            const archives = await window.dbService.getAllArchives();

            if (!archives || archives.length === 0) {
                this.showMessage('Tidak ada arsip ditemukan', 'info');
                document.getElementById('reportOutput').textContent = 'Tidak ada data arsip untuk dilaporkan.';
                return;
            }

            // Hitung statistik kategori
            const categoryStats = {};
            archives.forEach(archive => {
                const category = archive.category || 'Tidak Berkategori';
                if (!categoryStats[category]) {
                    categoryStats[category] = 0;
                }
                categoryStats[category]++;
            });

            const totalArchives = archives.length;
            const categories = Object.keys(categoryStats);

            // Generate report content
            let report = 'LAPORAN ARSIP TERSEDIA\n';
            report += '='.repeat(80) + '\n\n';
            report += `Tanggal Generate: ${new Date().toLocaleDateString('id-ID')}\n`;
            report += `Total Arsip: ${totalArchives}\n\n`;

            // Header tabel dengan padding yang disesuaikan
            report += 'No.  ' + 'Judul'.padEnd(40) + 'Tahun'.padEnd(10) + 'Kategori'.padEnd(20) + 'Kode Tulisan Dinas\n';
            report += '-'.repeat(85) + '\n';

            // Data arsip dengan padding yang konsisten
            archives.forEach((archive, index) => {
                const no = (index + 1).toString().padEnd(5);
                const title = (archive.title || '-').substring(0, 38).padEnd(40);
                const year = (archive.year || '-').toString().padEnd(10);
                const category = (archive.category || '-').substring(0, 18).padEnd(20);
                const isbn = archive.isbn || '-';

                report += `${no}${title}${year}${category}${isbn}\n`;
            });

            // Summary dengan persentase kategori
            report += '\n' + '='.repeat(80) + '\n';
            report += 'RINGKASAN STATISTIK:\n';
            report += '-'.repeat(50) + '\n';
            report += `Total Seluruh Arsip: ${totalArchives}\n`;
            report += `Total Kategori: ${categories.length}\n\n`;

            // Persentase distribusi kategori
            report += 'DISTRIBUSI KATEGORI:\n';
            report += '-'.repeat(50) + '\n';

            // Urutkan kategori berdasarkan jumlah arsip (descending)
            const sortedCategories = Object.entries(categoryStats)
                .sort(([, a], [, b]) => b - a);

            sortedCategories.forEach(([category, count]) => {
                const percentage = ((count / totalArchives) * 100).toFixed(1);
                const categoryName = category.padEnd(25);
                const countStr = count.toString().padStart(3);
                report += `${categoryName}: ${countStr} arsip (${percentage}%)\n`;
            });

            // Statistik tambahan
            report += '\nINFORMASI LAIN:\n';
            report += '-'.repeat(30) + '\n';

            // Kategori dengan arsip terbanyak
            if (sortedCategories.length > 0) {
                const [topCategory, topCount] = sortedCategories[0];
                report += `Kategori dengan Arsip Terbanyak: ${topCategory} (${topCount} arsip)\n`;
            }

            // Statistik tahun
            const years = [...new Set(archives.map(a => a.year).filter(Boolean))];
            if (years.length > 0) {
                const minYear = Math.min(...years);
                const maxYear = Math.max(...years);
                report += `Rentang Tahun: ${minYear} - ${maxYear}\n`;
            }

            // Pengarang dengan karya terbanyak
            const authorStats = {};
            archives.forEach(archive => {
                if (archive.author) {
                    authorStats[archive.author] = (authorStats[archive.author] || 0) + 1;
                }
            });

            const sortedAuthors = Object.entries(authorStats)
                .sort(([, a], [, b]) => b - a);

            // Tampilkan report
            document.getElementById('reportOutput').textContent = report;

            this.showMessage('Laporan arsip berhasil dihasilkan!', 'success');

        } catch (error) {
            console.error('❌ Error generating archive report:', error);
            this.showMessage('Gagal menghasilkan laporan arsip: ' + error.message, 'error');
        }
    }

    async generateVisitorReport() {
        const visitors = await window.dbService.getAllVisitors();
        let report = 'LAPORAN PENGUNJUNG\n\n';
        report += 'ID\tNama\tInstitusi\tTanggal Kunjungan\n';
        report += '─'.repeat(80) + '\n';

        visitors.forEach(visitor => {
            report += `${visitor.id}\t${visitor.name}\t${visitor.institution}\t${visitor.visit_date}\n`;
        });

        document.getElementById('reportOutput').textContent = report;
    }

    async generateLoanReport() {
        const loans = await window.dbService.getAllLoans();
        let report = 'LAPORAN PEMINJAMAN\n\n';
        report += 'ID\tBuku\tPeminjam\tPinjam\tKembali\tStatus\n';
        report += '─'.repeat(80) + '\n';

        loans.forEach(loan => {
            report += `${loan.id}\t${loan.archive_title}\t${loan.visitor_name}\t${loan.loan_date}\t${loan.return_date}\t${loan.status}\n`;
        });

        document.getElementById('reportOutput').textContent = report;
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
        this.initialized = false;

        // Delay initialization untuk memastikan DOM siap
        setTimeout(() => {
            this.init();
        }, 1000);
    }

    async init() {
        if (this.initialized) return;

        try {
            await this.setupSearch();
            this.initialized = true;
            console.log('✅ UniversalSearch initialized successfully');
        } catch (error) {
            console.error('❌ UniversalSearch initialization failed:', error);
            // Coba lagi setelah delay
            setTimeout(() => this.init(), 2000);
        }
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

    getArchiveStatusBadge(status) {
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
            'archive': 'Buku',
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
    navigateToArchive(archiveId) {
        console.log('📚 Navigating to archive:', archiveId);
        if (window.app) {
            window.app.navigateTo('archives');
            setTimeout(() => {
                if (window.app.viewArchiveDetail) {
                    window.app.viewArchiveDetail(archiveId);
                } else {
                    console.error('❌ viewArchiveDetail method not found');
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

class archiveSearch {
    constructor(container) {
        this.container = container;
        this.initialized = false;
        this.shouldLoadInitialData = true; // TAMBAHKAN INI
        this.init();
    }

    async init() {
        if (this.initialized) {
            console.log('ℹ️ Archive search already initialized');
            return;
        }

        try {
            console.log('🔄 Starting archive search initialization...');

            if (!this.container) {
                console.error('❌ Container not provided for archive search');
                return;
            }

            await this.setupSearch();
            this.initialized = true;
            console.log('✅ archiveSearch initialized successfully');

            // JANGAN langsung load data - biarkan grid normal yang render pertama kali
            if (this.shouldLoadInitialData) {
                await this.loadInitialArchives();
            }

        } catch (error) {
            console.error('❌ Archive search initialization failed:', error);
        }
    }

    async setupSearch() {
        try {
            console.log('🔧 Setting up archive search controls...');

            // Hanya buat search controls jika belum ada
            let searchControls = this.container.querySelector('.archives-controls');

            if (!searchControls) {
                console.log('📝 Creating new search controls...');
                const searchHTML = `
                    <div class="archives-controls">
                        <div class="search-container" style="flex: 1; min-width: 300px;">
                            <input type="text" id="archiveSearch" placeholder="Cari buku berdasarkan judul, penulis, kategori, ISBN...">
                            <button class="btn btn-icon" id="archiveSearchBtn">🔍</button>
                        </div>
                        <select id="archiveCategoryFilter">
                            <option value="all">Semua Kategori</option>
                        </select>
                        <select id="archiveStatusFilter">
                            <option value="all">Semua Status</option>
                            <option value="Available">Tersedia</option>
                            <option value="On Loan">Dipinjam</option>
                        </select>
                        <button class="btn btn-primary" id="addArchiveBtn">+ Tambah Tulisan Dinas</button>
                    </div>
                `;
                this.container.insertAdjacentHTML('afterbegin', searchHTML);
            } else {
                console.log('ℹ️ Search controls already exist, reusing...');
                // Jika controls sudah ada, set flag untuk tidak load data duplikat
                this.shouldLoadInitialData = false;
            }

            await new Promise(resolve => setTimeout(resolve, 100));
            await this.loadCategories();
            await this.setupEventListeners();

        } catch (error) {
            console.error('❌ Error in archive search setup:', error);
            throw error;
        }
    }

    async setupEventListeners() {
        try {
            console.log('🔧 Setting up archive search event listeners...');

            // Gunakan event delegation untuk menghindari duplicate listeners
            this.container.addEventListener('input', this.handleSearchInput.bind(this));
            this.container.addEventListener('click', this.handleSearchClick.bind(this));
            this.container.addEventListener('change', this.handleFilterChange.bind(this));

            console.log('✅ Archive search event listeners setup successfully');

        } catch (error) {
            console.error('❌ Error setting up archive search event listeners:', error);
        }
    }

    // HANDLER BARU: Event delegation untuk input
    handleSearchInput(event) {
        if (event.target.id === 'archiveSearch') {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.performSearch();
            }, 500);
        }
    }

    // HANDLER BARU: Event delegation untuk klik
    handleSearchClick(event) {
        if (event.target.id === 'archiveSearchBtn' ||
            event.target.closest('#archiveSearchBtn')) {
            event.preventDefault();
            this.performSearch();
        }

        if (event.target.id === 'addArchiveBtn' ||
            event.target.closest('#addArchiveBtn')) {
            event.preventDefault();
            if (window.app && window.app.showAddArchivePage) {
                window.app.showAddArchivePage();
            }
        }
    }

    // HANDLER BARU: Event delegation untuk filter change
    handleFilterChange(event) {
        if (event.target.id === 'archiveCategoryFilter' ||
            event.target.id === 'archiveStatusFilter') {
            this.performSearch();
        }
    }

    async loadCategories() {
        try {
            console.log('🔄 Loading categories for archive search...');
            await new Promise(resolve => setTimeout(resolve, 200));

            let select = document.getElementById('archiveCategoryFilter');

            if (!select) {
                console.warn('archiveCategoryFilter element not found, creating one...');
                const searchControls = this.container.querySelector('.archives-controls');
                if (searchControls) {
                    const newSelect = document.createElement('select');
                    newSelect.id = 'archiveCategoryFilter';
                    newSelect.innerHTML = '<option value="all">Semua Kategori</option>';
                    searchControls.appendChild(newSelect);
                    select = newSelect;
                } else {
                    console.error('Cannot create category filter - search controls not found');
                    return;
                }
            }

            // Clear existing options except the first one
            select.innerHTML = '<option value="all">Semua Kategori</option>';

            // Get categories from database
            const categories = await window.dbService.getArchiveCategories();

            if (!categories || categories.length === 0) {
                console.log('ℹ️ No categories found in database');
                return;
            }

            console.log(`📚 Found ${categories.length} categories:`, categories);

            // Add categories to dropdown
            categories.forEach(category => {
                if (category && category.trim() !== '') {
                    const option = document.createElement('option');
                    option.value = category;
                    option.textContent = category;
                    select.appendChild(option);
                }
            });

            console.log(`✅ Successfully loaded ${categories.length} categories into filter`);

        } catch (error) {
            console.error('❌ Error loading categories:', error);
        }
    }

    async loadInitialArchives() {
        try {
            console.log('📚 Loading initial archives for search system...');
            // Hanya load data jika benar-benar diperlukan
            const currentGrid = document.querySelector('.archives-grid-container');
            if (!currentGrid || currentGrid.children.length === 0) {
                const archives = await window.dbService.getAllArchives();
                this.displayResults(archives);
            } else {
                console.log('ℹ️ Grid already has data, skipping initial load');
            }
        } catch (error) {
            console.error('Error loading initial archives:', error);
        }
    }

    async performSearch() {
        try {
            const searchInput = document.getElementById('archiveSearch');
            const categoryFilter = document.getElementById('archiveCategoryFilter');
            const statusFilter = document.getElementById('archiveStatusFilter');

            if (!searchInput || !categoryFilter || !statusFilter) {
                console.error('Search elements not found');
                return;
            }

            const query = searchInput.value.trim();
            const category = categoryFilter.value;
            const status = statusFilter.value;

            console.log('🔍 Performing archive search:', { query, category, status });

            let archives = [];

            if (query) {
                archives = await window.dbService.query(`
                    SELECT * FROM archives 
                    WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
                    OR category LIKE ? OR isbn LIKE ?
                    ORDER BY title ASC
                `, [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`]);
            } else {
                // Jika tidak ada query, tetap gunakan data yang sudah ada di grid
                const existingGrid = document.querySelector('.archives-grid-container');
                if (existingGrid && existingGrid.children.length > 0) {
                    console.log('ℹ️ Using existing grid data');
                    return; // Jangan ganggu grid yang sudah ada
                }
                archives = await window.dbService.getAllArchives();
            }

            // Apply filters
            if (category !== 'all') {
                archives = archives.filter(archive => archive.category === category);
            }

            if (status !== 'all') {
                archives = archives.filter(archive => archive.status === status);
            }

            console.log('✅ Archives found:', archives.length);
            this.displayResults(archives);

        } catch (error) {
            console.error('❌ Archive search error:', error);
            this.showError('Terjadi kesalahan saat mencari buku');
        }
    }

    displayResults(archives) {
        let container = document.getElementById('archivesGridContainer');

        if (!container) {
            console.warn('archivesGridContainer not found, creating one...');
            const gridHTML = `<div id="archivesGridContainer" class="archives-grid-container"></div>`;

            // Cari tempat yang tepat untuk menempatkan grid
            const searchControls = this.container.querySelector('.archives-controls');
            if (searchControls) {
                searchControls.insertAdjacentHTML('afterend', gridHTML);
            } else {
                this.container.insertAdjacentHTML('beforeend', gridHTML);
            }

            container = document.getElementById('archivesGridContainer');
            if (!container) {
                console.error('Failed to create archivesGridContainer');
                return;
            }
        }

        if (archives.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>📚 Tidak ada buku ditemukan</h3>
                    <p>Coba ubah kata kunci pencarian atau filter</p>
                </div>
            `;
            return;
        }

        // Gunakan method dari app instance jika ada
        if (window.app && typeof window.app.generateArchivesGrid === 'function') {
            container.innerHTML = `
                <div class="search-results-count">
                    Menampilkan ${archives.length} buku
                </div>
                ${window.app.generateArchivesGrid(archives)}
            `;
        } else {
            // Fallback implementation
            const archivesHTML = archives.map(archive => `
                <div class="archive-card" data-archive-id="${archive.id}">
                    <div class="archive-cover">
                        ${archive.cover_image ?
                    `<img src="${archive.cover_image}" alt="${archive.title}" 
                                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                                 style="width: 100%; height: 100%; object-fit: cover;">` :
                    `<div class="archive-cover-placeholder">📖</div>`
                }
                        <div class="archive-status ${archive.status === 'Available' ? 'available' : 'unavailable'}">
                            ${archive.status === 'Available' ? 'Tersedia' : 'Dipinjam'}
                        </div>
                    </div>
                    
                    <div class="archive-info">
                        <h4 class="archive-title" title="${archive.title}">${archive.title}</h4>
                        <p class="archive-author">${archive.author || 'Tidak diketahui'}</p>
                        <p class="archive-meta">
                            ${archive.year ? `Tahun: ${archive.year}` : ''}
                            ${archive.pages ? ` | ${archive.pages} halaman` : ''}
                        </p>
                        <div class="archive-category">${archive.category || 'Umum'}</div>
                        
                        <div class="archive-actions">
                            ${archive.pdf_file ? `
                                <button class="btn btn-sm btn-success" onclick="app.readArchive(${archive.id})" 
                                        title="Baca Arsip">
                                    📖 Baca Arsip
                                </button>
                            ` : ''}
                            
                            ${archive.status === 'Available' ? `
                                <button class="btn btn-sm btn-primary" onclick="app.borrowArchiveFromGrid(${archive.id})" 
                                        title="Pinjam Buku">
                                    📋 Pinjam
                                </button>
                            ` : `
                                <button class="btn btn-sm btn-secondary" disabled title="Buku Sedang Dipinjam">
                                    ❌ Dipinjam
                                </button>
                            `}
                            
                            <button class="btn btn-sm btn-info" onclick="app.viewArchiveDetail(${archive.id})">
                                👁️ Detail
                            </button>
                        
                            ${window.authService && window.authService.isAdmin ? `
                                <button class="btn btn-sm btn-warning" onclick="app.editArchive(${archive.id})">
                                    ✏️ Edit
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="app.deleteArchive(${archive.id})">
                                    🗑️ Hapus
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `).join('');

            container.innerHTML = `
                <div class="search-results-count">
                    Menampilkan ${archives.length} buku
                </div>
                <div class="archives-grid">
                    ${archivesHTML}
                </div>
            `;
        }
    }

    // Cleanup method untuk menghindari memory leaks
    destroy() {
        if (this.container) {
            this.container.removeEventListener('input', this.handleSearchInput);
            this.container.removeEventListener('click', this.handleSearchClick);
            this.container.removeEventListener('change', this.handleFilterChange);
        }
        clearTimeout(this.searchTimeout);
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
        const existingControls = this.container.querySelector('.archives-controls');
        if (existingControls) {
            existingControls.remove();
        }

        const searchHTML = `
            <div class="archives-controls">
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
        // Global search - gunakan universal search
        const globalSearchInput = document.getElementById('globalSearch');
        if (globalSearchInput) {
            let timeout;
            globalSearchInput.addEventListener('input', (e) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    if (window.universalSearch) {
                        window.universalSearch.handleGlobalSearch(e.target.value);
                    }
                }, 300);
            });

            globalSearchInput.addEventListener('focus', () => {
                if (window.universalSearch && globalSearchInput.value.length >= 2) {
                    window.universalSearch.showSearchDropdown();
                }
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.search-container')) {
                    if (window.universalSearch) {
                        window.universalSearch.hideSearchDropdown();
                    }
                }
            });
        }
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
            <div class="archives-controls">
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

    async performSearch(query) {
        const results = [];
        const searchTerm = `%${query}%`;

        try {
            // Search books/archives
            const archives = await window.dbService.query(`
            SELECT * FROM archives 
            WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? 
            OR category LIKE ? OR isbn LIKE ? OR synopsis LIKE ?
            ORDER BY 
                CASE 
                    WHEN title LIKE ? THEN 1
                    WHEN author LIKE ? THEN 2
                    ELSE 3
                END,
                title ASC
            LIMIT 15
        `, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm,
                `%${query}%`, `%${query}%`]);

            archives.forEach(archive => {
                results.push({
                    type: 'archive',
                    id: archive.id,
                    title: archive.title,
                    author: archive.author,
                    category: archive.category,
                    status: archive.status,
                    icon: '📚',
                    subtitle: `${archive.author || 'Penulis tidak diketahui'} • ${archive.category || 'Tanpa kategori'}`,
                    statusBadge: this.getArchiveStatusBadge(archive.status),
                    action: () => this.navigateToArchive(archive.id)
                });
            });

            // Search visitors
            const visitors = await window.dbService.query(`
            SELECT * FROM visitors 
            WHERE name LIKE ? OR identity_number LIKE ? OR institution LIKE ?
            OR visit_purpose LIKE ?
            ORDER BY name ASC
            LIMIT 10
        `, [searchTerm, searchTerm, searchTerm, searchTerm]);

            visitors.forEach(visitor => {
                results.push({
                    type: 'visitor',
                    id: visitor.id,
                    title: visitor.name,
                    author: visitor.identity_number,
                    category: visitor.institution,
                    status: 'active',
                    icon: '👤',
                    subtitle: `${visitor.identity_number || 'No ID'} • ${visitor.institution || 'Tidak ada institusi'}`,
                    statusBadge: '<span class="status-badge active">Aktif</span>',
                    action: () => this.navigateToVisitor(visitor.id)
                });
            });

            // Search loans
            const loans = await window.dbService.query(`
            SELECT l.*, a.title, v.name as visitor_name
            FROM loans l
            LEFT JOIN archives a ON l.archive_id = a.id
            LEFT JOIN visitors v ON l.visitor_id = v.id
            WHERE a.title LIKE ? OR v.name LIKE ? OR l.status LIKE ?
            ORDER BY l.loan_date DESC
            LIMIT 10
        `, [searchTerm, searchTerm, searchTerm]);

            loans.forEach(loan => {
                const isOverdue = new Date(loan.return_date) < new Date() && loan.status === 'On Loan';
                results.push({
                    type: 'loan',
                    id: loan.id,
                    title: loan.title,
                    author: loan.visitor_name,
                    category: `Pinjaman - ${loan.status}`,
                    status: loan.status,
                    icon: '📋',
                    subtitle: `Oleh: ${loan.visitor_name} • ${loan.loan_date}`,
                    statusBadge: this.getLoanStatusBadge(loan.status, isOverdue),
                    action: () => this.navigateToLoan(loan.id)
                });
            });

            return results;

        } catch (error) {
            console.error('❌ Database search error:', error);
            throw error;
        }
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
        window.app = new DigitalArchiveApp();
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