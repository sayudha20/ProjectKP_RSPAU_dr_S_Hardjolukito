// Authentication service
class AuthService {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
    }

    // Function signature accepts 3 arguments
    async login(username, password, role) {
        try {
            // Wait for database ready
            console.log('🔐 Starting login process...');
            await new Promise((resolve) => {
                const timeout = setTimeout(() => {
                    console.log('⚠️ Database timeout, continuing anyway...');
                    resolve();
                }, 3000);

                const onReady = () => {
                    clearTimeout(timeout);
                    console.log('✅ Database ready event received');
                    resolve();
                };

                if (typeof window.dbService !== 'undefined' && window.dbService) {
                    console.log('✅ Database service already available');
                    clearTimeout(timeout);
                    resolve();
                    return;
                }

                document.addEventListener('database-ready', onReady, { once: true });

                const checkInterval = setInterval(() => {
                    if (typeof window.dbService !== 'undefined' && window.dbService) {
                        clearInterval(checkInterval);
                        clearTimeout(timeout);
                        console.log('✅ Database service found via interval check');
                        resolve();
                    }
                }, 100);
            });

            // Log the role received from login.html before calling dbService
            console.log(`🔐 Authenticating user '${username}' for UI role '${role}'...`);

            // Ensure 3 arguments are passed to dbService.authenticateUser
            const user = await window.dbService.authenticateUser(username, password, role);

            if (user) {
                // Login successful
                this.currentUser = {
                    id: user.id,
                    username: user.username,
                    full_name: user.full_name,
                    role: user.role // Store the role received FROM the database
                };
                this.isAuthenticated = true;

                // Save session/local storage
                if (document.getElementById('rememberMe')?.checked) {
                    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                }
                try {
                    sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                } catch (e) {
                    console.warn('Could not write sessionStorage for currentUser', e);
                }

                // Show success message
                const welcomeMessage = `Selamat datang, ${this.currentUser.full_name || this.currentUser.username}!`;
                if (window.showMessage) {
                    window.showMessage(welcomeMessage, 'success');
                } else {
                    try { alert(welcomeMessage); } catch(e){/*ignore*/}
                }

                // Delay redirect slightly
                await new Promise(res => setTimeout(res, 700));

                // === REDIRECTION LOGIC (Refined) ===
                // Redirect based ONLY on the role returned from the database
                try {
                    const dbRole = (this.currentUser.role || '').toLowerCase(); // Use role from DB response
                    console.log(`Login success. User role from DB: ${dbRole}. Redirecting...`);

                    if (dbRole === 'admin_arsip') { // Role associated with archive module
                        window.location.href = 'dashboard_archives.html';
                    } else if (dbRole === 'admin') { // Role associated with library module
                        window.location.href = 'dashboard_library.html';
                    } else {
                        // Unknown role received from DB? Fallback or error.
                        console.error('Unknown user role received from database after login:', dbRole);
                        alert(`Login berhasil, tetapi role pengguna (${dbRole}) tidak dikenali. Mengarahkan ke dashboard perpustakaan.`);
                        window.location.href = 'dashboard_library.html'; // Default redirect
                    }
                } catch (e) {
                    console.warn('Redirect failed after login:', e);
                    window.location.href = 'dashboard_library.html'; // Fallback redirect
                }
                // === END REDIRECTION LOGIC ===

                return { success: true, user: this.currentUser };

            } else {
                // Authentication failed
                const failMessage = 'Username, password, atau modul salah';
                if (window.showMessage) {
                    window.showMessage(failMessage, 'error');
                } else {
                    try { alert(failMessage); } catch(e){/*ignore*/}
                }
                return { success: false, message: failMessage };
            }
        } catch (error) {
            console.error('Login error in AuthService:', error);
            if (window.showMessage) window.showMessage('Terjadi kesalahan saat login', 'error');
            return { success: false, message: 'Terjadi kesalahan saat login' };
        }
    }

    logout() {
        this.currentUser = null;
        this.isAuthenticated = false;
        localStorage.removeItem('currentUser');
        try {
            sessionStorage.removeItem('currentUser');
        } catch (e) {
            console.warn('Could not remove sessionStorage currentUser', e);
        }
    }

    getCurrentUser() {
        // Try reading from sessionStorage first if currentUser is null
         if (!this.currentUser) {
             try {
                 const storedUser = sessionStorage.getItem('currentUser');
                 if (storedUser) {
                     this.currentUser = JSON.parse(storedUser);
                     this.isAuthenticated = true; // Assume authenticated if user data exists
                 }
             } catch (e) {
                  console.warn('Could not read sessionStorage for currentUser on getCurrentUser', e);
             }
         }
        // Fallback to localStorage if still null
         if (!this.currentUser) {
              try {
                  const storedUser = localStorage.getItem('currentUser');
                  if (storedUser) {
                      this.currentUser = JSON.parse(storedUser);
                      this.isAuthenticated = true;
                  }
              } catch (e) {
                   console.warn('Could not read localStorage for currentUser on getCurrentUser', e);
              }
         }
        return this.currentUser;
    }


    isLoggedIn() {
         // Check if currentUser is set, or try to load from storage
         if (this.isAuthenticated && this.currentUser) {
             return true;
         }
         // Attempt to load user if not already loaded
         this.getCurrentUser();
         return this.isAuthenticated;
    }

    // Check if user has specific role
    hasRole(role) {
         const user = this.getCurrentUser(); // Ensure user is loaded
        return this.isAuthenticated && user && user.role === role;
    }

    // Check if user is admin (library admin)
    isAdmin() {
        return this.hasRole('admin');
    }
     
     // Check if user is archive admin
     isArchiveAdmin() {
         return this.hasRole('admin_arsip');
     }

    // Initialize auth state from localStorage or sessionStorage
    init() {
         this.getCurrentUser(); // Use the logic inside getCurrentUser to load state
         console.log('AuthService initialized. User:', this.currentUser ? this.currentUser.username : 'None', 'Authenticated:', this.isAuthenticated);
    }
}

// --- Fallback global toast ---
if (!window.showMessage) {
    window.showMessage = function (message, type = 'info') {
        try {
            const div = document.createElement('div');
            div.className = `message-toast ${type}`;
            div.textContent = message;
            Object.assign(div.style, {
                position: 'fixed', right: '20px', top: '20px', zIndex: 11000,
                padding: '10px 14px', borderRadius: '6px', color: '#fff',
                background: type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#0078a8',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)', opacity: '1', transition: 'opacity 0.3s ease-out'
            });
            document.body.appendChild(div);
             setTimeout(() => {
                 div.style.opacity = '0';
                 setTimeout(() => { if (div.parentElement) div.parentElement.removeChild(div); }, 300);
             }, 3500);
        } catch (e) {
            try { alert(message); } catch (ee) { /* ignore */ }
        }
    };
}

// Create global auth instance and initialize
window.authService = new AuthService();
window.authService.init(); // ensure initial state restored if any