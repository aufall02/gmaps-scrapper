#!/usr/bin/env node
import GoogleMapsScraper from './scraper.js';
import { program } from 'commander';
import readline from 'readline';

program
  .name('gmaps-scraper')
  .description('🗺️  Google Maps Scraper - Extract data from Google Maps')
  .version('1.0.0')
  .argument('[query]', 'Search query (e.g., restaurant, hotel, cafe)')
  .option('-l, --location <location>', 'Location to search in')
  .option('-n, --number <number>', 'Maximum number of results', '10')
  .option('--no-headless', 'Show browser (default: headless mode)')
  .action(async (query, options) => {
    await runScraper(query, options);
  });

program.parse();

async function runScraper(queryArg, options) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  function question(prompt) {
    return new Promise((resolve) => {
      rl.question(prompt, resolve);
    });
  }

  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🗺️  GOOGLE MAPS SCRAPER CLI   🗺️       ║');
  console.log('╚═══════════════════════════════════════════╝\n');

  try {
    // Get query (from args or prompt)
    let query = queryArg;
    if (!query) {
      query = await question('📝 Masukkan kata kunci (contoh: restaurant, hotel, cafe): ');
      if (!query.trim()) {
        console.log('❌ Kata kunci tidak boleh kosong!');
        rl.close();
        return;
      }
    }

    // Get location (from options or prompt)
    let location = options.location || '';
    if (!location && !queryArg) {
      location = await question('📍 Masukkan lokasi (contoh: Jakarta, Bandung) [Enter jika tidak ada]: ');
    }

    // Get max results (from options or prompt)
    let maxResults = parseInt(options.number) || 10;
    if (!queryArg) {
      const maxResultsInput = await question(`🔢 Jumlah hasil maksimal (default: ${maxResults}): `);
      maxResults = parseInt(maxResultsInput) || maxResults;
    }

    const headless = options.headless !== false;

    console.log('\n⏳ Memulai scraping...');
    if (headless) console.log('   Mode: Headless (background)');
    console.log(`   Query: ${query}`);
    if (location) console.log(`   Lokasi: ${location}`);
    console.log(`   Max hasil: ${maxResults}\n`);

    // Inisialisasi scraper
    const scraper = new GoogleMapsScraper({
      headless: headless,
      timeout: 30000
    });

    // Scrape data
    const results = await scraper.searchPlaces(query, location, maxResults);

    if (results.length === 0) {
      console.log('❌ Tidak ada hasil ditemukan.');
    } else {
      // Tampilkan preview hasil
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📊 PREVIEW HASIL:\n');
      
      results.slice(0, 3).forEach((place, index) => {
        console.log(`${index + 1}. ${place.name}`);
        console.log(`   ⭐ Rating: ${place.rating} (${place.reviews} reviews)`);
        console.log(`   🏷️  Kategori: ${place.category}`);
        console.log(`   📍 Alamat: ${place.address}`);
        if (place.phone !== 'N/A') console.log(`   📞 Telepon: ${place.phone}`);
        if (place.website !== 'N/A') console.log(`   🌐 Website: ${place.website}`);
        if (place.hours !== 'N/A') console.log(`   🕐 Jam: ${place.hours}`);
        console.log('');
      });

      if (results.length > 3) {
        console.log(`   ... dan ${results.length - 3} tempat lainnya\n`);
      }

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      // Generate filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const cleanQuery = query.replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const baseFilename = `${cleanQuery}-${location.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'all'}-${timestamp}`;

      // Export ke CSV dan JSON
      await scraper.exportToCSV(results, `${baseFilename}.csv`);
      await scraper.exportToJSON(results, `${baseFilename}.json`);

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('✅ SELESAI!');
      console.log(`📁 File CSV: ${baseFilename}.csv`);
      console.log(`📁 File JSON: ${baseFilename}.json`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }

    await scraper.close();
    rl.close();

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}
