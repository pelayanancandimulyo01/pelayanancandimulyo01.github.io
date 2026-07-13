/**
 * ==========================================================================
 * APPLICATION LOGIC
 * Sistem Pelayanan Operator Sekolah (Layanan Terpadu)
 * ==========================================================================
 */

// MASUKKAN URL GOOGLE APPS SCRIPT (YANG SUDAH DIPERBARUI DENGAN FONNTE) DI SINI.
// Jika dibiarkan bawaan ('URL_WEB_APP_ANDA_DISINI'), aplikasi akan berjalan dalam
// "Mode Simulasi/Demo" sehingga Anda dapat langsung menguji tampilan dan fitur cetak tiket.
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby5G3pZTOWKravnNFlG-umPDPydoCRbZ7uMdcEcqd6WTleiA12mOxK8-ie1_izK1srg/exec';

// 1. Inisialisasi Ikon Lucide saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Set batas minimum tanggal kedatangan ke hari ini
    const dateInput = document.getElementById('tanggalKedatangan');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
});

// 2. Handler Pengiriman Formulir Layanan
const layananForm = document.getElementById('layananForm');
if (layananForm) {
    layananForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Mengambil nilai input
        const nama = document.getElementById('namaLengkap').value.trim();
        const waRaw = document.getElementById('nomorWA').value.trim();
        const layanan = document.getElementById('jenisLayanan').value;
        const tanggalRaw = document.getElementById('tanggalKedatangan').value;
        const waktu = document.getElementById('waktuKedatangan').value;

        // Validasi input tambahan
        if (!nama || !waRaw || !layanan || !tanggalRaw || !waktu) {
            alert("Harap lengkapi semua field formulir.");
            return;
        }

        // Format Nomor WA ke Standar Internasional (Kode Negara 62)
        let nomorWA = waRaw;
        if (nomorWA.startsWith('0')) {
            nomorWA = '62' + nomorWA.substring(1);
        }

        // Format Tanggal ke format lokal Indonesia (contoh: 13 Jul 2026)
        const dateObj = new Date(tanggalRaw);
        const formattedDate = dateObj.toLocaleDateString('id-ID', {
            day: '2-digit', 
            month: 'short', 
            year: 'numeric'
        });

        // Pembuatan Nomor Antrean Acak (OP-001 s.d OP-099)
        const randomCode = Math.floor(Math.random() * 99) + 1;
        const queueNumber = "OP-" + String(randomCode).padStart(3, '0');

        // Memunculkan Loading Overlay
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        }

        // --- MODE SIMULASI / DEMO ---
        // Menjalankan simulasi jika URL Apps Script belum dikonfigurasi
        const isDemoMode = !GOOGLE_SCRIPT_URL || 
                           GOOGLE_SCRIPT_URL === 'URL_WEB_APP_ANDA_DISINI' || 
                           GOOGLE_SCRIPT_URL.trim() === '';

        if (isDemoMode) {
            console.log("%c[DEMO MODE] Google Apps Script URL belum diisi. Menjalankan simulasi...", "color: #6366f1; font-weight: bold;");
            
            // Simulasikan delay jaringan selama 1.5 detik
            setTimeout(() => {
                showTicketResult(queueNumber, nama, layanan, formattedDate, waktu);
                if (overlay) {
                    overlay.classList.add('hidden');
                }
            }, 1500);
            return;
        }

        // --- MODE PRODUKSI (Koneksi Google Sheets & Fonnte) ---
        // Menyiapkan payload data form
        const formData = new URLSearchParams();
        formData.append('nama', nama);
        formData.append('nomorWA', nomorWA);
        formData.append('layanan', layanan);
        formData.append('tanggal', formattedDate);
        formData.append('waktu', waktu);
        formData.append('queueNumber', queueNumber);

        // Mengirim data menggunakan FETCH API (POST)
        fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error("Respon jaringan tidak berhasil.");
            }
            return response.json();
        })
        .then(data => {
            if (data.result === "success") {
                showTicketResult(queueNumber, nama, layanan, formattedDate, waktu);
            } else {
                alert("Gagal menyimpan data ke database: " + (data.message || "Unknown error"));
            }
        })
        .catch(error => {
            console.error('Error pengiriman database:', error);
            alert("Gagal terhubung ke Database. Pastikan URL Google Script Anda sudah benar dan aktif.");
        })
        .finally(() => {
            if (overlay) {
                overlay.classList.add('hidden');
            }
        });
    });
}

