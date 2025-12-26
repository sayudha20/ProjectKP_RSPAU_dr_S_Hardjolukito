// PDF Viewer dengan kontrol mouse dan keyboard yang advanced
class PDFViewer {
    constructor() {
        this.currentBook = null;
        this.pdfDoc = null;
        this.currentPage = 1;
        this.totalPages = 0;
        this.scale = 1.5;
        this.isOpen = false;
        this.annotations = new Map();
        this.currentTool = 'cursor';
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.penColor = '#FF0000';
        this.penSize = 3;
        this.highlighterColor = '#FFFF00';
        this.highlighterSize = 10;
        this.annotationMode = false;
        this.canvas = null;
        this.ctx = null;
        this.pdfPage = null;
        this.viewport = null;
        this.baseScale = 1.5;
        this.isPanning = false;
        this.lastPanX = 0;
        this.lastPanY = 0;
        this.canvasX = 0;
        this.canvasY = 0;
        this.maxCanvasX = 0;
        this.maxCanvasY = 0;
        this.isRendering = false;
        this.renderQueue = [];
        this.pdfLib = null;
        this.isExporting = false;
        this.boundHideDropdown = null;

        // Variabel untuk mouse controls
        this.isPanning = false;
        this.lastPanX = 0;
        this.lastPanY = 0;
        this.canvasX = 0;
        this.canvasY = 0;
        this.maxCanvasX = 0;
        this.maxCanvasY = 0;

        // Variabel untuk rendering
        this.isRendering = false;
        this.renderQueue = [];

        console.log('PDFViewer instance created');
    }

    // METHOD OPENPDF - INI YANG HILANG!
    async openPDF(itemId, itemType = 'book') {
        try {
            console.log(`Opening PDF for ${itemType} ID:`, itemId);

            if (!window.dbService) {
                throw new Error('Database service belum siap');
            }

            let item;

            // Cari item berdasarkan tipe
            if (itemType === 'archive') {
                item = await window.dbService.getArchiveById(itemId);
                if (!item) {
                    throw new Error('Arsip tidak ditemukan');
                }
            } else if (itemType === 'book') {
                item = await window.dbService.getBookById(itemId);
                if (!item) {
                    throw new Error('Buku tidak ditemukan');
                }
            } else {
                throw new Error('Tipe item tidak valid');
            }

            if (!item.pdf_file) {
                throw new Error(`${itemType === 'archive' ? 'Arsip' : 'Buku'} tidak memiliki file PDF`);
            }

            this.currentBook = item; // Tetap gunakan currentBook untuk kompatibilitas
            await this.showPDFViewer();

        } catch (error) {
            console.error('Error opening PDF:', error);
            if (window.app && window.app.showMessage) {
                window.app.showMessage('Gagal membuka PDF: ' + error.message, 'error');
            } else {
                alert('Gagal membuka PDF: ' + error.message);
            }
        }
    }

    async showPDFViewer() {
        console.log('Showing PDF viewer for:', this.currentBook.title);

        const pdfViewerHTML = `
            <div class="pdf-viewer-overlay" id="pdfViewer">
                <div class="pdf-viewer-container">
                    <!-- Header -->
                    <div class="pdf-header">
                        <div class="pdf-title">
                            <button class="btn btn-icon" onclick="window.pdfViewer.close()">
                                ← Kembali
                            </button>
                            <h3>${this.currentBook.title}</h3>
                            <span class="page-info" id="currentPageInfo">Halaman 1 / 0</span>
                        </div>
                            <div class="header-controls">
                                <div class="download-dropdown">
                                    <button class="btn btn-primary" onclick="window.pdfViewer.toggleDownloadDropdown()">
                                        💾 Unduh PDF dengan Coretan
                                    </button>
                                    <div class="download-options" id="downloadOptions" style="display: none;">
                                        <a href="#" class="download-option" onclick="window.pdfViewer.downloadAnnotatedPDF()">
                                            📘 PDF dengan Coretan (Embedded)
                                        </a>
                                        <a href="#" class="download-option" onclick="window.pdfViewer.downloadAsImage()">
                                            📷 Gambar dengan Coretan
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                    <!-- Main Toolbar - Selalu Tampil -->
                    <div class="main-toolbar">
                        <div class="tool-group">
                            <button class="tool-btn ${!this.annotationMode ? 'active' : ''}" 
                                    onclick="window.pdfViewer.setAnnotationMode(false)">
                                🖱️ Mode Baca
                            </button>
                            <button class="tool-btn ${this.annotationMode ? 'active' : ''}" 
                                    onclick="window.pdfViewer.setAnnotationMode(true)">
                                ✏️ Mode Coret
                            </button>
                        </div>

                        <div class="tool-group">
                            <button class="tool-btn" onclick="window.pdfViewer.zoomOut()">-</button>
                            <span class="zoom-level">${Math.round(this.scale * 100)}%</span>
                            <button class="btn btn-icon" onclick="window.pdfViewer.zoomIn()">+</button>
                            <button class="tool-btn" onclick="window.pdfViewer.resetView()">
                                🔄 Reset View
                            </button>
                        </div>

                        <div class="tool-group">
                            <button class="tool-btn" onclick="window.pdfViewer.previousPage()" id="prevPageBtn">‹ Prev</button>
                            <input type="number" class="page-input" id="pageInput" value="1" min="1" 
                                   onchange="window.pdfViewer.goToPage(this.value)">
                            <button class="tool-btn" onclick="window.pdfViewer.nextPage()" id="nextPageBtn">Next ›</button>
                        </div>

                        <div class="tool-group help-text">
                            <small>
                                <strong>Controls:</strong> 
                                Scroll = Vertical Pan | 
                                Shift+Scroll = Horizontal Pan | 
                                Ctrl+Scroll = Zoom
                            </small>
                        </div>
                    </div>

                    <!-- Annotation Tools - Hanya di Mode Coret -->
                    <div class="annotation-toolbar" style="display: ${this.annotationMode ? 'flex' : 'none'}">
                        <div class="tool-group">
                            <button class="tool-btn ${this.currentTool === 'pen' ? 'active' : ''}" 
                                    onclick="window.pdfViewer.setTool('pen')">
                                ✏️ Ballpoint
                            </button>
                            <button class="tool-btn ${this.currentTool === 'highlighter' ? 'active' : ''}" 
                                    onclick="window.pdfViewer.setTool('highlighter')">
                                🖍️ Stabilo
                            </button>
                            <button class="tool-btn" onclick="window.pdfViewer.clearPageAnnotations()">
                                🗑️ Hapus Coretan
                            </button>
                            <button class="tool-btn" onclick="window.pdfViewer.undo()">
                                ↩️ Undo
                            </button>
                        </div>

                        <div class="tool-group">
                            <label>Warna:</label>
                            <select onchange="window.pdfViewer.setColor(this.value)">
                                <option value="#FF0000">Merah</option>
                                <option value="#0000FF">Biru</option>
                                <option value="#00FF00">Hijau</option>
                                <option value="#000000">Hitam</option>
                                <option value="#FFFF00">Kuning</option>
                            </select>
                            
                            <label>Ukuran:</label>
                            <select onchange="window.pdfViewer.setSize(this.value)">
                                <option value="2">Tipis</option>
                                <option value="4" selected>Sedang</option>
                                <option value="6">Tebal</option>
                                <option value="10">Sangat Tebal</option>
                            </select>
                        </div>
                    </div>

                    <!-- PDF Canvas Container dengan overflow -->
                        <div class="pdf-canvas-container" id="pdfCanvasContainer">
                            <div class="pdf-render-container" id="pdfRenderContainer">
                                <canvas id="pdfCanvas"></canvas>
                                <canvas id="tempCanvas" style="position: absolute; left: 0; top: 0; z-index: 10; pointer-events: none; display: none;"></canvas>
                            </div>
                        </div>

                    <div class="pdf-footer">
                        <small>
                            <strong>Controls:</strong> 
                            Mouse Wheel = Scroll Vertikal • 
                            Shift + Mouse Wheel = Scroll Horizontal • 
                            Ctrl + Mouse Wheel = Zoom • 
                            Drag = Pan
                        </small>
                    </div>
                </div>
            </div>
        `;

        const container = document.createElement('div');
        container.innerHTML = pdfViewerHTML;
        document.body.appendChild(container);

        await this.initializePDFViewer();
        this.isOpen = true;
    }

