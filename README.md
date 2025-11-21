# Google Maps Scraper

Google Maps scraper menggunakan Node.js dan Puppeteer untuk mengekstrak data lengkap tempat dari Google Maps.

## Fitur

- ✅ **Command Line Interface** - Tinggal input query dan lokasi
- ✅ **Data Lengkap** - Nama, rating, reviews, kategori, alamat, telepon, website, jam buka
- ✅ **Auto Export** - Otomatis save ke CSV dan JSON
- ✅ **Scroll Otomatis** - Load lebih banyak hasil
- ✅ **Detail Per Tempat** - Scrape info lengkap dari setiap halaman tempat
- ✅ **Stealth Mode** - Menghindari deteksi bot
- ✅ **User Friendly** - Interface yang mudah digunakan

## Instalasi

1. Clone atau download project ini
2. Install dependencies:

```bash
npm install
```

## Cara Penggunaan

### Command Line (Super Simple!)

Langsung ketik command dan jalankan:

```bash
# Format dasar
npm start -- <query>

# Dengan lokasi
npm start -- <query> -l <lokasi>

# Dengan jumlah hasil
npm start -- <query> -l <lokasi> -n <jumlah>
```

**Contoh:**
```bash
npm start -- bakso
npm start -- restaurant -l Jakarta
npm start -- "coffee shop" -l Bandung -n 20
npm start -- hotel -l Bali -n 15
```

**Options:**
- `-l, --location <lokasi>` - Lokasi pencarian (opsional)
- `-n, --number <jumlah>` - Jumlah hasil maksimal (default: 10)
- `--show-browser` - Tampilkan browser (default: hidden)

### Contoh Output

```bash
npm start -- bakso -l Malang -n 15

╔═══════════════════════════════════════════╗
║   🗺️  GOOGLE MAPS SCRAPER   🗺️           ║
╚═══════════════════════════════════════════╝

📋 Parameter:
   Query    : bakso
   Lokasi   : Malang
   Jumlah   : 15 tempat
   Mode     : Headless (background)
   Estimasi : ~1 menit

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔍 Mencari: bakso Malang
📍 Ditemukan 15 tempat, mengambil detail...
   1/15 - Mengambil data...
   2/15 - Mengambil data...
   ...
✅ Selesai! Total 15 tempat berhasil di-scrape

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ SELESAI!

📊 Hasil:
   15 tempat berhasil di-scrape
   Waktu: 0m 47s

📁 File tersimpan:
   CSV  : bakso-malang-2025-11-19T12-30-45.csv
   JSON : bakso-malang-2025-11-19T12-30-45.json

📋 Preview hasil:

1. Bakso Malang Cak Cull
   ⭐ 4.1 | 📝 (416) | 📍 Jl. Sigura - Gura No.34
   📞 (0341) 571-xxx

2. Bakso President
   ⭐ 4.3 | 📝 (892) | 📍 Jl. Bendungan Sigura-Gura

3. Bakso Bakar Pak Man
   ⭐ 4.5 | 📝 (1,234) | 📍 Jl. Veteran No. 12
   📞 0812-xxxx-xxxx

   ... dan 12 tempat lainnya (lihat file CSV/JSON)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Data Yang Di-Scrape

Scraper ini mengambil semua informasi yang tersedia:

- ✅ **Nama Tempat**
- ✅ **Rating** (bintang)
- ✅ **Jumlah Reviews**
- ✅ **Kategori** (Restaurant, Hotel, dll)
- ✅ **Alamat Lengkap**
- ✅ **Nomor Telepon** (jika tersedia)
- ✅ **Website** (jika tersedia)
- ✅ **Jam Buka/Tutup**
- ✅ **Price Level** ($ $$ $$$)
- ✅ **Plus Code** (koordinat)
- ✅ **URL Google Maps**

## Format Output

### CSV
File CSV siap dibuka di Excel/Google Sheets dengan kolom:
```csv
name,rating,reviews,category,address,phone,website,hours,priceLevel,plusCode,url
"Bakso Malang Cak Cull",4.1,"(416)","Bakso restaurant","Jl. Sigura - Gura No.34","(0341) 571-xxx","baksomalang.com","Open · Closes 11:00 pm","N/A","GQ43+XX","https://maps.google.com/..."
```

### JSON
File JSON terstruktur untuk integrasi dengan aplikasi lain:
```json
[
  {
    "name": "Bakso Malang Cak Cull",
    "rating": "4.1",
    "reviews": "(416)",
    "category": "Bakso restaurant",
    "address": "Jl. Sigura - Gura No.34",
    "phone": "(0341) 571-xxx",
    "website": "baksomalang.com",
    "hours": "Open · Closes 11:00 pm",
    "priceLevel": "N/A",
    "plusCode": "GQ43+XX",
    "url": "https://maps.google.com/..."
  }
]
```

## Penggunaan Programmatic (Untuk Developer)

Jika ingin menggunakan scraper dalam kode Anda sendiri:

```javascript
import GoogleMapsScraper from './scraper.js';

