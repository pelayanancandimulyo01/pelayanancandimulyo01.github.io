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
