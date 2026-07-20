/**
 * INVENTORY ASSASSIN - CORE LOGIC
 * Powered by IndexedDB, Web Audio API, and HTML5-QRCode
 */

// ==========================================
// 1. DATABASE MANAGEMENT (IndexedDB)
// ==========================================
class LeanmartDB {
    constructor() {
        this.dbName = 'LeanmartDB';
        this.dbVersion = 1;
        this.db = null;
    }

    init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error("IndexedDB error:", event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('products')) {
                    const store = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
                    store.createIndex('barcode', 'barcode', { unique: false });
                    store.createIndex('expiryDate', 'expiryDate', { unique: false });
                    store.createIndex('createdAt', 'createdAt', { unique: false });
                }
            };
        });
    }

    getAllProducts() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['products'], 'readonly');
            const store = transaction.objectStore(transaction.objectStoreNames[0]);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    getProduct(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['products'], 'readonly');
            const store = transaction.objectStore(transaction.objectStoreNames[0]);
            const request = store.get(Number(id));

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    getProductByBarcode(barcode) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['products'], 'readonly');
            const store = transaction.objectStore(transaction.objectStoreNames[0]);
            const index = store.index('barcode');
            const request = index.get(barcode);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    addProduct(product) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['products'], 'readwrite');
            const store = transaction.objectStore(transaction.objectStoreNames[0]);
            const request = store.add(product);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    updateProduct(product) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['products'], 'readwrite');
            const store = transaction.objectStore(transaction.objectStoreNames[0]);
            const request = store.put(product);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    deleteProduct(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['products'], 'readwrite');
            const store = transaction.objectStore(transaction.objectStoreNames[0]);
            const request = store.delete(Number(id));

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
}

// ==========================================
// 2. AUDIO SYNTHESIZER SYSTEM (Web Audio API)
// ==========================================
class SoundFX {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playTap() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    playClick() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.12);
    }

    playBeep() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(950, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }

    playProductAdded() {
        this.init();
        const now = this.ctx.currentTime;
        
        // Whoosh (Frequency Sweep)
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(200, now);
        osc1.frequency.exponentialRampToValueAtTime(800, now + 0.2);
        gain1.gain.setValueAtTime(0.1, now);
        gain1.gain.linearRampToValueAtTime(0.05, now + 0.15);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        
        osc1.start();
        osc1.stop(now + 0.2);

        // Pop
        setTimeout(() => {
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1000, this.ctx.currentTime);
            gain2.gain.setValueAtTime(0.25, this.ctx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
            osc2.start();
            osc2.stop(this.ctx.currentTime + 0.1);
        }, 180);
    }

    playExpiredAlert() {
        this.init();
        const now = this.ctx.currentTime;
        
        // Two sirene-like pulses
        [0, 0.25].forEach((delay) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sawtooth';
            
            osc.frequency.setValueAtTime(440, now + delay);
            osc.frequency.linearRampToValueAtTime(880, now + delay + 0.12);
            osc.frequency.linearRampToValueAtTime(440, now + delay + 0.22);
            
            gain.gain.setValueAtTime(0.15, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
            
            osc.start(now + delay);
            osc.stop(now + delay + 0.22);
        });
    }
}

// ==========================================
// 3. INITIALIZATION & STATE
// ==========================================
const db = new LeanmartDB();
const sound = new SoundFX();

let allProducts = [];
let displayedProducts = [];
let currentView = 'home';
let currentTheme = 'firecrawl';
let notifyEnabled = true;
let expiryReminderDays = 3;
let searchTimeout = null;
let html5QrCode = null;
let isTorchOn = false;

// Infinite scroll simulation
let scrollPage = 1;
const itemsPerPage = 10;

// Demo Products data for Scanning fallback simulator
const mockProductsDB = [
    { barcode: '8999999002238', name: 'Indomie Goreng Spesial', price: 3100, noExpiry: false },
    { barcode: '8999999039128', name: 'Coca-Cola Zero Sugar 250ml', price: 6500, noExpiry: false },
    { barcode: '8998888120309', name: 'Susu Ultra Milk Cokelat 250ml', price: 7200, noExpiry: false },
    { barcode: '8997009511135', name: 'Kopi Kapal Api Mantap 25g', price: 1500, noExpiry: false },
    { barcode: '8992628000164', name: 'Biskuit Oreo Vanilla 133g', price: 9500, noExpiry: false },
    { barcode: 'EAN987654321', name: 'Logitech Wireless Mouse M170', price: 145000, noExpiry: true }
];

// ==========================================
// 4. DOM ELEMENTS MAP
// ==========================================
const views = {
    home: document.getElementById('view-home'),
    scan: document.getElementById('view-scan'),
    'product-form': document.getElementById('view-product-form'),
    settings: document.getElementById('view-settings')
};

const navItems = document.querySelectorAll('.nav-item');
const themeCards = document.querySelectorAll('.theme-card');