async function main() {
  const scraper = new GoogleMapsScraper({
    headless: true,   // Mode headless
    timeout: 30000
  });

  try {
    // Scrape tempat
    const results = await scraper.searchPlaces('restaurant', 'Jakarta', 10);
    
    // Export
    await scraper.exportToCSV(results, 'output.csv');
    await scraper.exportToJSON(results, 'output.json');
    
  } finally {
    await scraper.close();
  }
}

main();
```

## API Reference

### `GoogleMapsScraper(options)`

Constructor untuk membuat instance scraper.

**Options:**
- `headless` (boolean): Mode headless browser (default: true)
- `timeout` (number): Timeout dalam ms (default: 30000)

### `searchPlaces(query, location, maxResults)`

Mencari tempat di Google Maps dan mengambil detail lengkap setiap tempat.

**Parameters:**
- `query` (string): Kata kunci pencarian (contoh: "restaurant", "hotel", "bakso")
- `location` (string): Lokasi pencarian (contoh: "Jakarta", "Bali", "Malang")
- `maxResults` (number): Maksimal hasil yang diambil (default: 20)

**Returns:** Array of place objects dengan struktur lengkap:
```javascript
{
  name: "Nama Tempat",
  rating: "4.1",
  reviews: "(416)",
  category: "Bakso restaurant",
  address: "Jl. Sigura - Gura No.34",
  phone: "(0341) 571-xxx",
  website: "baksomalang.com",
  hours: "Open · Closes 11:00 pm",
  priceLevel: "$$",
  plusCode: "GQ43+XX",
  url: "https://www.google.com/maps/..."
}
```

### `getPlaceDetails(placeUrl)`

Mendapatkan detail lengkap dari sebuah tempat.

**Parameters:**
- `placeUrl` (string): URL tempat dari Google Maps

**Returns:** Object dengan detail tempat termasuk phone, website, hours, dll.

### `exportToJSON(data, filename)`

Export data ke file JSON.

**Parameters:**
- `data` (array): Array of objects to export
- `filename` (string): Nama file output (default: "results.json")

### `exportToCSV(data, filename)`

Export data ke file CSV.

**Parameters:**
- `data` (array): Array of objects to export
- `filename` (string): Nama file output (default: "results.csv")

### `close()`

Menutup browser dan membersihkan resources.

## Contoh Output

**JSON:**
```json
[
  {
    "name": "Restaurant ABC",
    "rating": 4.5,
    "reviews": "(234)",
    "category": "Restaurant",
    "address": "Jl. Sudirman No. 123, Jakarta",
    "url": "https://www.google.com/maps/place/..."
  }
]
```

**CSV:**
```csv
name,rating,reviews,category,address,url
"Restaurant ABC",4.5,"(234)","Restaurant","Jl. Sudirman No. 123, Jakarta","https://www.google.com/maps/..."
```

## Tips & Best Practices

- ✅ **Mode Headless**: Gunakan `headless: true` (jawab `y`) untuk scraping lebih cepat
- ✅ **Jumlah Hasil**: Mulai dengan 5-10 hasil dulu untuk testing
- ✅ **Koneksi Internet**: Pastikan koneksi stabil, scraping membutuhkan waktu
- ✅ **Data Kosong**: Beberapa tempat mungkin tidak punya nomor telepon/website
- ⚠️ **Rate Limiting**: Jangan scrape terlalu banyak sekaligus (max 50-100)
- ⚠️ **Delay**: Sudah ada delay otomatis 1 detik per tempat

## Troubleshooting

**Browser tidak terbuka:**
```bash
npm install  # Install ulang dependencies
```

**Data tidak lengkap / N/A:**
- Normal jika tempat tidak punya website/telepon
- Google Maps bisa ubah struktur HTML sewaktu-waktu
- Coba dengan keyword yang lebih spesifik

**Error "Navigation timeout":**
- Koneksi internet lambat, coba lagi
- Tingkatkan timeout di `scraper.js` (line 9)
- Tutup aplikasi yang pakai banyak bandwidth

**Scraping lambat:**
- Normal! Setiap tempat perlu 2-3 detik
- 10 tempat = ~30 detik
- Gunakan mode headless untuk sedikit lebih cepat

## FAQ

**Q: Berapa lama waktu scraping?**  
A: Sekitar 2-3 detik per tempat. 10 tempat = ~30 detik.

**Q: Apa bisa scrape ribuan tempat?**  
A: Secara teknis bisa, tapi tidak disarankan. Google bisa block IP Anda.

**Q: Data apa yang bisa diambil?**  
A: Semua yang tampil di Google Maps: nama, rating, reviews, alamat, telepon (jika ada), website (jika ada), jam buka, kategori, dll.

**Q: Apa legal?**  
A: Untuk penggunaan personal/riset OK. Untuk komersial, cek Terms of Service Google.

## License

MIT

## Disclaimer

Tool ini dibuat untuk tujuan edukasi. Pastikan mengikuti Terms of Service Google Maps dan jangan gunakan untuk scraping dalam skala besar yang melanggar aturan.
