# SkinMatch – AI Skincare Recommendation 🌸🇮🇩
### Aplikasi Mobile Android Rekomendasi Produk Skincare Lokal Indonesia Resmi BPOM

**SkinMatch** adalah aplikasi mobile berbasis Android yang dikembangkan untuk membantu pengguna menemukan produk skincare lokal asli Indonesia yang paling presisi sesuai dengan jenis kulit, permasalahan wajah, dan tingkat sensitivitas, berlandaskan analisis ilmiah kandungan aktif (*active ingredients*) dan izin edar resmi BPOM RI.

---

## 📱 Arsitektur & Antarmuka Aplikasi Android

Aplikasi dirancang dengan panduan desain **Google Material 3** dan estetika kecantikan modern:
- **Android Status Bar & App Bar**: Indikator jam real-time, sinyal seluler, Wi-Fi, baterai, serta ikon aksi cepat.
- **Android Bottom Navigation Bar**: 5 tab utama navigasi cepat:
  1. 🏠 **Beranda & Kuis Analisis Kulit AI**: Kuesioner diagnostik kondisi wajah.
  2. 🤖 **Rekomendasi AI**: Rekomendasi produk terpersonalisasi, skor kecocokan persentase, dan panduan 5-langkah rutinitas skincare harian.
  3. 🇮🇩 **Brand Lokal Indonesia**: Direktori 18 brand lokal asli nusantara dengan profil pabrikan dan katalog eksklusif.
  4. 🔍 **Katalog & Filter**: Pencarian multi-kriteria (jenis kulit, masalah kulit, 10 kategori, rentang harga, urutan termurah/termahal).
  5. 🤍 **Favorit & Komparasi**: Penyimpanan produk favorit dan tabel komparasi berdampingan (*side-by-side comparison matrix*).
- **Portal Admin Terintegrasi (CRUD)**: Manajemen penuh database produk untuk menambah, mengedit harga/informasi, dan menghapus produk.
- **Tampilan Fleksibel**: Dilengkapi tombol toggle untuk mode *Mobile Device Frame* (simulasi layar Android) atau *Full-Screen Responsive*.

---

## 🏷️ 1. Database 18 Brand Skincare Lokal Asli Indonesia

Seluruh brand dalam database utama SkinMatch adalah **100% brand asal Indonesia** yang terdaftar di BPOM RI dan diproduksi oleh perusahaan lokal:

| No | Nama Brand | Perusahaan Pemilik | Kota Asal / Pabrik | Kategori Unggulan |
|---|---|---|---|---|
| 1 | **Wardah** | PT Paragon Technology and Innovation | Jakarta / Tangerang | Facial Wash, Toner, Serum, Sunscreen, Moisturizer |
| 2 | **Emina** | PT Paragon Technology and Innovation | Jakarta | Cleanser, Toner, Sunscreen, Scrub |
| 3 | **Azarine** | PT Wahana Kosmetika Indonesia | Sidoarjo, Jawa Timur | Sunscreen Gel, Exfo Toner, Acne Serum |
| 4 | **Somethinc** | PT Royal Pesona Indonesia | Jakarta | Serum Aktif, Jelly Cleanser, Sunscreen, Eye Gel |
| 5 | **Avoskin** | PT AVO Innovation & Technology | Yogyakarta | Miraculous Toner, PHTE, Eye Serum, Sunscreen |
| 6 | **Whitelab** | DEC Group (PT Pilar Mas Mandiri) | Jakarta Barat | Brightening Wash, Mugwort Toner, Cera-Mug Gel |
| 7 | **Hanasui** | PT Eka Jaya International | Tangerang, Banten | Power Barrier Serum, Collagen Sunscreen |
| 8 | **Implora** | PT Implora Sukses Abadi | Sidoarjo, Jawa Timur | Herba Cleanser, Luminous Serum, Sunscreen |
| 9 | **True to Skin** | PT Kirei Global Bersaudara | Jakarta | Matcha Oat Cleanser, Bakuchiol Serum, Eye Cream |
| 10 | **The Originote** | PT Nayue Kosmetik Indonesia | Jakarta | Hyalucera Gel, Cica Toner, Peeling Solution |
| 11 | **Facetology** | PT Cantik Alam Bahagia | Jakarta | Triple Care Sunscreen, Real Barrier Moisturizer |
| 12 | **Dear Me Beauty** | PT Garland Cantik Indonesia | Jakarta Barat | Skin Barrier Water Cream, Retinol Serum |
| 13 | **N'Pure** | PT Natural Pesona Indonesia | Jakarta | Cica Face Wash, Cica Toner Daun Asli, Acne Spot |
| 14 | **Skin Game** | PT Skin Game Indonesia | Jakarta | Theory Cleanser, Acne Warrior, Kind Moisturizer |
| 15 | **Studio Tropik** | PT Tropik Cantik Indonesia | Jakarta Selatan | Herbitus Skin Tonic, Probiome Tonic, Sunscreen |
| 16 | **Elsheskin** | PT Elshe Estetika Nusantara | Yogyakarta | Deep Cleanser, Radiant Serum, Blemish Spot |
| 17 | **Scarlett Whitening** | PT Optima Mandiri Sentosa | Jakarta | Brightening Wash, Acne Serum, 7x Ceramide Gel |
| 18 | **Bio Beauty Lab** | PT Bio Beauty Lab | Jakarta Barat | Acne Facial Oil, Luxurious Oil, Phyto Essence |