// ==========================================
// 5. APPLICATION INITIALIZATION
// ==========================================
window.addEventListener('DOMContentLoaded', async () => {
    // 1. Initial themes & options loading from localStorage
    loadSettingsFromStorage();
    
    // 2. Init database
    try {
        await db.init();
        await refreshProductsData();
    } catch (e) {
        console.error("Gagal memuat basis data: ", e);
    }

    // 3. Splash Screen loading animation (2 seconds)
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        splash.classList.add('fade-out');
        
        // Show onboarding terminal boot simulator if first time
        if (!localStorage.getItem('onboarding_completed')) {
            document.getElementById('onboarding-modal').classList.remove('hidden');
            simulateTerminalSetup();
        } else {
            document.getElementById('app-container').classList.remove('hidden');
            performDailyCheck();
        }
    }, 2000);

    // 4. Register event handlers
    setupEventHandlers();
});

// ==========================================
// 6. ROUTING & VIEW CONTROLLER
// ==========================================
function switchView(viewName) {
    if (!views[viewName]) return;
    
    sound.playTap();
    currentView = viewName;
    
    // Deactivate current active elements
    document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    
    // Activate requested view
    views[viewName].classList.add('active');
    
    // Update Bottom Nav indicator (if it belongs to navigation options)
    const matchingNav = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (matchingNav) {
        matchingNav.classList.add('active');
    }
    
    // Handle specific view entries
    if (viewName === 'scan') {
        startCameraScanner();
    } else {
        stopCameraScanner();
    }

    if (viewName === 'home') {
        refreshProductsData();
        document.getElementById('fab-add').classList.remove('hidden');
    } else {
        document.getElementById('fab-add').classList.add('hidden');
    }
}

// ==========================================
// 7. EVENT HANDLERS
// ==========================================
function setupEventHandlers() {
    // Bottom navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const view = item.getAttribute('data-view');
            switchView(view);
        });
    });

    // FAB Button Add
    document.getElementById('fab-add').addEventListener('click', () => {
        prepareProductForm(null); // mode: add new
        switchView('product-form');
    });

    // System initialization button click (Onboarding)
    const initBtn = document.getElementById('btn-initialize-system');
    if (initBtn) {
        initBtn.addEventListener('click', () => {
            sound.playProductAdded();
            localStorage.setItem('onboarding_completed', 'true');
            document.getElementById('onboarding-modal').classList.add('hidden');
            document.getElementById('app-container').classList.remove('hidden');
            performDailyCheck();
        });
    }

    // Theme selector
    themeCards.forEach(card => {
        card.addEventListener('click', () => {
            const selectedTheme = card.getAttribute('data-theme');
            setTheme(selectedTheme);
        });
    });

    // Settings elements
    const notifyToggle = document.getElementById('setting-notify-toggle');
    notifyToggle.addEventListener('change', (e) => {
        notifyEnabled = e.target.checked;
        localStorage.setItem('notify_enabled', notifyEnabled);
        sound.playClick();
    });

    const reminderDaysSelect = document.getElementById('setting-expiry-days');
    reminderDaysSelect.addEventListener('change', (e) => {
        expiryReminderDays = Number(e.target.value);
        localStorage.setItem('expiry_reminder_days', expiryReminderDays);
        sound.playClick();
        refreshProductsData();
    });

    // Back from Product Form button
    document.getElementById('btn-back-form').addEventListener('click', () => {
        switchView('home');
    });

    // Product stock form controls
    document.getElementById('btn-stock-minus').addEventListener('click', () => {
        const input = document.getElementById('form-stock');
        let val = Number(input.value);
        if (val > 0) {
            input.value = val - 1;
            sound.playTap();
        }
    });

    document.getElementById('btn-stock-plus').addEventListener('click', () => {
        const input = document.getElementById('form-stock');
        let val = Number(input.value);
        input.value = val + 1;
        sound.playTap();
    });

    // Checkbox no expiry handler
    const checkboxNoExpiry = document.getElementById('form-no-expiry');
    checkboxNoExpiry.addEventListener('change', (e) => {
        const expiryGroup = document.getElementById('expiry-date-group');
        const expiryInput = document.getElementById('form-expiry');
        if (e.target.checked) {
            expiryGroup.classList.add('hidden');
            expiryInput.required = false;
            expiryInput.value = '';
        } else {
            expiryGroup.classList.remove('hidden');
            expiryInput.required = true;
        }
        sound.playClick();
    });

    // Image Upload previews
    const imageUploadZone = document.getElementById('image-upload-zone');
    const imageFileInput = document.getElementById('form-image');
    
    imageUploadZone.addEventListener('click', (e) => {
        if (e.target.id !== 'btn-remove-img' && !e.target.closest('#btn-remove-img')) {
            imageFileInput.click();
        }
    });

    imageFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const base64Image = event.target.result;
                showImagePreview(base64Image);
                sound.playTap();
            };
            reader.readAsDataURL(file);
        }
    });

    document.getElementById('btn-remove-img').addEventListener('click', (e) => {
        e.stopPropagation();
        removeImagePreview();
        sound.playClick();
    });

    // Save product form submission
    document.getElementById('product-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveProductForm();
    });

    // Search bar listener with debounce
    document.getElementById('search-input').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderProductsList();
        }, 300);
    });

    // Filter Tabs
    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            sound.playTap();
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderProductsList();
        });
    });

    // Scanner actions fallback & helpers
    document.getElementById('btn-manual-input').addEventListener('click', () => {
        prepareProductForm(null); // Mode: add, empty barcode
        switchView('product-form');
    });

    document.getElementById('btn-mock-scan').addEventListener('click', () => {
        simulateMockBarcodeScan();
    });

    document.getElementById('btn-toggle-torch').addEventListener('click', () => {
        toggleScannerTorch();
    });

    document.getElementById('btn-rescan-form').addEventListener('click', () => {
        switchView('scan');
    });

    // Import/Export CSV actions
    document.getElementById('btn-export-csv').addEventListener('click', () => {
        exportToCSV();
    });

    const csvTriggerBtn = document.getElementById('btn-import-trigger');
    const csvFileInput = document.getElementById('csv-file-input');
    
    csvTriggerBtn.addEventListener('click', () => {
        csvFileInput.click();
    });

    csvFileInput.addEventListener('change', (e) => {
        importFromCSV(e);
    });

    // Daily checks simulator action trigger
    document.getElementById('btn-simulate-notify').addEventListener('click', () => {
        performDailyCheck(true); // Forced with UI response popup
    });

    // Alert Modal close
    document.getElementById('btn-close-alert-modal').addEventListener('click', () => {
        sound.playClick();
        document.getElementById('alert-modal').classList.add('hidden');
    });

    // Notification top header alerts open
    document.getElementById('btn-alerts').addEventListener('click', () => {
        showActiveAlertsList();
    });

    // Infinite scroll listener inside main content area
    document.querySelector('.view-content').addEventListener('scroll', (e) => {
        if (currentView !== 'home') return;
        const container = e.target;
        if (container.scrollTop + container.clientHeight >= container.scrollHeight - 50) {
            // Scrolled to bottom, load more
            if (displayedProducts.length > scrollPage * itemsPerPage) {
                scrollPage++;
                appendNextProductsBatch();
            }
        }
    });
}