// 3. Menampilkan Hasil Tiket ke UI
function showTicketResult(queueNumber, nama, layanan, tanggal, waktu) {
    // Isi data ke elemen tiket
    const resNomorAntrean = document.getElementById('resNomorAntrean');
    const resNama = document.getElementById('resNama');
    const resLayanan = document.getElementById('resLayanan');
    const resTanggalText = document.getElementById('resTanggalText');
    const resWaktuText = document.getElementById('resWaktuText');

    if (resNomorAntrean) resNomorAntrean.textContent = queueNumber;
    if (resNama) resNama.textContent = nama;
    if (resLayanan) resLayanan.textContent = layanan;
    if (resTanggalText) resTanggalText.textContent = tanggal;
    if (resWaktuText) resWaktuText.textContent = waktu;

    // Transisi Halaman (Sembunyikan Form, Tampilkan Tiket)
    const formSection = document.getElementById('formSection');
    const resultSection = document.getElementById('resultSection');

    if (formSection) {
        formSection.classList.add('hidden');
    }
    if (resultSection) {
        resultSection.classList.remove('hidden');
    }

    // Re-inisialisasi Ikon Lucide di dalam layout tiket baru
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// 4. Mereset Formulir dan Kembali ke Layar Awal
function resetForm() {
    const form = document.getElementById('layananForm');
    if (form) {
        form.reset();
    }

    const formSection = document.getElementById('formSection');
    const resultSection = document.getElementById('resultSection');

    if (resultSection) {
        resultSection.classList.add('hidden');
    }
    if (formSection) {
        formSection.classList.remove('hidden');
    }

    // Arahkan fokus ke input pertama untuk kemudahan akses
    const namaInput = document.getElementById('namaLengkap');
    if (namaInput) {
        namaInput.focus();
    }
}

// 5. Logika Modal Dialog Popup (About Me, Tutorial, Saran & Kritik)
const infoModal = document.getElementById('infoModal');
const modalTitle = document.getElementById('modalTitle');
const modalSubtitle = document.getElementById('modalSubtitle');
const modalBody = document.getElementById('modalBody');
const modalCloseBtn = document.getElementById('modalCloseBtn');

const modalData = {
    about: {
        title: "Tentang CANDIKU",
        icon: "user",
        category: "Profil Layanan",
        body: `
            <div class="modal-about-content">
                <p class="about-lead"><strong>CANDIKU (Candi Kebanggaanku)</strong> adalah inovasi sistem pelayanan administrasi sekolah terpadu yang dirancang khusus untuk SDN Candimulyo 01 guna mempermudah civitas akademika dan masyarakat umum.</p>
                
                <div class="about-features">
                    <div class="about-feature-item">
                        <i data-lucide="check-circle-2"></i>
                        <span>Pendaftaran antrean TU secara online yang cepat & praktis.</span>
                    </div>
                    <div class="about-feature-item">
                        <i data-lucide="check-circle-2"></i>
                        <span>Notifikasi instan tiket antrean dikirim langsung ke WhatsApp.</span>
                    </div>
                    <div class="about-feature-item">
                        <i data-lucide="check-circle-2"></i>
                        <span>Transparansi alur pelayanan operator sekolah.</span>
                    </div>
                </div>

                <div class="developer-credit-box">
                    <span class="credit-label">Dikembangkan Oleh:</span>
                    <div>
                        <a href="https://portofoliowindu.github.io/" target="_blank" class="modal-watermark-link" style="display: inline-flex; align-items: center; gap: 6px;">
                            <i data-lucide="award" style="width: 14px; height: 14px;"></i>
                            Fudak Winduko, SH. , M.Pd.
                        </a>
                    </div>
                </div>
            </div>
        `
    },
    tutorial: {
        title: "Panduan Penggunaan",
        icon: "book-open",
        category: "Panduan Pendaftaran",
        body: `
            <ol class="modal-tutorial-list">
                <li>Isi <strong>Nama Lengkap</strong> Anda sesuai dengan kartu identitas resmi.</li>
                <li>Masukkan <strong>Nomor WhatsApp</strong> aktif (contoh: 08123456789) untuk menerima tiket digital secara otomatis.</li>
                <li>Pilih <strong>Tujuan Layanan</strong> administrasi yang Anda perlukan dari menu pilihan.</li>
                <li>Tentukan <strong>Tanggal Kehadiran</strong> serta prakiraan <strong>Jam Operasional</strong> kedatangan Anda.</li>
                <li>Klik tombol <strong>Generate Tiket Antrean</strong> untuk memproses.</li>
                <li>E-Tiket akan dikirimkan ke WhatsApp Anda. Tunjukkan tiket tersebut kepada petugas TU saat Anda tiba di sekolah.</li>
            </ol>
        `
    },
    saran: {
        title: "Saran & Kritik",
        icon: "message-square-plus",
        category: "Umpan Balik Layanan",
        body: `
            <p style="margin-bottom: 16px;">Kami sangat menghargai setiap masukan, saran, maupun kritik Anda guna menyempurnakan layanan dan kenyamanan aplikasi <strong>CANDIKU</strong>.</p>
            <p style="margin-bottom: 20px;">Silakan kirimkan saran dan kritik Anda secara langsung melalui WhatsApp ke Admin:</p>
            <a href="https://api.whatsapp.com/send?phone=6285730945687&text=Halo%20Admin,%20saya%20ingin%20memberikan%20saran/kritik%20tentang%20layanan%20CANDIKU..." target="_blank" class="btn btn-primary" style="width:100%; display:inline-flex; justify-content:center; text-decoration:none;">
                <i data-lucide="message-circle" style="width:18px; height:18px; margin-right:8px;"></i>
                Kirim Saran via WhatsApp
            </a>
        `
    }
};

function openModal(type) {
    const data = modalData[type];
    if (!data || !infoModal) return;

    // Set judul modal
    modalTitle.textContent = data.title;
    
    // Set kategori dan ikon di subtitle modal
    if (modalSubtitle) {
        modalSubtitle.innerHTML = `<i data-lucide="${data.icon}"></i> <span>${data.category}</span>`;
    }
    
    // Set konten modal
    modalBody.innerHTML = data.body;

    // Tampilkan modal
    infoModal.classList.remove('hidden');

    // Re-inisialisasi ikon Lucide di dalam modal
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function closeModal() {
    if (infoModal) {
        infoModal.classList.add('hidden');
    }
}

// Event Listeners untuk tombol-tombol navigasi header
const btnAbout = document.getElementById('btnAbout');
const btnTutorial = document.getElementById('btnTutorial');
const btnSaran = document.getElementById('btnSaran');

if (btnAbout) btnAbout.addEventListener('click', () => openModal('about'));
if (btnTutorial) btnTutorial.addEventListener('click', () => openModal('tutorial'));
if (btnSaran) btnSaran.addEventListener('click', () => openModal('saran'));

// Event Listener untuk tombol tutup
if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
}

// Tutup modal jika pengguna mengklik di luar area kartu modal (pada overlay)
if (infoModal) {
    infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) {
            closeModal();
        }
    });
}

