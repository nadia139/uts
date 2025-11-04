const bookAuthors = {
    "ASIP4301": "Shniak dan Poyndes<br>Nungin",
    "EKMA4002": "Erna Chotidjah Suhatmi, SE.,M.Ak",
    "EKMA4310": "Hj.Mu'ah<br>Tri Ifa Indrayani<br>H.Masram<br>Muhammad Sulton", 
    "BIOL4211": "Imam Mishbach | Henderite L. Ohee<br>Dirk YP Runtuboi | John D. Kalor<br>Basa T. Rumahorbo | Ervina Indrayani",
    "PAUD4401": "Drs.Ahmad Susanto,M.Pd"
};

let adminMode = false;

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    setupModals();

    const toggleAdminBtn = document.getElementById('toggleAdmin');
    if (toggleAdminBtn) {
        toggleAdminBtn.addEventListener('click', function() {
            adminMode = !adminMode;
            this.textContent = adminMode ? '👤 Mode User' : '👨‍💼 Mode Admin';
            displayBooksGrid();
        });
    }

    if (document.getElementById('booksGrid')) {
        displayBooksGrid();
    }

    updateCartCount();
}

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const user = dataPengguna.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        alert('Login berhasil!');
        window.location.href = 'dashboard.html';
    } else {
        alert('Email/password yang anda masukkan salah');
    }
}

function setupModals() {
    const lupaPasswordBtn = document.getElementById('lupaPassword');
    const lupaPasswordModal = document.getElementById('modalLupaPassword');
    
    if (lupaPasswordBtn && lupaPasswordModal) {
        lupaPasswordBtn.addEventListener('click', () => {
            lupaPasswordModal.style.display = 'block';
        });
    }

    const daftarBtn = document.getElementById('daftar');
    const daftarModal = document.getElementById('modalDaftar');
    
    if (daftarBtn && daftarModal) {
        daftarBtn.addEventListener('click', () => {
            daftarModal.style.display = 'block';
        });
    }

    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    window.addEventListener('click', function(e) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });

    const formTambahBuku = document.getElementById('formTambahBuku');
    if (formTambahBuku) {
        formTambahBuku.addEventListener('submit', function(e) {
            e.preventDefault();
            tambahBukuBaru(this);
        });
    }
}

function displayBooksGrid() {
    const booksGrid = document.getElementById('booksGrid');
    
    if (!booksGrid) return;
    
    booksGrid.innerHTML = '';
    
    dataKatalogBuku.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        
        const authors = bookAuthors[book.kodeBarang] || 'Penulis tidak tersedia';
        
        bookCard.innerHTML = `
            <div class="book-cover" onclick="showBookDetail('${book.kodeBarang}')">
                <img src="${book.cover}" alt="${book.namaBarang}" class="book-cover-image" 
                     onerror="handleImageError(this)">
                <div class="book-cover-fallback" style="display: none;">
                    <div class="book-cover-content">
                        <div class="book-title">${book.namaBarang}</div>
                        <div class="book-authors">${getFirstAuthor(authors)}</div>
                    </div>
                </div>
            </div>
            <div class="book-info">
                <div class="book-code">${book.kodeBarang}</div>
                <div class="book-meta">
                    <span>${book.jenisBarang}</span>
                    <span>Edisi ${book.edisi}</span>
                </div>
                <div class="book-price">${book.harga}</div>
                <div class="book-stock">Stok: ${book.stok}</div>
                
                <!-- TOMBOL SHOPEE STYLE -->
                <div class="book-actions">
                    <button class="btn-beli-sekarang" onclick="beliSekarang('${book.kodeBarang}')">
                        🛍️ Beli Sekarang
                    </button>
                    <button class="btn-tambah-troli" onclick="tambahKeKeranjang('${book.kodeBarang}')">
                        🛒 Tambah Troli
                    </button>
                </div>
                
                ${adminMode ? `
                <!-- Tombol admin (edit/hapus) hanya tampil di mode admin -->
                <div class="book-actions" style="margin-top: 10px;">
                    <button class="btn-small-primary" onclick="editBuku('${book.kodeBarang}')">✏️ Edit</button>
                    <button class="btn-small-danger" onclick="hapusBuku('${book.kodeBarang}')">🗑️ Hapus</button>
                </div>
                ` : ''}
            </div>
        `;
        
        booksGrid.appendChild(bookCard);
    });
}