// ==========================================
// 8. THEME & OPTIONS SYSTEM
// ==========================================
function setTheme(themeName) {
    sound.playClick();
    document.body.className = `theme-${themeName}`;
    
    themeCards.forEach(c => {
        c.classList.remove('active');
        if (c.getAttribute('data-theme') === themeName) {
            c.classList.add('active');
        }
    });

    currentTheme = themeName;
    localStorage.setItem('theme', themeName);
}

function loadSettingsFromStorage() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        currentTheme = savedTheme;
        document.body.className = `theme-${savedTheme}`;
        themeCards.forEach(c => {
            c.classList.remove('active');
            if (c.getAttribute('data-theme') === savedTheme) c.classList.add('active');
        });
    }

    const savedNotify = localStorage.getItem('notify_enabled');
    if (savedNotify !== null) {
        notifyEnabled = savedNotify === 'true';
        document.getElementById('setting-notify-toggle').checked = notifyEnabled;
    }

    const savedExpiryDays = localStorage.getItem('expiry_reminder_days');
    if (savedExpiryDays) {
        expiryReminderDays = Number(savedExpiryDays);
        document.getElementById('setting-expiry-days').value = savedExpiryDays;
    }
}

// ==========================================
// 9. FORM UTILITIES
// ==========================================
function showImagePreview(base64Data) {
    document.getElementById('upload-placeholder-content').classList.add('hidden');
    document.getElementById('preview-container').classList.remove('hidden');
    document.getElementById('form-image-preview').src = base64Data;
}

function removeImagePreview() {
    document.getElementById('upload-placeholder-content').classList.remove('hidden');
    document.getElementById('preview-container').classList.add('hidden');
    document.getElementById('form-image-preview').src = '';
    document.getElementById('form-image').value = '';
}

let currentApiSpecs = null;

function prepareProductForm(product = null) {
    const isEditMode = product !== null;
    document.getElementById('form-title').innerText = isEditMode ? 'Ubah Data Produk' : 'Tambah Produk Baru';
    
    // Clear and preset elements
    document.getElementById('form-product-id').value = isEditMode ? product.id : '';
    document.getElementById('form-barcode').value = isEditMode ? product.barcode : '';
    document.getElementById('form-name').value = isEditMode ? product.name : '';
    document.getElementById('form-price').value = isEditMode ? product.price : '';
    document.getElementById('form-stock').value = isEditMode ? product.stockQuantity : '1';
    
    const isNoExpiry = isEditMode ? product.noExpiry : false;
    document.getElementById('form-no-expiry').checked = isNoExpiry;
    
    const expiryGroup = document.getElementById('expiry-date-group');
    const expiryInput = document.getElementById('form-expiry');
    
    if (isNoExpiry) {
        expiryGroup.classList.add('hidden');
        expiryInput.required = false;
        expiryInput.value = '';
    } else {
        expiryGroup.classList.remove('hidden');
        expiryInput.required = true;
        expiryInput.value = isEditMode && product.expiryDate ? product.expiryDate : '';
    }

    if (isEditMode && product.imageUri) {
        showImagePreview(product.imageUri);
    } else {
        removeImagePreview();
    }

    // Set apiSpecs ref
    currentApiSpecs = product ? product.apiSpecs : null;

    // Display Online API Spec card if present
    const specCard = document.getElementById('api-product-spec-card');
    if (product && product.apiSpecs) {
        specCard.classList.remove('hidden');
        document.getElementById('spec-origin').innerText = product.apiSpecs.origin || 'Indonesia';
        document.getElementById('spec-quantity').innerText = product.apiSpecs.quantity || '-';
        
        const score = product.apiSpecs.nutriscore;
        document.getElementById('spec-nutriscore').innerHTML = score 
            ? `<span class="nutri-badge grade-${score.toLowerCase()}">${score.toUpperCase()}</span>` 
            : '<span class="nutri-badge grade-unknown">-</span>';
            
        document.getElementById('spec-category').innerText = product.apiSpecs.categories || '-';
        document.getElementById('spec-ingredients').innerText = product.apiSpecs.ingredients || '-';
    } else {
        specCard.classList.add('hidden');
    }
}