// 6. Logika Hamburger Menu (Layar Kecil)
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileNavDropdown = document.getElementById('mobileNavDropdown');
const mobBtnAbout = document.getElementById('mobBtnAbout');
const mobBtnTutorial = document.getElementById('mobBtnTutorial');
const mobBtnSaran = document.getElementById('mobBtnSaran');

function toggleMobileMenu() {
    if (!mobileNavDropdown || !mobileMenuBtn) return;
    const isHidden = mobileNavDropdown.classList.toggle('hidden');
    mobileMenuBtn.classList.toggle('active', !isHidden);
    
    // Animasi perubahan ikon (burger ke silang)
    if (isHidden) {
        mobileMenuBtn.innerHTML = '<i data-lucide="menu"></i>';
    } else {
        mobileMenuBtn.innerHTML = '<i data-lucide="x"></i>';
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function closeMobileMenu() {
    if (!mobileNavDropdown || !mobileMenuBtn) return;
    mobileNavDropdown.classList.add('hidden');
    mobileMenuBtn.classList.remove('active');
    mobileMenuBtn.innerHTML = '<i data-lucide="menu"></i>';
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Event listener klik tombol burger
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMobileMenu();
    });
}

// Event listener untuk item di menu dropdown mobile
if (mobBtnAbout) {
    mobBtnAbout.addEventListener('click', () => {
        openModal('about');
        closeMobileMenu();
    });
}
if (mobBtnTutorial) {
    mobBtnTutorial.addEventListener('click', () => {
        openModal('tutorial');
        closeMobileMenu();
    });
}
if (mobBtnSaran) {
    mobBtnSaran.addEventListener('click', () => {
        openModal('saran');
        closeMobileMenu();
    });
}

// Tutup menu jika klik di mana saja di luar menu
document.addEventListener('click', (e) => {
    if (mobileNavDropdown && !mobileNavDropdown.classList.contains('hidden')) {
        if (!mobileNavDropdown.contains(e.target) && e.target !== mobileMenuBtn && !mobileMenuBtn.contains(e.target)) {
            closeMobileMenu();
        }
    }
});