function beliSekarang(kodeBarang) {
    const book = dataKatalogBuku.find(b => b.kodeBarang === kodeBarang);
    if (book) {
        const cart = [{
            kodeBarang: book.kodeBarang,
            namaBarang: book.namaBarang,
            harga: book.harga,
            qty: 1
        }];
        

        localStorage.setItem('cart', JSON.stringify(cart));

        window.location.href = 'checkout.html';
    }
}

function showBookDetail(kodeBarang) {
    const book = dataKatalogBuku.find(b => b.kodeBarang === kodeBarang);
    if (!book) return;
    
    const modal = document.getElementById('modalDetailBuku');
    const content = document.getElementById('modalDetailContent');
    
    if (!modal || !content) {
        console.error('Modal element not found');
        return;
    }
    
    const authors = bookAuthors[book.kodeBarang] || 'Penulis tidak tersedia';
    
    content.innerHTML = `
        <div class="modal-detail-content">
            <div class="modal-book-cover">
                <img src="${book.cover}" alt="${book.namaBarang}" class="modal-cover-image"
                     onerror="handleModalImageError(this)">
                <div class="modal-cover-fallback" style="display: none;">
                    <h2>${book.namaBarang}</h2>
                    <p>${authors}</p>
                </div>
            </div>
            
            <div class="modal-book-details">
                <div class="detail-grid">
                    <div class="detail-item">
                        <div class="detail-label">Kode Barang</div>
                        <div class="detail-value">${book.kodeBarang}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Jenis Barang</div>
                        <div class="detail-value">${book.jenisBarang}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Edisi</div>
                        <div class="detail-value">${book.edisi}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Stok Tersedia</div>
                        <div class="detail-value">${book.stok} buku</div>
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 20px;">
                    <h3 style="color: #ff4757; font-size: 1.8em; margin-bottom: 20px;">${book.harga}</h3>
                    
                    <!-- TOMBOL SHOPEE STYLE DI MODAL -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                        <button class="btn-beli-sekarang" onclick="beliSekarang('${book.kodeBarang}')">
                            🛍️ Beli Sekarang
                        </button>
                        <button class="btn-tambah-troli" onclick="tambahKeKeranjang('${book.kodeBarang}'); document.getElementById('modalDetailBuku').style.display='none';">
                            🛒 Tambah Troli
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    setupModalClose(modal);
}

function handleImageError(imgElement) {
    imgElement.style.display = 'none';
    const fallback = imgElement.nextElementSibling;
    if (fallback && fallback.classList.contains('book-cover-fallback')) {
        fallback.style.display = 'flex';
    }
}

function handleModalImageError(imgElement) {
    imgElement.style.display = 'none';
    const fallback = imgElement.nextElementSibling;
    if (fallback && fallback.classList.contains('modal-cover-fallback')) {
        fallback.style.display = 'flex';
    }
}

function getFirstAuthor(authors) {
    return authors.split('<br>')[0] + (authors.split('<br>').length > 1 ? '...' : '');
}

function setupModalClose(modal) {
    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };
    }
    
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

function tambahKeKeranjang(kodeBarang) {
    const book = dataKatalogBuku.find(b => b.kodeBarang === kodeBarang);
    if (book) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        t
        const existingItem = cart.find(item => item.kodeBarang === kodeBarang);
        
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({
                kodeBarang: book.kodeBarang,
                namaBarang: book.namaBarang,
                harga: book.harga,
                qty: 1
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        
        alert(`"${book.namaBarang}" telah ditambahkan ke keranjang!`);
        
        const modal = document.getElementById('modalDetailBuku');
        if (modal) {
            modal.style.display = 'none';
        }

        updateCartCount();
    }
}

function updateCartCount() {
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountElement.textContent = totalItems;
    }
}

function editBuku(kodeBarang) {
    const book = dataKatalogBuku.find(b => b.kodeBarang === kodeBarang);
    if (book) {
        const newStok = prompt(`Edit stok untuk ${book.namaBarang}:`, book.stok);
        if (newStok !== null && !isNaN(newStok)) {
            book.stok = parseInt(newStok);
            displayBooksGrid();
            alert('Stok berhasil diupdate!');
        }
    }
}

function hapusBuku(kodeBarang) {
    if (confirm(`Apakah Anda yakin ingin menghapus buku ${kodeBarang}?`)) {
        const index = dataKatalogBuku.findIndex(book => book.kodeBarang === kodeBarang);
        if (index !== -1) {
            dataKatalogBuku.splice(index, 1);
            displayBooksGrid();
            alert('Buku berhasil dihapus!');
        }
    }
}

function tambahBukuBaru(form) {
    const inputs = form.querySelectorAll('input');
    
    const newBook = {
        kodeBarang: inputs[0].value,
        namaBarang: inputs[1].value,
        jenisBarang: inputs[2].value,
        edisi: inputs[3].value,
        stok: parseInt(inputs[4].value),
        harga: inputs[5].value,
        cover: "img/" + inputs[6].value
    };
    
    dataKatalogBuku.push(newBook);
    
    bookAuthors[newBook.kodeBarang] = "Penulis";
    
    displayBooksGrid();
    
    document.getElementById('modalTambahBuku').style.display = 'none';
    form.reset();
    
    alert('Buku berhasil ditambahkan!');
}

function handleTrackingSearch() {
    const input = document.getElementById('inputTracking').value;
    const hasilTracking = document.getElementById('hasilTracking');
    const tidakDitemukan = document.getElementById('tidakDitemukan');
    
    if (!input) {
        alert('Masukkan nomor Delivery Order');
        return;
    }
    
    const trackingData = dataTracking[input];
    
    if (trackingData) {
        displayTrackingInfo(trackingData);
        hasilTracking.style.display = 'block';
        tidakDitemukan.style.display = 'none';
    } else {
        hasilTracking.style.display = 'none';
        tidakDitemukan.style.display = 'block';
    }
}

function displayTrackingInfo(data) {
    document.getElementById('nomorDO').textContent = data.nomorDO;
    document.getElementById('namaPemesan').textContent = data.nama;
    document.getElementById('statusPengiriman').textContent = data.status;
    document.getElementById('ekspedisi').textContent = data.ekspedisi;
    document.getElementById('tanggalKirim').textContent = data.tanggalKirim;
    document.getElementById('jenisPaket').textContent = data.paket;
    document.getElementById('totalPembayaran').textContent = data.total;
    
    let progress = 0;
    if (data.status === 'Dikirim') progress = 30;
    if (data.status === 'Dalam Perjalanan') progress = 70;
    if (data.status === 'Selesai') progress = 100;
    
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${progress}%`;
    
    if (progress < 30) {
        progressFill.style.background = '#e74c3c';
    } else if (progress < 70) {
        progressFill.style.background = '#f39c12';
    } else {
        progressFill.style.background = '#27ae60';
    }
    const timeline = document.getElementById('daftarPerjalanan');
    timeline.innerHTML = '';
    
    data.perjalanan.forEach(item => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        timelineItem.innerHTML = `
            <div class="timeline-time">${item.waktu}</div>
            <div class="timeline-desc">${item.keterangan}</div>
        `;
        timeline.appendChild(timelineItem);
    });
}

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    if ((email === 'rina@gmail.com' && password === 'rina123') ||
        (email === 'agus@gmail.com' && password === 'agus123') ||
        (email === 'siti@gmail.com' && password === 'siti123')) {
        
        const user = {
            nama: email.split('@')[0],
            email: email,
            role: 'User'
        };
        localStorage.setItem('currentUser', JSON.stringify(user));
        alert('Login berhasil!');
        window.location.href = 'dashboard.html';
    } else {
        alert('Email/password yang anda masukkan salah');
    }
}