async function saveProductForm() {
    const id = document.getElementById('form-product-id').value;
    const barcode = document.getElementById('form-barcode').value || 'MANUAL-' + Date.now();
    const name = document.getElementById('form-name').value;
    const price = Number(document.getElementById('form-price').value);
    const stockQuantity = Number(document.getElementById('form-stock').value);
    const noExpiry = document.getElementById('form-no-expiry').checked;
    const expiryDate = noExpiry ? null : document.getElementById('form-expiry').value;
    const imageUri = document.getElementById('form-image-preview').src || null;

    const productData = {
        barcode,
        name,
        price,
        stockQuantity,
        noExpiry,
        expiryDate,
        imageUri: (imageUri && imageUri.startsWith('data:image')) ? imageUri : (id ? (allProducts.find(p => p.id === Number(id))?.imageUri || null) : null),
        apiSpecs: currentApiSpecs,
        updatedAt: Date.now()
    };

    try {
        if (id) {
            // Edit Mode
            productData.id = Number(id);
            const oldProduct = allProducts.find(p => p.id === Number(id));
            productData.createdAt = oldProduct ? oldProduct.createdAt : Date.now();
            await db.updateProduct(productData);
            logToTerminal("DB", `Produk "${name}" diperbarui di database.`, 'info');
        } else {
            // Add Mode
            productData.createdAt = Date.now();
            await db.addProduct(productData);
            logToTerminal("DB", `Produk "${name}" baru berhasil disimpan ke database.`, 'success');
        }
        
        sound.playProductAdded();
        
        // Show success floating banner
        showToast(id ? "Produk diperbarui!" : "Produk ditambahkan!");
        
        // Back to list
        switchView('home');
    } catch (e) {
        console.error("Gagal menyimpan produk:", e);
        showToast("Error menyimpan produk!", "error");
        logToTerminal("ERROR", `Penyimpanan produk gagal: ${e.message}`, 'error');
    }
}

// Toast helper
function showToast(message, type = "success") {
    const toast = document.createElement('div');
    toast.className = `floating-toast ${type === 'error' ? 'toast-error' : ''}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-check'}"></i> ${message}`;
    document.body.appendChild(toast);
    
    // trigger animation
    setTimeout(() => toast.classList.add('show'), 50);
    
    // remove toast
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ==========================================
// 10. PRODUCT PROCESSING & RENDERING
// ==========================================
async function refreshProductsData() {
    try {
        allProducts = await db.getAllProducts();
        
        // Sort by expiry closest/expired first, then safety
        allProducts.sort((a, b) => {
            if (a.noExpiry && b.noExpiry) return b.createdAt - a.createdAt;
            if (a.noExpiry) return 1;
            if (b.noExpiry) return -1;
            return new Date(a.expiryDate) - new Date(b.expiryDate);
        });

        updateDashboardCounters();
        renderProductsList();
    } catch (err) {
        console.error("Refresh list error:", err);
    }
}

function getProductExpiryStatus(product) {
    if (product.noExpiry || !product.expiryDate) {
        return 'no-expiry';
    }

    const today = new Date();
    today.setHours(0,0,0,0);
    
    const expiry = new Date(product.expiryDate);
    expiry.setHours(0,0,0,0);
    
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return 'expired';
    } else if (diffDays <= expiryReminderDays) {
        return 'near';
    } else {
        return 'safe';
    }
}

function animateValue(element, start, end, duration) {
    if (start === end) {
        element.innerText = end;
        return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.innerText = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.innerText = end;
        }
    };
    window.requestAnimationFrame(step);
}

function shakeAppShell() {
    const shell = document.getElementById('app-container');
    if (shell) {
        shell.classList.add('shake-anim');
        setTimeout(() => shell.classList.remove('shake-anim'), 400);
    }
}

function updateDashboardCounters() {
    let total = allProducts.length;
    let expired = 0;
    let near = 0;
    let safe = 0;

    allProducts.forEach(p => {
        const status = getProductExpiryStatus(p);
        if (status === 'expired') expired++;
        else if (status === 'near') near++;
        else if (status === 'safe') safe++;
    });

    const totalEl = document.querySelector('#stat-total .value');
    const expiredEl = document.querySelector('#stat-expired .value');
    const nearEl = document.querySelector('#stat-near .value');
    const safeEl = document.querySelector('#stat-safe .value');

    const prevTotal = Number(totalEl.innerText) || 0;
    const prevExpired = Number(expiredEl.innerText) || 0;
    const prevNear = Number(nearEl.innerText) || 0;
    const prevSafe = Number(safeEl.innerText) || 0;

    animateValue(totalEl, prevTotal, total, 400);
    animateValue(expiredEl, prevExpired, expired, 400);
    animateValue(nearEl, prevNear, near, 400);
    animateValue(safeEl, prevSafe, safe, 400);

    // Pulse red alarm if any expired product
    if (expired > 0) {
        document.getElementById('stat-expired').classList.add('pulse-alert-card');
    } else {
        document.getElementById('stat-expired').classList.remove('pulse-alert-card');
    }
}