    // Tambahkan method ini di class PDFViewer
    toggleDownloadDropdown() {
        const downloadOptions = document.getElementById('downloadOptions');
        if (!downloadOptions) return;

        if (downloadOptions.style.display === 'block') {
            this.hideDownloadDropdown();
        } else {
            this.showDownloadDropdown();
        }
    }

    showDownloadDropdown() {
        const downloadOptions = document.getElementById('downloadOptions');
        if (downloadOptions) {
            downloadOptions.style.display = 'block';

            // Tambahkan event listener untuk menutup dropdown ketika klik di luar
            setTimeout(() => {
                document.addEventListener('click', this.boundHideDropdown);
            }, 10);
        }
    }

    hideDownloadDropdown() {
        const downloadOptions = document.getElementById('downloadOptions');
        if (downloadOptions) {
            downloadOptions.style.display = 'none';
            document.removeEventListener('click', this.boundHideDropdown);
        }
    }

    // Method untuk handle click outside (harus di-bind di constructor)
    setupDropdownEvents() {
        this.boundHideDropdown = this.handleClickOutside.bind(this);
    }

    handleClickOutside(event) {
        const downloadDropdown = document.querySelector('.download-dropdown');
        const downloadOptions = document.getElementById('downloadOptions');

        if (downloadDropdown && downloadOptions &&
            !downloadDropdown.contains(event.target) &&
            downloadOptions.style.display === 'block') {
            this.hideDownloadDropdown();
        }
    }

    async initializePDFViewer() {
        try {
            const pdfjsLib = await this.loadPDFJS();

            const loadingTask = pdfjsLib.getDocument(this.currentBook.pdf_file);
            this.pdfDoc = await loadingTask.promise;
            this.totalPages = this.pdfDoc.numPages;

            console.log('PDF loaded:', this.totalPages, 'pages');

            this.canvas = document.getElementById('pdfCanvas');
            this.ctx = this.canvas.getContext('2d');

            this.tempCanvas = document.getElementById('tempCanvas');
            this.tempCtx = this.tempCanvas.getContext('2d');

            this.pdfContainer = document.getElementById('pdfCanvasContainer');
            this.renderContainer = document.getElementById('pdfRenderContainer');

            await this.loadSavedAnnotations();

            // PERBAIKAN: Setup dropdown events
            this.setupDropdownEvents();

            setTimeout(async () => {
                await this.renderPage(this.currentPage);

                this.setupCanvasEvents();
                this.setupMouseControls();
                this.setupKeyboardControls();
                this.updateUI();
            }, 100);

        } catch (error) {
            console.error('Error initializing PDF viewer:', error);
            throw error;
        }
    }

    async loadPDFJS() {
        if (typeof window.pdfjsLib !== 'undefined') {
            return window.pdfjsLib;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
        document.head.appendChild(script);

        return new Promise((resolve) => {
            script.onload = () => {
                window.pdfjsLib = pdfjsLib;
                pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
                resolve(pdfjsLib);
            };
        });
    }

    // Tambahkan method untuk setup temp canvas position
    setupTempCanvasPosition() {
        if (!this.tempCanvas || !this.renderContainer) return;

        // Pastikan temp canvas mengikuti posisi main canvas
        this.tempCanvas.style.position = 'absolute';
        this.tempCanvas.style.left = '0';
        this.tempCanvas.style.top = '0';
        this.tempCanvas.style.zIndex = '10';
        this.tempCanvas.style.pointerEvents = 'none';
        this.tempCanvas.style.display = 'none'; // Sembunyikan sampai needed
    }

    // Dalam method renderPage(), tambahkan perbaikan untuk rendering
    async renderPage(pageNum) {
        if (!this.pdfDoc || this.isRendering) {
            this.renderQueue.push(pageNum);
            return;
        }

        try {
            this.isRendering = true;
            this.currentPage = pageNum;
            this.pdfPage = await this.pdfDoc.getPage(pageNum);

            this.viewport = this.pdfPage.getViewport({ scale: this.scale });

            // Set canvas dimensions
            this.canvas.width = this.viewport.width;
            this.canvas.height = this.viewport.height;
            this.tempCanvas.width = this.viewport.width;
            this.tempCanvas.height = this.viewport.height;

            // Clear canvas
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Render PDF page
            const renderContext = {
                canvasContext: this.ctx,
                viewport: this.viewport
            };

            await this.pdfPage.render(renderContext).promise;

            // PERBAIKAN: Render annotations SETELAH PDF
            this.renderAnnotations();

            // Setup temp canvas position
            this.setupTempCanvasPosition();

            if (!this.isDrawing && !this.isPanning) {
                this.canvasX = 0;
                this.canvasY = 0;
            }

            this.calculateMaxPan();

            setTimeout(() => {
                this.updateUI();
            }, 50);

        } catch (error) {
            console.error('Error rendering page:', error);
        } finally {
            this.isRendering = false;

            if (this.renderQueue.length > 0) {
                const nextPage = this.renderQueue.shift();
                setTimeout(() => this.renderPage(nextPage), 100);
            }
        }
    }


    renderAnnotations() {
        if (!this.ctx || !this.annotations.has(this.currentPage)) return;

        const pageAnnotations = this.annotations.get(this.currentPage);
        if (!pageAnnotations || pageAnnotations.length === 0) return;

        const baseViewport = this.pdfPage.getViewport({ scale: this.baseScale });
        const scaleRatio = this.scale / this.baseScale; // Ratio untuk scaling annotations

        console.log('🎨 RENDER ANNOTATIONS - Scale Info:', {
            currentScale: this.scale,
            baseScale: this.baseScale,
            scaleRatio: scaleRatio,
            canvasWidth: this.canvas.width,
            canvasHeight: this.canvas.height
        });

        // Render semua annotations dengan SCALE YANG BENAR
        pageAnnotations.forEach(annotation => {
            this.ctx.strokeStyle = annotation.color;
            this.ctx.lineWidth = annotation.size * scaleRatio; // ← SCALE line width
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';

            if (annotation.tool === 'highlighter') {
                this.ctx.globalAlpha = 0.4;
            } else {
                this.ctx.globalAlpha = 1.0;
            }

            this.ctx.beginPath();
            const points = annotation.points;
            if (points.length > 0) {
                // APPLY SCALE ke koordinat normalisasi
                this.ctx.moveTo(points[0].x * scaleRatio, points[0].y * scaleRatio);
                for (let i = 1; i < points.length; i++) {
                    this.ctx.lineTo(points[i].x * scaleRatio, points[i].y * scaleRatio);
                }
            }
            this.ctx.stroke();
        });

        this.ctx.globalAlpha = 1.0;
    }

    setupCanvasEvents() {
        if (!this.canvas) return;

        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());

        this.canvas.addEventListener('touchstart', (e) => {
            if (!this.annotationMode) return;
            e.preventDefault();
            this.startDrawing(e.touches[0]);
        });
        this.canvas.addEventListener('touchmove', (e) => {
            if (!this.annotationMode) return;
            e.preventDefault();
            this.draw(e.touches[0]);
        });
        this.canvas.addEventListener('touchend', () => this.stopDrawing());
    }