---

## 🚫 2. Klarifikasi Khusus Asal Merek: Skintific & Glad2Glow

Sesuai instruksi khusus:
> *"Skintific Indonesia (jika produk lokal yang dimaksud adalah brand asal Indonesia, jangan masukkan brand ini karena bukan brand Indonesia)"*  
> *"Pisahkan brand asal Indonesia dan brand internasional yang dijual di Indonesia."*

### Ketentuan Validasi SkinMatch:
1. **Skintific**: Berasal dari Guangzhou/Hong Kong, Republik Rakyat Tiongkok (didaftarkan melalui entitas luar negeri/Kanada). Meskipun berizin edar BPOM dan beroperasi di pasar Indonesia, status kepemilikan dan prinsipalnya adalah **Brand Internasional**. Oleh karena itu, Skintific **TIDAK** dimasukkan ke dalam daftar brand lokal asli Indonesia.
2. **Glad2Glow**: Merupakan *sister brand* satu grup di bawah naungan prinsipal yang sama dengan Skintific yang berpusat di luar negeri.
3. Aplikasi menyediakan pop-up edukasi transparan bertajuk **"Pembeda Origin: Lokal vs Internasional"** yang menjelaskan status kedua brand tersebut kepada pengguna serta merekomendasikan alternatif produk asli buatan Indonesia dengan fungsi setara (misal: *Somethinc Ceramic Skin Saviour, The Originote Hyalucera, atau Facetology Real Barrier*).

---

## 🧴 3. Sepuluh (10) Kategori Skincare Lengkap

Setiap produk dalam database dikelompokkan ke dalam 10 kategori terstandarisasi:
1. **Facial Wash**: Pembersih wajah harian berbusa lembut/gentle.
2. **Micellar Water**: Pembersih pembersih sisa riasan dan partikel tabir surya.
3. **Toner**: Penyegar dan penyeimbang pH kulit (Hydrating & Calming).
4. **Serum**: Konsentrat zat aktif tinggi penarget masalah spesifik.
5. **Essence**: Cairan nutrisi mikro pra-serum penghidrasi mendalam.
6. **Moisturizer**: Pelembap pengunci air dan pelindung benteng barrier.
7. **Sunscreen**: Perlindungan radiasi UV spektrum luas (Broad Spectrum).
8. **Acne Treatment**: Perawatan intensif pengempes jerawat aktif.
9. **Exfoliating Treatment**: Eksfoliator kimia (AHA/BHA/PHA) atau fisik.
10. **Eye Cream**: Krim/gel perawatan lingkaran mata hitam dan kantung mata.

---

## 🗄️ 4. Struktur Database Produk (14 Field Wajib)

Setiap entitas produk memiliki skema data:

```json
{
  "product_id": "wrd-cica-gel-moisturizer",
  "brand_name": "Wardah",
  "product_name": "Wardah Calm & Soothe Cica Complex Gel Moisturizer",
  "product_image": "https://images.unsplash.com/...",
  "category": "Moisturizer",
  "price": 119000,
  "main_ingredients": ["Centella Asiatica", "Madecassoside", "Panthenol", "Ceramide NP"],
  "ingredient_functions": {
    "Centella Asiatica": "Menenangkan jerawat yang meradang dan mengurangi kemerahan akut",
    "Ceramide NP": "Mengunci kelembapan dan memperkuat benteng pertahanan kulit"
  },
  "benefits": [
    "Meredakan kemerahan dan iritasi dalam waktu singkat",
    "Menjaga hidrasi kulit tanpa rasa lengket",
    "Memperbaiki skin barrier yang rusak"
  ],
  "suitable_skin_types": ["sensitif", "berminyak", "kombinasi", "kering"],
  "skin_concerns": ["jerawat", "kemerahan", "kering_dehidrasi"],
  "usage_instructions": "Oleskan gel secukupnya ke seluruh area wajah dan leher secara merata...",
  "bpom_number": "NA18230103684",
  "product_description": "Pelembap bertekstur watery gel dingin dengan kandungan Cica Complex...",
  "purchase_link": "https://www.wardahbeauty.com/...",
  "is_local": true
}
```

> **Catatan Harga**: Jika harga produk bernilai `null` atau `0`, aplikasi otomatis menampilkan teks: `"Harga belum tersedia"`.

---

## 🧠 5. Algoritma Rekomendasi Berbasis AI (`SkinMatchEngine`)

Sistem rekomendasi menghitung skor kecocokan persentase (20% – 99%) secara multi-faktor:
1. **Kesesuaian Tipe Kulit (+25 poin)**: Evaluasi terhadap kulit berminyak, kering, kombinasi, atau sensitif.
2. **Kesesuaian Masalah Wajah (+25 poin)**: Dicocokkan dengan jerawat, bekas jerawat (PIH/PIE), kusam, dehidrasi, pori-pori besar, dsb.
3. **Sinergi Kandungan Aktif (+20 poin)**:
   - *Kulit berminyak & jerawat*: Salicylic Acid, Tea Tree, Zinc PCA, Succinic Acid, Sulfur.
   - *Kulit kering*: Hyaluronic Acid 4D/9+, Ceramide NP, Squalane, Polyglutamic Acid, Oat.
   - *Kulit sensitif*: Centella Asiatica asli nusantara, Mugwort, Bisabolol, Allantoin, Oat.
   - *Kulit kusam*: Niacinamide, Alpha Arbutin, Vitamin C, Tranexamic Acid, Glutathione.
   - *Bekas jerawat*: Retinol terenkapsulasi, Bakuchiol, Tranexamic Acid, Alpha Arbutin.
4. **Faktor Keamanan Sensitivitas (+10 poin)**: Menurunkan bobot eksfoliasi keras bila sensitivitas tinggi dan memprioritaskan bahan ramah barrier.
5. **Rekomendasi Rutinitas Bertahap (Step 1 hingga 5/6)**: Menyusun paket urutan pemakaian harian yang sinergis dan aman.

---

## 🛠️ 6. Portal Admin CRUD & Penyimpanan Lokal

Aplikasi dilengkapi panel admin lengkap:
- **Create**: Tambah produk skincare baru dengan validasi field lengkap.
- **Read**: Tabel penelusuran seluruh database dengan nomor registrasi BPOM asli.
- **Update**: Edit informasi produk dan perbarui harga secara instan.
- **Delete**: Hapus produk dari katalog dengan konfirmasi keamanan.
- **Export & Backup**: Unduh cadangan database ke format file `skinmatch_products_indonesia.json`.
- **Reset**: Kembalikan data ke standar pabrikan BPOM asli kapan saja.

---

## 🚀 Panduan Menjalankan Aplikasi

Aplikasi berjalan pada port HTTP lokal (contoh: port 8088):

```powershell
# Buka PowerShell di folder project:
cd "C:\Users\YOGA\.gemini\antigravity\scratch\skinmatch"

# Jalankan server lokal:
powershell -ExecutionPolicy Bypass -File .\server.ps1
```

Buka URL di browser Google Chrome / HP Android:
`http://localhost:8088/index.html`