function renderProductsList() {
    const searchVal = document.getElementById('search-input').value.toLowerCase().trim();
    const activeFilter = document.querySelector('.filter-tab.active').getAttribute('data-filter');
    
    // Filter and Search logic
    displayedProducts = allProducts.filter(p => {
        const status = getProductExpiryStatus(p);
        
        // Expiry filters
        if (activeFilter !== 'all' && status !== activeFilter) {
            return false;
        }

        // Search text matching
        if (searchVal) {
            const nameMatch = p.name.toLowerCase().includes(searchVal);
            const barcodeMatch = p.barcode.toLowerCase().includes(searchVal);
            return nameMatch || barcodeMatch;
        }

        return true;
    });

    const listDiv = document.getElementById('products-list');
    const emptyState = document.getElementById('empty-state');
    
    listDiv.innerHTML = '';
    
    if (displayedProducts.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    scrollPage = 1;
    appendNextProductsBatch();
}

function appendNextProductsBatch() {
    const listDiv = document.getElementById('products-list');
    const start = (scrollPage - 1) * itemsPerPage;
    const end = Math.min(start + itemsPerPage, displayedProducts.length);
    
    const slice = displayedProducts.slice(start, end);
    
    slice.forEach((p, idx) => {
        const status = getProductExpiryStatus(p);
        const card = createProductCardElement(p, status, start + idx);
        listDiv.appendChild(card);
    });
}

function createProductCardElement(p, status, absoluteIndex) {
    const div = document.createElement('div');
    div.className = 'product-item';
    // Stagger item entry animation slightly
    div.style.animationDelay = `${(absoluteIndex % itemsPerPage) * 0.05}s`;
    
    let statusText = '';
    let badgeClass = '';
    
    if (status === 'expired') {
        statusText = '⚠️ Expired';
        badgeClass = 'badge-expired';
    } else if (status === 'near') {
        statusText = '🔔 Hampir Expired';
        badgeClass = 'badge-near';
    } else if (status === 'safe') {
        statusText = '✅ Aman';
        badgeClass = 'badge-safe';
    } else {
        statusText = '📦 No Expiry';
        badgeClass = 'badge-none';
    }

    const formattedPrice = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p.price);
    const expiryDisplay = p.noExpiry ? 'Tanpa Kedaluwarsa' : `Exp: ${formatReadableDate(p.expiryDate)}`;

    div.innerHTML = `
        <div class="product-img-wrapper">
            ${p.imageUri ? `<img src="${p.imageUri}" alt="${p.name}">` : `<i class="fa-solid fa-box"></i>`}
        </div>
        <div class="product-details">
            <div class="product-title-row">
                <h4 class="product-name" title="${p.name}">${p.name}</h4>
                <span class="product-badge ${badgeClass}">${statusText}</span>
            </div>
            <div class="product-price-stock">
                <span>${formattedPrice}</span>
                <span>Stok: <strong>${p.stockQuantity}</strong></span>
            </div>
            <div class="product-meta-row">
                <span class="product-expiry">${expiryDisplay}</span>
                <span class="product-barcode">${p.barcode}</span>
            </div>
        </div>
        <div class="product-item-actions">
            <button class="btn-item-action edit" data-id="${p.id}" title="Ubah"><i class="fa-solid fa-pen-to-square"></i></button>
            <button class="btn-item-action delete" data-id="${p.id}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
        </div>
    `;

    // Action listener edit
    div.querySelector('.btn-item-action.edit').addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        prepareProductForm(p);
        switchView('product-form');
    });

    // Action listener delete
    div.querySelector('.btn-item-action.delete').addEventListener('click', async (e) => {
        e.stopPropagation();
        sound.playClick();
        if (confirm(`Hapus produk "${p.name}" dari inventaris?`)) {
            try {
                await db.deleteProduct(p.id);
                showToast("Produk dihapus!");
                logToTerminal("DB", `Produk "${p.name}" berhasil dihapus dari inventaris.`, 'warning');
                await refreshProductsData();
            } catch (err) {
                console.error("Gagal menghapus produk:", err);
                showToast("Gagal menghapus!", "error");
                logToTerminal("ERROR", `Gagal menghapus produk: ${err.message}`, 'error');
            }
        }
    });

    return div;
}