    setupMouseControls() {
        if (!this.canvas || !this.pdfContainer) return;

        // PERBAIKAN: Wheel events untuk zoom dan pan
        this.pdfContainer.addEventListener('wheel', (e) => {
            e.preventDefault();

            console.log('Wheel event:', {
                ctrlKey: e.ctrlKey,
                shiftKey: e.shiftKey,
                deltaY: e.deltaY,
                deltaX: e.deltaX
            });

            if (e.ctrlKey || e.metaKey) {
                // Ctrl + Scroll = Zoom
                this.handleZoomScroll(e);
            } else if (e.shiftKey) {
                // Shift + Scroll = Horizontal Pan
                this.handleHorizontalScroll(e);
            } else {
                // Scroll biasa = Vertical Pan
                this.handleVerticalScroll(e);
            }
        }, { passive: false });

        // Mouse events untuk panning
        this.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0 && !this.annotationMode) {
                this.startPanning(e);
            }
        });

        // PERBAIKAN: Gunakan document untuk mousemove dan mouseup
        document.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                this.doPanning(e);
            }
        });

        document.addEventListener('mouseup', () => {
            this.stopPanning();
        });

        // Double click untuk zoom fit
        this.canvas.addEventListener('dblclick', (e) => {
            if (!this.annotationMode) {
                this.zoomToPoint(e.clientX, e.clientY, this.scale * 1.2);
            }
        });

        // Context menu prevent default (right click)
        this.canvas.addEventListener('contextmenu', (e) => {
            if (!this.annotationMode) {
                e.preventDefault();
            }
        });
    }

    setupKeyboardControls() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (!this.isOpen) return;

            // Keyboard shortcuts
            if (e.ctrlKey) {
                switch (e.code) {
                    case 'Equal': // Ctrl + +
                    case 'NumpadAdd':
                        e.preventDefault();
                        this.zoomIn();
                        break;
                    case 'Minus': // Ctrl + -
                    case 'NumpadSubtract':
                        e.preventDefault();
                        this.zoomOut();
                        break;
                    case 'Digit0': // Ctrl + 0
                        e.preventDefault();
                        this.resetView();
                        break;
                }
            }

            // Arrow keys untuk panning (hanya di mode baca)
            if (!this.annotationMode) {
                const panAmount = 50;
                switch (e.code) {
                    case 'ArrowUp':
                        e.preventDefault();
                        this.canvasY = Math.min(this.canvasY + panAmount, 0);
                        this.updateCanvasPosition();
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        this.canvasY = Math.max(this.canvasY - panAmount, -this.maxCanvasY);
                        this.updateCanvasPosition();
                        break;
                    case 'ArrowLeft':
                        e.preventDefault();
                        this.canvasX = Math.min(this.canvasX + panAmount, 0);
                        this.updateCanvasPosition();
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        this.canvasX = Math.max(this.canvasX - panAmount, -this.maxCanvasX);
                        this.updateCanvasPosition();
                        break;
                }
            }
        });
    }

    handleZoomScroll(e) {
        const zoomIntensity = 0.1;
        const wheel = e.deltaY < 0 ? 1 : -1;
        const zoom = Math.exp(wheel * zoomIntensity);

        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left - this.canvasX;
        const mouseY = e.clientY - rect.top - this.canvasY;

        this.zoomToPoint(mouseX, mouseY, this.scale * zoom);
    }

    handleVerticalScroll(e) {
        if (this.annotationMode) return;

        // PERBAIKAN BESAR: Tingkatkan base scroll amount dan buat lebih responsif
        const baseScrollAmount = 160; // Ditingkatkan dari 50 ke 80
        const scaleFactor = Math.max(1, this.scale); // Gunakan scale langsung, bukan dibagi 2

        // PERBAIKAN: Buat scroll amount lebih proporsional dengan ukuran konten
        const contentBasedScroll = Math.max(50, this.canvas.height * 0.05); // Minimal 50px, atau 5% dari tinggi canvas
        const scrollAmount = (e.deltaY > 0 ? baseScrollAmount : -baseScrollAmount) * scaleFactor + contentBasedScroll;

        console.log('🔄 Vertical scroll - IMPROVED V3:', {
            deltaY: e.deltaY,
            baseScrollAmount: baseScrollAmount,
            scaleFactor: scaleFactor,
            contentBasedScroll: contentBasedScroll,
            finalScrollAmount: scrollAmount,
            currentY: this.canvasY,
            maxY: this.maxCanvasY,
            scale: this.scale,
            canvasHeight: this.canvas?.height
        });

        // PERBAIKAN: Selalu izinkan scrolling ketika scale > 1.0
        if (this.scale > 1.0 || this.maxCanvasY > 0) {
            let newY = this.canvasY - scrollAmount;

            // PERBAIKAN: Gunakan maxCanvasY yang sudah dihitung dengan margin buffer yang lebih besar
            newY = Math.min(Math.max(newY, -this.maxCanvasY), 0);

            console.log('📍 New Y position - IMPROVED V3:', newY, 'Max Y:', this.maxCanvasY);

            // PERBAIKAN: Selalu update jika ada perubahan
            if (newY !== this.canvasY) {
                this.canvasY = newY;
                this.updateCanvasPosition();
            }

            e.preventDefault();
        } else {
            console.log('⏹️ No vertical scrolling needed - canvas fits perfectly at current scale');
            e.preventDefault();
        }
    }

    handleHorizontalScroll(e) {
        if (this.annotationMode) return;

        // PERBAIKAN BESAR: Tingkatkan base scroll amount dan buat lebih responsif
        const baseScrollAmount = 80; // Ditingkatkan dari 50 ke 80
        const scaleFactor = Math.max(1, this.scale); // Gunakan scale langsung, bukan dibagi 2

        // PERBAIKAN: Buat scroll amount lebih proporsional dengan ukuran konten
        const contentBasedScroll = Math.max(50, this.canvas.width * 0.05); // Minimal 50px, atau 5% dari lebar canvas
        const scrollAmount = (e.deltaY > 0 ? baseScrollAmount : -baseScrollAmount) * scaleFactor + contentBasedScroll;

        console.log('🔄 Horizontal scroll - IMPROVED V3:', {
            deltaY: e.deltaY,
            baseScrollAmount: baseScrollAmount,
            scaleFactor: scaleFactor,
            contentBasedScroll: contentBasedScroll,
            finalScrollAmount: scrollAmount,
            currentX: this.canvasX,
            maxX: this.maxCanvasX,
            scale: this.scale,
            canvasWidth: this.canvas?.width
        });

        // PERBAIKAN: Selalu izinkan scrolling ketika scale > 1.0
        if (this.scale > 1.0 || this.maxCanvasX > 0) {
            let newX = this.canvasX - scrollAmount;

            // PERBAIKAN: Gunakan maxCanvasX yang sudah dihitung dengan margin buffer yang lebih besar
            newX = Math.min(Math.max(newX, -this.maxCanvasX), 0);

            console.log('📍 New X position - IMPROVED V3:', newX, 'Max X:', this.maxCanvasX);

            if (newX !== this.canvasX) {
                this.canvasX = newX;
                this.updateCanvasPosition();
            }

            e.preventDefault();
        } else {
            console.log('⏹️ No horizontal scrolling needed - canvas fits perfectly at current scale');
            e.preventDefault();
        }
    }

    startPanning(e) {
        if (this.annotationMode) return;

        this.isPanning = true;
        this.lastPanX = e.clientX;
        this.lastPanY = e.clientY;
        this.canvas.style.cursor = 'grabbing';
        e.preventDefault();
    }

    doPanning(e) {
        if (!this.isPanning) return;

        // PERBAIKAN: Pastikan lastPanX dan lastPanY ada nilainya
        if (this.lastPanX === undefined || this.lastPanY === undefined) {
            this.lastPanX = e.clientX;
            this.lastPanY = e.clientY;
            return;
        }

        const deltaX = e.clientX - this.lastPanX;
        const deltaY = e.clientY - this.lastPanY;

        console.log('Panning:', {
            deltaX: deltaX,
            deltaY: deltaY,
            lastX: this.lastPanX,
            lastY: this.lastPanY,
            currentX: this.canvasX,
            currentY: this.canvasY
        });

        let newX = this.canvasX + deltaX;
        let newY = this.canvasY + deltaY;

        // PERBAIKAN: Batasi panning dalam bounds yang benar
        newX = Math.min(Math.max(newX, -this.maxCanvasX), 0);
        newY = Math.min(Math.max(newY, -this.maxCanvasY), 0);

        console.log('New pan position:', { newX, newY });

        // PERBAIKAN: Update jika ada perubahan
        if (newX !== this.canvasX || newY !== this.canvasY) {
            this.canvasX = newX;
            this.canvasY = newY;
            this.updateCanvasPosition();
        }

        this.lastPanX = e.clientX;
        this.lastPanY = e.clientY;
        e.preventDefault();
    }

    stopPanning() {
        this.isPanning = false;
        if (!this.annotationMode) {
            this.canvas.style.cursor = 'default';
        }
    }

    // Tambahkan method ini untuk debugging
    debugPanState() {
        console.log('🐛 DEBUG PAN STATE:', {
            scale: this.scale,
            canvasX: this.canvasX,
            canvasY: this.canvasY,
            maxCanvasX: this.maxCanvasX,
            maxCanvasY: this.maxCanvasY,
            canvasWidth: this.canvas?.width,
            canvasHeight: this.canvas?.height,
            containerWidth: this.pdfContainer?.getBoundingClientRect().width,
            containerHeight: this.pdfContainer?.getBoundingClientRect().height,
            canScrollVertically: this.maxCanvasY > 0 || this.scale > 1.0,
            canScrollHorizontally: this.maxCanvasX > 0 || this.scale > 1.0
        });
    }

    // PERBAIKAN: Perbaiki method zoomToPoint
    zoomToPoint(mouseX, mouseY, newScale) {
        // PERBAIKAN: Batasi zoom dengan range yang reasonable
        newScale = Math.max(0.3, Math.min(5.0, newScale));

        // Jika scale tidak berubah, tidak perlu melakukan apa-apa
        if (Math.abs(newScale - this.scale) < 0.01) return;

        const oldScale = this.scale;
        const zoomFactor = newScale / oldScale;

        // PERBAIKAN: Hitung posisi zoom yang benar relatif terhadap container
        const containerRect = this.pdfContainer.getBoundingClientRect();
        const relativeX = mouseX - containerRect.left;
        const relativeY = mouseY - containerRect.top;

        // Hitung world coordinates sebelum zoom
        const worldX = relativeX - this.canvasX;
        const worldY = relativeY - this.canvasY;

        // Hitung posisi baru setelah zoom
        this.canvasX = relativeX - (worldX * zoomFactor);
        this.canvasY = relativeY - (worldY * zoomFactor);

        this.scale = newScale;

        // PERBAIKAN: Render ulang dengan scale baru dan update max pan
        this.renderPage(this.currentPage);
    }

    updateCanvasPosition() {
        if (!this.renderContainer) return;

        console.log('Updating canvas position:', {
            x: this.canvasX,
            y: this.canvasY,
            maxX: this.maxCanvasX,
            maxY: this.maxCanvasY
        });

        // PERBAIKAN: Pastikan posisi tidak melebihi batas
        this.canvasX = Math.min(Math.max(this.canvasX, -this.maxCanvasX), 0);
        this.canvasY = Math.min(Math.max(this.canvasY, -this.maxCanvasY), 0);

        // PERBAIKAN: Gunakan transform untuk menggerakkan canvas
        this.renderContainer.style.transform = `translate(${this.canvasX}px, ${this.canvasY}px)`;

        // PERBAIKAN: Tambahkan transition untuk animasi yang smooth (opsional)
        this.renderContainer.style.transition = 'transform 0.05s ease-out';
    }

    calculateMaxPan() {
        if (!this.canvas || !this.pdfContainer) return;

        const containerRect = this.pdfContainer.getBoundingClientRect();

        const canvasDisplayWidth = this.canvas.width;
        const canvasDisplayHeight = this.canvas.height;

        console.log('🔍 calculateMaxPan - RADICAL FIX:', {
            canvasWidth: canvasDisplayWidth,
            canvasHeight: canvasDisplayHeight,
            containerWidth: containerRect.width,
            containerHeight: containerRect.height,
            scale: this.scale
        });

        // PERBAIKAN RADIKAL: SELALU berikan ruang panning yang signifikan ketika zoom > 100%
        // JANGAN peduli apakah canvas lebih kecil atau lebih besar dari container

        if (this.scale > 1.0) {
            // PERBAIKAN BESAR: Berikan ruang panning yang PROPORSIONAL dengan level zoom
            // Hitung berdasarkan persentase dari ukuran canvas, bukan margin kecil

            const panPercentage = 0.3; // 30% dari canvas bisa di-pan
            const minPanAmount = 100; // Minimal 100px panning

            // Hitung max pan berdasarkan ukuran canvas dan level zoom
            const basePanX = canvasDisplayWidth * panPercentage;
            const basePanY = canvasDisplayHeight * panPercentage;

            // Tambahkan multiplier berdasarkan scale
            const scaleMultiplier = Math.pow(this.scale - 1.0, 1.5) + 1;

            this.maxCanvasX = Math.max(minPanAmount, basePanX * scaleMultiplier);
            this.maxCanvasY = Math.max(minPanAmount, basePanY * scaleMultiplier);

            console.log('🎯 RADICAL PAN ENABLED:', {
                maxX: this.maxCanvasX,
                maxY: this.maxCanvasY,
                basePanX: basePanX,
                basePanY: basePanY,
                scaleMultiplier: scaleMultiplier,
                panPercentage: panPercentage,
                minPanAmount: minPanAmount
            });

        } else {
            // Pada zoom 100% atau kurang, gunakan logika normal
            this.maxCanvasX = Math.max(0, canvasDisplayWidth - containerRect.width);
            this.maxCanvasY = Math.max(0, canvasDisplayHeight - containerRect.height);

            console.log('🔒 NORMAL PAN - Zoom <= 100%:', {
                maxX: this.maxCanvasX,
                maxY: this.maxCanvasY
            });
        }

        // Batasi current position
        this.canvasX = Math.min(Math.max(this.canvasX, -this.maxCanvasX), 0);
        this.canvasY = Math.min(Math.max(this.canvasY, -this.maxCanvasY), 0);

        this.updateCanvasPosition();
    }

    // Tambahkan method baru untuk setup temp canvas
    setupTempCanvasForDrawing() {
        if (!this.tempCanvas || !this.canvas) return;

        // TEMP CANVAS HARUS PERSIS DI ATAS MAIN CANVAS
        this.tempCanvas.style.position = 'absolute';
        this.tempCanvas.style.left = '0';
        this.tempCanvas.style.top = '0';
        this.tempCanvas.style.width = this.canvas.width + 'px';
        this.tempCanvas.style.height = this.canvas.height + 'px';
        this.tempCanvas.style.zIndex = '20';
        this.tempCanvas.style.pointerEvents = 'none';
        this.tempCanvas.style.display = 'block';

        // Ukuran pixel harus sama
        this.tempCanvas.width = this.canvas.width;
        this.tempCanvas.height = this.canvas.height;

        // Reset context
        this.tempCtx = this.tempCanvas.getContext('2d');
        this.tempCtx.clearRect(0, 0, this.tempCanvas.width, this.tempCanvas.height);

        console.log('🎨 TEMP CANVAS READY - Same position as main canvas');
    }

    startDrawing(e) {
        if (!this.annotationMode || this.currentTool === 'cursor') return;

        // Koordinat mouse RELATIF terhadap canvas
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        console.log('🎨 START DRAWING - Raw Coordinates:', { x, y });

        // NORMALISASI: Simpan koordinat dalam scale dasar (1.0)
        const scaleRatio = this.baseScale / this.scale;
        const normalizedX = x * scaleRatio;
        const normalizedY = y * scaleRatio;

        this.lastX = normalizedX;
        this.lastY = normalizedY;

        this.isDrawing = true;

        // Initialize annotations
        if (!this.annotations.has(this.currentPage)) {
            this.annotations.set(this.currentPage, []);
        }

        const pageAnnotations = this.annotations.get(this.currentPage);

        // SIMPAN koordinat NORMALISASI (untuk konsistensi saat zoom)
        pageAnnotations.push({
            tool: this.currentTool,
            points: [{ x: normalizedX, y: normalizedY }],
            color: this.getCurrentColor(),
            size: this.getCurrentSize(),
            timestamp: Date.now()
        });

        // Setup temp canvas
        this.setupTempCanvasForDrawing();

        // REAL-TIME DRAWING: Gunakan koordinat CURRENT (dengan scale saat ini)
        const currentScaleRatio = this.scale / this.baseScale;
        this.tempCtx.strokeStyle = this.getCurrentColor();
        this.tempCtx.lineWidth = this.getCurrentSize() * currentScaleRatio;
        this.tempCtx.lineCap = 'round';
        this.tempCtx.lineJoin = 'round';
        this.tempCtx.globalAlpha = this.currentTool === 'highlighter' ? 0.4 : 1.0;
        this.tempCtx.beginPath();
        this.tempCtx.moveTo(x, y); // ← Gunakan koordinat CURRENT untuk real-time
    }

    draw(e) {
        if (!this.isDrawing || !this.annotationMode) return;

        // Koordinat mouse RELATIF terhadap canvas
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // NORMALISASI untuk penyimpanan
        const scaleRatio = this.baseScale / this.scale;
        const normalizedX = x * scaleRatio;
        const normalizedY = y * scaleRatio;

        // REAL-TIME DRAWING: Gunakan koordinat CURRENT untuk temp canvas
        if (this.tempCtx) {
            this.tempCtx.lineTo(x, y);
            this.tempCtx.stroke();
        }

        // SIMPAN koordinat NORMALISASI untuk annotations permanen
        const pageAnnotations = this.annotations.get(this.currentPage);
        if (pageAnnotations && pageAnnotations.length > 0) {
            const currentAnnotation = pageAnnotations[pageAnnotations.length - 1];
            if (currentAnnotation) {
                currentAnnotation.points.push({ x: normalizedX, y: normalizedY });
            }
        }

        this.lastX = normalizedX;
        this.lastY = normalizedY;
    }

    // Tambahkan method untuk render annotations ke main canvas
    renderAnnotationsToMainCanvas() {
        if (!this.ctx || !this.annotations.has(this.currentPage)) return;

        const pageAnnotations = this.annotations.get(this.currentPage);
        if (!pageAnnotations || pageAnnotations.length === 0) return;

        // Render annotation terakhir yang sedang dibuat
        const lastAnnotation = pageAnnotations[pageAnnotations.length - 1];
        if (!lastAnnotation) return;

        const baseViewport = this.pdfPage.getViewport({ scale: this.baseScale });
        const scaleRatio = this.scale / this.baseScale;

        // Render ke main canvas
        this.ctx.strokeStyle = lastAnnotation.color;
        this.ctx.lineWidth = lastAnnotation.size * scaleRatio;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        if (lastAnnotation.tool === 'highlighter') {
            this.ctx.globalAlpha = 0.4;
        } else {
            this.ctx.globalAlpha = 1.0;
        }

        this.ctx.beginPath();
        const points = lastAnnotation.points;
        if (points.length > 0) {
            this.ctx.moveTo(points[0].x * scaleRatio, points[0].y * scaleRatio);
            for (let i = 1; i < points.length; i++) {
                this.ctx.lineTo(points[i].x * scaleRatio, points[i].y * scaleRatio);
            }
        }
        this.ctx.stroke();
        this.ctx.globalAlpha = 1.0;
    }

    // Method baru untuk render annotation saat ini ke main canvas
    renderCurrentAnnotationToMainCanvas() {
        if (!this.ctx || !this.annotations.has(this.currentPage)) return;

        const pageAnnotations = this.annotations.get(this.currentPage);
        if (!pageAnnotations || pageAnnotations.length === 0) return;

        const currentAnnotation = pageAnnotations[pageAnnotations.length - 1];
        if (!currentAnnotation) return;

        const scaleRatio = this.scale / this.baseScale;

        // Render dengan SCALE YANG BENAR
        this.ctx.strokeStyle = currentAnnotation.color;
        this.ctx.lineWidth = currentAnnotation.size * scaleRatio;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        if (currentAnnotation.tool === 'highlighter') {
            this.ctx.globalAlpha = 0.4;
        } else {
            this.ctx.globalAlpha = 1.0;
        }

        this.ctx.beginPath();
        const points = currentAnnotation.points;
        if (points.length > 0) {
            this.ctx.moveTo(points[0].x * scaleRatio, points[0].y * scaleRatio);
            for (let i = 1; i < points.length; i++) {
                this.ctx.lineTo(points[i].x * scaleRatio, points[i].y * scaleRatio);
            }
        }
        this.ctx.stroke();
        this.ctx.globalAlpha = 1.0;
    }

    stopDrawing() {
        if (!this.isDrawing) return;

        this.isDrawing = false;

        // Render annotation permanen ke main canvas
        this.renderCurrentAnnotationToMainCanvas();

        // Clear temp canvas
        if (this.tempCtx) {
            this.tempCtx.clearRect(0, 0, this.tempCanvas.width, this.tempCanvas.height);
        }
        if (this.tempCanvas) {
            this.tempCanvas.style.display = 'none';
        }

        this.saveAnnotations();
    }

    async downloadAnnotatedPDF() {
        try {
            // Tutup dropdown terlebih dahulu
            this.hideDownloadDropdown();

            if (this.isExporting) {
                this.showMessage('Sedang membuat PDF, tunggu sebentar...', 'info');
                return;
            }

            if (!this.currentBook) {
                throw new Error('Tidak ada buku yang sedang dibuka');
            }

            this.isExporting = true;
            this.showMessage('Membuat PDF dengan coretan...', 'info');

            // Load PDF-LIB.js jika belum ada
            await this.loadPDFLib();

            // Load PDF original
            const pdfBytes = await this.getOriginalPDFBytes();
            const pdfDoc = await this.pdfLib.PDFDocument.load(pdfBytes);

            // Tambahkan annotations ke setiap halaman
            await this.addAnnotationsToPDF(pdfDoc);

            // Export PDF
            const pdfBytesWithAnnotations = await pdfDoc.save();
            this.downloadPDFFile(pdfBytesWithAnnotations, `annotated_${this.cleanFileName(this.currentBook.title)}.pdf`);

            this.showMessage('PDF dengan coretan berhasil diunduh!', 'success');

        } catch (error) {
            console.error('Error exporting annotated PDF:', error);
            this.showMessage('Gagal mengunduh PDF dengan coretan: ' + error.message, 'error');
        } finally {
            this.isExporting = false;
        }
    }

    async loadPDFLib() {
        if (this.pdfLib) return this.pdfLib;

        if (typeof window.PDFLib !== 'undefined') {
            this.pdfLib = window.PDFLib;
            return this.pdfLib;
        }

        // Load PDF-LIB.js dari CDN
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
            script.onload = () => {
                this.pdfLib = window.PDFLib;
                console.log('PDF-LIB.js loaded successfully');
                resolve(this.pdfLib);
            };
            script.onerror = () => {
                reject(new Error('Gagal memuat library PDF-LIB.js'));
            };
            document.head.appendChild(script);
        });
    }

    async getOriginalPDFBytes() {
        try {
            // Coba akses file PDF melalui Electron API
            if (window.electronAPI && this.currentBook.pdf_file) {
                console.log('Mengakses PDF melalui Electron API:', this.currentBook.pdf_file);

                // Jika path adalah file local
                if (this.currentBook.pdf_file.startsWith('file://')) {
                    const response = await fetch(this.currentBook.pdf_file);
                    return await response.arrayBuffer();
                } else {
                    // Gunakan electron API untuk membaca file
                    const pdfBytes = await window.electronAPI.readFile(this.currentBook.pdf_file);
                    return pdfBytes;
                }
            }

            // Fallback: coba fetch langsung (untuk web version)
            const response = await fetch(this.currentBook.pdf_file);
            if (!response.ok) {
                throw new Error('Tidak dapat mengakses file PDF');
            }
            return await response.arrayBuffer();

        } catch (error) {
            console.error('Error accessing PDF file:', error);
            throw new Error('Tidak dapat mengakses file PDF original: ' + error.message);
        }
    }

    async addAnnotationsToPDF(pdfDoc) {
        const pages = pdfDoc.getPages();

        console.log(`Menambahkan annotations ke ${pages.length} halaman PDF`);

        for (let i = 0; i < pages.length; i++) {
            const pageNum = i + 1;
            const page = pages[i];
            const { width, height } = page.getSize();

            if (this.annotations.has(pageNum)) {
                const pageAnnotations = this.annotations.get(pageNum);
                console.log(`Menambahkan ${pageAnnotations.length} annotations ke halaman ${pageNum}`);
                await this.drawAnnotationsOnPDFPage(page, pageAnnotations, width, height);
            }
        }
    }

    async drawAnnotationsOnPDFPage(page, annotations, pageWidth, pageHeight) {
        // Dapatkan viewport untuk halaman ini untuk konversi koordinat
        const pdfPage = await this.pdfDoc.getPage(this.currentPage);
        const pdfViewport = pdfPage.getViewport({ scale: this.baseScale });

        // Faktor konversi koordinat dari canvas ke PDF
        const scaleX = pageWidth / pdfViewport.width;
        const scaleY = pageHeight / pdfViewport.height;

        annotations.forEach((annotation, index) => {
            const points = annotation.points;
            if (points.length < 2) return;

            try {
                // Untuk highlighter, gunakan filled path
                if (annotation.tool === 'highlighter') {
                    this.drawHighlighterAnnotation(page, points, annotation, scaleX, scaleY);
                } else {
                    // Untuk pen, gunakan stroke path
                    this.drawPenAnnotation(page, points, annotation, scaleX, scaleY);
                }
            } catch (error) {
                console.error(`Error drawing annotation ${index}:`, error);
            }
        });
    }

    drawPenAnnotation(page, points, annotation, scaleX, scaleY) {
        const path = this.pointsToSVGPath(points, scaleX, scaleY);

        page.drawSvgPath(path, {
            color: this.hexToPDFColor(annotation.color),
            thickness: annotation.size * scaleX * 0.5, // Adjust thickness untuk PDF
            opacity: 1.0,
            borderLineCap: this.pdfLib.LineCapStyle.Round,
            borderLineJoin: this.pdfLib.LineJoinStyle.Round
        });
    }

    drawHighlighterAnnotation(page, points, annotation, scaleX, scaleY) {
        const path = this.pointsToSVGPath(points, scaleX, scaleY);

        page.drawSvgPath(path, {
            color: this.hexToPDFColor(annotation.color),
            thickness: annotation.size * scaleX * 2, // Lebih tebal untuk highlighter
            opacity: 0.4,
            borderLineCap: this.pdfLib.LineCapStyle.Round,
            borderLineJoin: this.pdfLib.LineJoinStyle.Round
        });
    }

    pointsToSVGPath(points, scaleX, scaleY) {
        if (points.length === 0) return '';

        let path = `M ${points[0].x * scaleX} ${(points[0].y * scaleY)}`;

        for (let i = 1; i < points.length; i++) {
            path += ` L ${points[i].x * scaleX} ${(points[i].y * scaleY)}`;
        }

        return path;
    }

    hexToPDFColor(hex) {
        // Konversi hex color ke RGB object untuk PDF-LIB
        const hexColor = hex.replace('#', '');

        if (hexColor.length === 3) {
            // Format pendek: #RGB
            const r = parseInt(hexColor[0] + hexColor[0], 16) / 255;
            const g = parseInt(hexColor[1] + hexColor[1], 16) / 255;
            const b = parseInt(hexColor[2] + hexColor[2], 16) / 255;
            return this.pdfLib.rgb(r, g, b);
        } else if (hexColor.length === 6) {
            // Format panjang: #RRGGBB
            const r = parseInt(hexColor.substring(0, 2), 16) / 255;
            const g = parseInt(hexColor.substring(2, 4), 16) / 255;
            const b = parseInt(hexColor.substring(4, 6), 16) / 255;
            return this.pdfLib.rgb(r, g, b);
        }

        // Default: merah
        return this.pdfLib.rgb(1, 0, 0);
    }

    downloadPDFFile(pdfBytes, filename) {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    cleanFileName(filename) {
        // Hapus karakter tidak valid untuk nama file
        return filename.replace(/[^a-zA-Z0-9\u00C0-\u017F\s_-]/g, '').replace(/\s+/g, '_');
    }

    // Method bantuan untuk showMessage
    showMessage(message, type = 'info') {
        if (window.app && window.app.showMessage) {
            window.app.showMessage(message, type);
        } else {
            // Fallback simple message
            alert(`${type.toUpperCase()}: ${message}`);
        }
    }

    async downloadAsImage() {
        try {
            // Tutup dropdown terlebih dahulu
            this.hideDownloadDropdown();
            this.showMessage('Membuat gambar dengan coretan...', 'info');

            // Buat canvas sementara
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');

            // Set ukuran sama dengan canvas utama
            tempCanvas.width = this.canvas.width;
            tempCanvas.height = this.canvas.height;

            // Background putih
            tempCtx.fillStyle = 'white';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            // Salin konten dari canvas utama
            tempCtx.drawImage(this.canvas, 0, 0);

            // Konversi ke blob dan download
            tempCanvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `annotated_${this.cleanFileName(this.currentBook.title)}_page_${this.currentPage}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                this.showMessage('Gambar dengan coretan berhasil diunduh!', 'success');
            }, 'image/png', 1.0);

        } catch (error) {
            console.error('Error exporting as image:', error);
            this.showMessage('Gagal mengunduh gambar: ' + error.message, 'error');
        }
    }

    // Navigation methods - Bisa diakses di kedua mode
    async nextPage() {
        if (this.currentPage < this.totalPages) {
            await this.renderPage(this.currentPage + 1);
        }
    }

    async previousPage() {
        if (this.currentPage > 1) {
            await this.renderPage(this.currentPage - 1);
        }
    }

    async goToPage(pageNum) {
        const page = parseInt(pageNum);
        if (page >= 1 && page <= this.totalPages) {
            await this.renderPage(page);
        }
    }

    // PERBAIKAN: Perbaiki method zoomIn dan zoomOut
    zoomIn() {
        const rect = this.pdfContainer.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        this.zoomToPoint(centerX, centerY, this.scale * 1.2);
    }

    zoomOut() {
        const rect = this.pdfContainer.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        this.zoomToPoint(centerX, centerY, this.scale * 0.8);
    }

    zoomToPoint(mouseX, mouseY, newScale) {
        // PERBAIKAN: Batasi zoom dengan range yang reasonable
        newScale = Math.max(0.3, Math.min(5.0, newScale));

        // Jika scale tidak berubah, tidak perlu melakukan apa-apa
        if (Math.abs(newScale - this.scale) < 0.01) return;

        const oldScale = this.scale;
        const zoomFactor = newScale / oldScale;

        // PERBAIKAN: Hitung posisi zoom yang benar relatif terhadap container
        const containerRect = this.pdfContainer.getBoundingClientRect();
        const relativeX = mouseX - containerRect.left;
        const relativeY = mouseY - containerRect.top;

        // Hitung world coordinates sebelum zoom
        const worldX = relativeX - this.canvasX;
        const worldY = relativeY - this.canvasY;

        // Hitung posisi baru setelah zoom
        this.canvasX = relativeX - (worldX * zoomFactor);
        this.canvasY = relativeY - (worldY * zoomFactor);

        this.scale = newScale;

        // PERBAIKAN: Render ulang dengan scale baru
        this.renderPage(this.currentPage).then(() => {
            // Pastikan calculateMaxPan dipanggil setelah render selesai
            setTimeout(() => {
                this.calculateMaxPan();
                console.log('✅ Zoom completed with proper max pan calculation');
            }, 100);
        });
    }

    // Tambahkan method ini untuk reset position yang lebih baik
    resetView() {
        // PERBAIKAN: Reset ke scale default dan posisi tengah
        this.scale = 1.5;
        this.canvasX = 0;
        this.canvasY = 0;

        console.log('Reset view - scale:', this.scale);

        // Render ulang halaman
        this.renderPage(this.currentPage).then(() => {
            // Pastikan calculateMaxPan dipanggil setelah render selesai
            setTimeout(() => {
                this.calculateMaxPan();
                console.log('✅ View reset completed with proper max pan calculation');
            }, 100);
        });
    }

    // Annotation mode methods
    setAnnotationMode(enabled) {
        this.annotationMode = enabled;

        // Update UI buttons
        document.querySelectorAll('.main-toolbar .tool-btn').forEach(btn => {
            if (btn.onclick && btn.onclick.toString().includes('setAnnotationMode')) {
                btn.classList.remove('active');
            }
        });

        if (enabled) {
            document.querySelector('[onclick="window.pdfViewer.setAnnotationMode(true)"]').classList.add('active');
            document.querySelector('.annotation-toolbar').style.display = 'flex';
            this.canvas.style.cursor = 'crosshair';
        } else {
            document.querySelector('[onclick="window.pdfViewer.setAnnotationMode(false)"]').classList.add('active');
            document.querySelector('.annotation-toolbar').style.display = 'none';
            this.canvas.style.cursor = 'default';
            this.stopDrawing();
        }
    }

    setTool(tool) {
        this.currentTool = tool;

        document.querySelectorAll('.annotation-tools .tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    setColor(color) {
        if (this.currentTool === 'pen') {
            this.penColor = color;
        } else if (this.currentTool === 'highlighter') {
            this.highlighterColor = color;
        }
    }

    setSize(size) {
        const sizeValue = parseInt(size);
        if (this.currentTool === 'pen') {
            this.penSize = sizeValue;
        } else if (this.currentTool === 'highlighter') {
            this.highlighterSize = sizeValue;
        }
    }

    getCurrentColor() {
        return this.currentTool === 'pen' ? this.penColor : this.highlighterColor;
    }

    getCurrentSize() {
        return this.currentTool === 'pen' ? this.penSize : this.highlighterSize;
    }

    clearPageAnnotations() {
        if (confirm('Hapus semua coretan di halaman ini?')) {
            this.annotations.set(this.currentPage, []);
            this.renderPage(this.currentPage);
            this.saveAnnotations();
        }
    }

    undo() {
        const pageAnnotations = this.annotations.get(this.currentPage);
        if (pageAnnotations && pageAnnotations.length > 0) {
            pageAnnotations.pop();
            this.renderPage(this.currentPage);
            this.saveAnnotations();
        }
    }

    updateUI() {
        // Update page info
        const pageInfo = document.getElementById('currentPageInfo');
        if (pageInfo) {
            pageInfo.textContent = `Halaman ${this.currentPage} / ${this.totalPages}`;
        }

        // Update page input
        const pageInput = document.getElementById('pageInput');
        if (pageInput) {
            pageInput.value = this.currentPage;
            pageInput.max = this.totalPages;
        }

        // Update navigation buttons
        const prevBtn = document.getElementById('prevPageBtn');
        const nextBtn = document.getElementById('nextPageBtn');
        if (prevBtn) prevBtn.disabled = this.currentPage <= 1;
        if (nextBtn) nextBtn.disabled = this.currentPage >= this.totalPages;

        // Update zoom level
        const zoomLevels = document.querySelectorAll('.zoom-level');
        zoomLevels.forEach(zoomLevel => {
            zoomLevel.textContent = `${Math.round(this.scale * 100)}%`;
        });

        // PERBAIKAN: Update canvas position setelah UI update
        this.updateCanvasPosition();
    }

    saveAnnotations() {
        try {
            if (this.currentBook) {
                const annotationsObj = {};
                for (let [key, value] of this.annotations) {
                    annotationsObj[key] = value;
                }

                const annotationData = {
                    annotations: annotationsObj,
                    savedAt: new Date().toISOString()
                };

                localStorage.setItem(`pdf_annotations_${this.currentBook.id}`, JSON.stringify(annotationData));
                console.log('Annotations saved for book:', this.currentBook.id);
            }
        } catch (error) {
            console.error('Error saving annotations:', error);
        }
    }

    async loadSavedAnnotations() {
        try {
            if (this.currentBook) {
                const saved = localStorage.getItem(`pdf_annotations_${this.currentBook.id}`);
                if (saved) {
                    const annotationData = JSON.parse(saved);

                    this.annotations = new Map();
                    if (annotationData.annotations) {
                        for (let [key, value] of Object.entries(annotationData.annotations)) {
                            this.annotations.set(parseInt(key), value);
                        }
                    }

                    console.log('Annotations loaded for book:', this.currentBook.id);
                }
            }
        } catch (error) {
            console.error('Error loading annotations:', error);
        }
    }

    debugPanningAsymmetry() {
        const containerRect = this.pdfContainer?.getBoundingClientRect();
        if (!containerRect || !this.canvas) return;

        console.log('🔍 PANNING ASYMMETRY ANALYSIS:', {
            // Horizontal
            canvasVsContainerWidth: `${this.canvas.width}px vs ${containerRect.width}px`,
            canScrollHorizontal: this.canvas.width > containerRect.width,
            maxCanvasX: this.maxCanvasX,

            // Vertical  
            canvasVsContainerHeight: `${this.canvas.height}px vs ${containerRect.height}px`,
            canScrollVertical: this.canvas.height > containerRect.height,
            maxCanvasY: this.maxCanvasY,

            // Scale
            currentScale: this.scale,
            shouldAllowPan: this.scale > 1.0
        });
    }

    close() {
        // Cleanup event listeners
        document.removeEventListener('keydown', this.boundKeyDown);
        document.removeEventListener('keyup', this.boundKeyUp);
        document.removeEventListener('click', this.boundHideDropdown); // ← Tambahkan ini

        this.saveAnnotations();
        const pdfViewer = document.getElementById('pdfViewer');
        if (pdfViewer) {
            pdfViewer.remove();
        }
        this.currentBook = null;
        this.pdfDoc = null;
        this.isOpen = false;
        console.log('PDF Viewer closed');
    }
}

// Export class untuk digunakan nanti
console.log('📄 PDFViewer class definition completed');
if (typeof window !== 'undefined') {
    window.PDFViewer = PDFViewer;
    console.log('✅ PDFViewer class exported to window');
}