function formatReadableDate(dateString) {
    if (!dateString) return '-';
    const parts = dateString.split('-');
    if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`; // DD/MM/YYYY
    }
    return dateString;
}

// ==========================================
// 11. REAL-TIME CAMERA SCANNER (HTML5 QR CODE)
// ==========================================
let currentCameraId = null;

function startCameraScanner() {
    const loadingEl = document.getElementById('camera-loading');
    const cameraSelect = document.getElementById('scanner-camera-select');
    loadingEl.style.display = 'block';
    isTorchOn = false;

    // Delay instantiation to ensure DOM is drawn
    setTimeout(async () => {
        try {
            // Get available camera devices
            const devices = await Html5Qrcode.getCameras();
            cameraSelect.innerHTML = '';
            
            if (devices && devices.length > 0) {
                devices.forEach(device => {
                    const opt = document.createElement('option');
                    opt.value = device.id;
                    opt.innerText = device.label || `Kamera ${cameraSelect.options.length + 1}`;
                    cameraSelect.appendChild(opt);
                });

                // Choose best back/rear camera by default if not set
                if (!currentCameraId) {
                    const backCam = devices.find(d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear') || d.label.toLowerCase().includes('environment'));
                    currentCameraId = backCam ? backCam.id : devices[devices.length - 1].id;
                }
                cameraSelect.value = currentCameraId;

                // Bind select change event (ensure it is bound once)
                if (!cameraSelect.dataset.listenerBound) {
                    cameraSelect.addEventListener('change', async (e) => {
                        currentCameraId = e.target.value;
                        sound.playClick();
                        stopCameraScanner();
                        // Restart with selected camera
                        startCameraScanner();
                    });
                    cameraSelect.dataset.listenerBound = 'true';
                }
            } else {
                const opt = document.createElement('option');
                opt.value = "";
                opt.innerText = "Kamera tidak terdeteksi";
                cameraSelect.appendChild(opt);
            }

            html5QrCode = new Html5Qrcode("scanner-viewport");
            const config = { 
                fps: 15, 
                qrbox: (width, height) => {
                    // Optimized EAN scanning dimensions (wide box)
                    return { width: width * 0.85, height: height * 0.5 };
                }
            };
            
            // Start using either deviceId or environment fallback
            const targetCamera = currentCameraId ? currentCameraId : { facingMode: "environment" };
            
            html5QrCode.start(
                targetCamera, 
                config, 
                onScanSuccess, 
                onScanFailure
            ).then(() => {
                loadingEl.style.display = 'none';
            }).catch(err => {
                console.error("Gagal memulai kamera scanner:", err);
                loadingEl.innerText = "Sensor kamera diblokir. Harap berikan izin.";
            });

        } catch (e) {
            console.error("HTML5Qrcode setup error: ", e);
            loadingEl.innerText = "Error initializing CameraX / ML Kit simulator.";
        }
    }, 150);
}

function stopCameraScanner() {
    if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
            html5QrCode = null;
        }).catch(err => {
            console.error("Gagal menghentikan scanner kamera:", err);
        });
    }
}

function triggerCameraFlash() {
    const flash = document.createElement('div');
    flash.className = 'camera-flash-overlay';
    document.body.appendChild(flash);
    setTimeout(() => {
        flash.classList.add('flash-active');
        setTimeout(() => flash.remove(), 350);
    }, 10);
}

function logToTerminal(tag, message, type = 'info') {
    const feed = document.getElementById('terminal-feed');
    if (!feed) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const line = document.createElement('div');
    line.className = 'terminal-line';
    line.innerHTML = `<span class="term-time">[${timeStr}]</span> <span class="term-tag ${type}">${tag.toUpperCase()}</span> ${message}`;
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
}

async function fetchProductDetails(barcode) {
    try {
        const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
        if (!res.ok) return null;
        const data = await res.json();
        if (data.status === 1 && data.product) {
            const p = data.product;
            const name = p.product_name_id || p.product_name || p.product_name_en || "Produk Tanpa Nama";
            const brand = p.brands ? ` (${p.brands})` : '';
            const image = p.image_front_url || p.image_url || null;
            
            // Extract extra retail metadata details
            const countries = p.countries || p.countries_tags?.join(', ') || 'Indonesia';
            const quantity = p.quantity || 'Tidak terdaftar';
            const nutriscore = p.nutriscore_grade || null;
            const categories = p.categories || 'Umum';
            const ingredients = p.ingredients_text_id || p.ingredients_text || p.ingredients_text_en || 'Komposisi tidak terdaftar.';

            return {
                name: `${name}${brand}`,
                imageUri: image,
                apiSpecs: {
                    origin: countries,
                    quantity: quantity,
                    nutriscore: nutriscore,
                    categories: categories,
                    ingredients: ingredients
                }
            };
        }
        return null;
    } catch (e) {
        console.error("Gagal mengambil detail produk dari API:", e);
        return null;
    }
}

async function onScanSuccess(decodedText, decodedResult) {
    sound.playBeep();
    triggerCameraFlash();
    // Trigger quick vibration if supported
    if (navigator.vibrate) {
        navigator.vibrate(100);
    }
    
    stopCameraScanner();
    showToast(`Scan berhasil: ${decodedText}`);
    logToTerminal("SCAN", `Sensor mendeteksi barcode: ${decodedText}`, 'info');
    
    // Check if barcode already exists
    try {
        const existing = await db.getProductByBarcode(decodedText);
        if (existing) {
            showToast("Produk ditemukan di database lokal!");
            logToTerminal("DB", `Barcode ${decodedText} sudah ada di database lokal: ${existing.name}`, 'info');
            prepareProductForm(existing);
            switchView('product-form');
        } else {
            showToast("Mencari detail produk online...");
            logToTerminal("API", `Mencari metadata untuk barcode ${decodedText} dari server Open Food Facts...`, 'info');
            const apiData = await fetchProductDetails(decodedText);
            
            if (apiData) {
                showToast("Data produk berhasil diambil!");
                logToTerminal("API", `Sukses mengambil detail online: ${apiData.name}`, 'success');
                prepareProductForm({
                    id: null,
                    barcode: decodedText,
                    name: apiData.name,
                    price: 15000, // Default estimated price, user can adjust
                    stockQuantity: 1,
                    noExpiry: false,
                    expiryDate: '',
                    imageUri: apiData.imageUri,
                    apiSpecs: apiData.apiSpecs
                });
            } else {
                showToast("Produk baru, silakan isi manual");
                logToTerminal("API", `Metadata tidak ditemukan untuk barcode ${decodedText}. Melakukan input manual.`, 'warning');
                prepareProductForm({
                    id: null,
                    barcode: decodedText,
                    name: '',
                    price: '',
                    stockQuantity: 1,
                    noExpiry: false,
                    expiryDate: '',
                    imageUri: null,
                    apiSpecs: null
                });
            }
            switchView('product-form');
        }
    } catch (e) {
        console.error("Query scanner data error:", e);
        logToTerminal("ERROR", `Pengecekan basis data gagal: ${e.message}`, 'error');
    }
}

function onScanFailure(error) {
    // Silent failure of scanning frames
}

function toggleScannerTorch() {
    if (html5QrCode && html5QrCode.isScanning) {
        sound.playClick();
        isTorchOn = !isTorchOn;
        html5QrCode.applyVideoConstraints({
            advanced: [{ torch: isTorchOn }]
        }).catch(err => {
            console.warn("Flashlight/Torch not supported on this device/browser.", err);
            isTorchOn = !isTorchOn; // reset
        });
    }
}

// Simulasi Scan untuk testing
function simulateMockBarcodeScan() {
    sound.playClick();
    
    const randomProduct = mockProductsDB[Math.floor(Math.random() * mockProductsDB.length)];
    const confirmScan = confirm(`Simulasi Scan Barcode:\n\nProduk: ${randomProduct.name}\nBarcode: ${randomProduct.barcode}\nHarga: Rp ${randomProduct.price}\n\nLanjutkan ke form?`);
    
    if (confirmScan) {
        onScanSuccess(randomProduct.barcode, null);
    }
}

// ==========================================
// 12. EXPORT & IMPORT (CSV)
// ==========================================
function exportToCSV() {
    sound.playClick();
    if (allProducts.length === 0) {
        showToast("Tidak ada produk untuk diekspor!", "error");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Barcode,Nama,Harga,Stok,NoExpiry,TanggalExpiry,CreatedAt\n";

    allProducts.forEach(p => {
        const row = [
            `"${p.barcode}"`,
            `"${p.name.replace(/"/g, '""')}"`,
            p.price,
            p.stockQuantity,
            p.noExpiry ? 1 : 0,
            p.expiryDate ? `"${p.expiryDate}"` : '""',
            p.createdAt
        ].join(",");
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `leanmart_backup_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Ekspor CSV berhasil!");
}

function importFromCSV(event) {
    sound.playClick();
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
        const text = e.target.result;
        const lines = text.split("\n");
        let importedCount = 0;
        let errors = 0;

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Simple CSV parser supporting quotes
            const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
            if (!matches || matches.length < 5) {
                errors++;
                continue;
            }

            try {
                const barcode = matches[0].replace(/"/g, '');
                const name = matches[1].replace(/"/g, '');
                const price = Number(matches[2]);
                const stockQuantity = Number(matches[3]);
                const noExpiry = Number(matches[4]) === 1;
                const expiryDate = (matches[5] && matches[5] !== '""') ? matches[5].replace(/"/g, '') : null;
                const createdAt = matches[6] ? Number(matches[6]) : Date.now();

                const product = {
                    barcode,
                    name,
                    price,
                    stockQuantity,
                    noExpiry,
                    expiryDate,
                    imageUri: null,
                    createdAt,
                    updatedAt: Date.now()
                };

                // Check if exists, update it, otherwise add
                const existing = await db.getProductByBarcode(barcode);
                if (existing) {
                    product.id = existing.id;
                    await db.updateProduct(product);
                } else {
                    await db.addProduct(product);
                }
                importedCount++;
            } catch (err) {
                console.error("Line parse error: ", line, err);
                errors++;
            }
        }

        showToast(`Impor selesai! Berhasil: ${importedCount}, Gagal: ${errors}`);
        await refreshProductsData();
        event.target.value = ''; // Reset input
    };
    reader.readAsText(file);
}

// ==========================================
// 13. NOTIFICATION & CRON CHECK SIMULATOR
// ==========================================
async function performDailyCheck(forced = false) {
    if (!notifyEnabled && !forced) return;

    try {
        logToTerminal("CRON", "Memulai pengecekan berkala kedaluwarsa produk...", 'info');
        const products = await db.getAllProducts();
        const expired = [];
        const near = [];

        products.forEach(p => {
            const status = getProductExpiryStatus(p);
            if (status === 'expired') {
                expired.push(p);
            } else if (status === 'near') {
                near.push(p);
            }
        });

        const totalAlerts = expired.length + near.length;
        logToTerminal("CRON", `Audit selesai. Expired: ${expired.length}, Hampir Expired: ${near.length}.`, totalAlerts > 0 ? 'warning' : 'success');

        // Render top action badge
        const badge = document.getElementById('notif-count');
        if (totalAlerts > 0) {
            badge.innerText = totalAlerts;
            badge.classList.remove('hidden');
            
            // Sound alarm if high priority expired exists
            if (expired.length > 0) {
                sound.playExpiredAlert();
                shakeAppShell(); // Shake the screen on high-priority expired alerts
            } else {
                sound.playBeep();
            }
        } else {
            badge.classList.add('hidden');
        }

        // If forced (via simulate bolt icon), pop up results modal immediately
        if (forced) {
            showActiveAlertsList(expired, near);
        }
    } catch (e) {
        console.error("Daily check failed:", e);
        logToTerminal("ERROR", `Daily check gagal: ${e.message}`, 'error');
    }
}

async function showActiveAlertsList(preFilteredExpired = null, preFilteredNear = null) {
    sound.playClick();
    
    let expired = preFilteredExpired;
    let near = preFilteredNear;

    if (!expired || !near) {
        // Query database on-demand
        try {
            const products = await db.getAllProducts();
            expired = [];
            near = [];
            products.forEach(p => {
                const status = getProductExpiryStatus(p);
                if (status === 'expired') expired.push(p);
                else if (status === 'near') near.push(p);
            });
        } catch (e) {
            console.error(e);
            return;
        }
    }

    const modalBody = document.getElementById('alert-modal-body-content');
    modalBody.innerHTML = '';

    if (expired.length === 0 && near.length === 0) {
        modalBody.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-shield-halved empty-icon" style="color: var(--status-safe)"></i>
                <h3>Semua Aman!</h3>
                <p>Tidak ada produk kedaluwarsa atau mendekati kedaluwarsa hari ini.</p>
            </div>
        `;
    } else {
        // Add Expired headers and items
        if (expired.length > 0) {
            const header = document.createElement('h4');
            header.className = 'alert-section-title text-expired';
            header.innerText = 'TELAH KEDALUWARSA (High Priority) ⚠️';
            modalBody.appendChild(header);

            expired.forEach(p => {
                const row = createAlertModalRow(p, 'expired');
                modalBody.appendChild(row);
            });
        }

        // Add Near Expired headers and items
        if (near.length > 0) {
            const header = document.createElement('h4');
            header.className = 'alert-section-title text-warning';
            header.innerText = 'HAMPIR KEDALUWARSA (Medium Priority) 🔔';
            modalBody.appendChild(header);

            near.forEach(p => {
                const row = createAlertModalRow(p, 'near');
                modalBody.appendChild(row);
            });
        }
    }

    // Open Modal
    document.getElementById('alert-modal').classList.remove('hidden');
}

function createAlertModalRow(p, type) {
    const div = document.createElement('div');
    div.className = 'alert-item-row';
    
    const textClass = type === 'expired' ? 'text-expired' : 'text-warning';
    
    div.innerHTML = `
        <div class="alert-item-info">
            <span class="alert-item-name">${p.name}</span>
            <span class="alert-item-expiry">Exp: ${formatReadableDate(p.expiryDate)} (Stok: ${p.stockQuantity})</span>
        </div>
        <button class="btn-primary-neon ${textClass}" style="padding: 4px 8px; font-size: 10px;" id="btn-alert-edit-${p.id}">Ubah</button>
    `;

    div.querySelector(`#btn-alert-edit-${p.id}`).addEventListener('click', () => {
        document.getElementById('alert-modal').classList.add('hidden');
        prepareProductForm(p);
        switchView('product-form');
    });

    return div;
}

function simulateTerminalSetup() {
    const textContainer = document.getElementById('onboarding-terminal-text');
    const btnContainer = document.getElementById('onboarding-btn-container');
    if (!textContainer) return;
    
    textContainer.innerHTML = '';
    btnContainer.classList.add('hidden');
    
    const lines = [
        { text: "$ bash setup_leanmart.sh", delay: 150, class: "cmd" },
        { text: "> loading core kernel modules...", delay: 400, class: "log" },
        { text: "  - [OK] module::db (indexeddb wrapper)", delay: 250, class: "sub" },
        { text: "  - [OK] module::sound_pool (synthesizer audio)", delay: 180, class: "sub" },
        { text: "  - [OK] module::scanner_bridge (html5_qrcode)", delay: 220, class: "sub" },
        { text: "> testing local storage persistence...", delay: 500, class: "log" },
        { text: "  - [OK] options loaded // theme=firecrawl", delay: 150, class: "sub" },
        { text: "> accessing camera hardware sensor...", delay: 600, class: "log" },
        { text: "  - [GRANTED] rear environment camera active", delay: 100, class: "sub" },
        { text: "> connecting external lookup APIs...", delay: 700, class: "log" },
        { text: "  - [CONNECTED] world.openfoodfacts.org", delay: 100, class: "sub" },
        { text: "> system ready for operations.", delay: 300, class: "success" }
    ];

    let currentLine = 0;
    
    function printNextLine() {
        if (currentLine < lines.length) {
            const lineData = lines[currentLine];
            const div = document.createElement('div');
            div.className = `term-line ${lineData.class || ''} font-mono`;
            div.innerText = lineData.text;
            textContainer.appendChild(div);
            
            // Auto scroll terminal
            textContainer.scrollTop = textContainer.scrollHeight;
            
            // play tiny tick sound
            sound.playBeep(); 
            
            currentLine++;
            setTimeout(printNextLine, lineData.delay);
        } else {
            // Show initialize button
            btnContainer.classList.remove('hidden');
        }
    }
    
    printNextLine();
}

