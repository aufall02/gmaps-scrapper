#!/usr/bin/env node
import GoogleMapsScraper from './scraper.js';
import { program } from 'commander';

program
  .name('gmaps-scraper')
  .description('🗺️  Google Maps Scraper - Extract data from Google Maps')
  .version('1.0.0')
  .argument('<query>', 'Search query (e.g., restaurant, hotel, cafe)')
  .option('-l, --location <location>', 'Location to search in', '')
  .option('-n, --number <number>', 'Maximum number of results', '10')
  .option('--show-browser', 'Show browser window (default: hidden)')
  .action(async (query, options) => {
    await runScraper(query, options);
  });

program.parse();

async function runScraper(query, options) {
  const location = options.location || '';
  const maxResults = parseInt(options.number) || 10;
  const headless = !options.showBrowser;

  console.log(`\nGoogle Maps Scraper\n`);
  console.log(`Query: ${query}${location ? ` | Lokasi: ${location}` : ''} | Jumlah: ${maxResults}`);
  
  const estimatedMinutes = Math.ceil((maxResults * 3) / 60);
  console.log(`Estimasi waktu: ~${estimatedMinutes} menit\n`);

  try {
    const startTime = Date.now();

    // Inisialisasi scraper
    const scraper = new GoogleMapsScraper({
      headless: headless,
      timeout: 30000
    });

    // Scrape data
    const results = await scraper.searchPlaces(query, location, maxResults);

    const endTime = Date.now();
    const elapsedSeconds = Math.round((endTime - startTime) / 1000);
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    const remainingSeconds = elapsedSeconds % 60;

    if (results.length === 0) {
      console.log('\nTidak ada hasil ditemukan\n');
      await scraper.close();
      return;
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const cleanQuery = query.replace(/[^a-z0-9]/gi, '-').toLowerCase();
    const cleanLocation = location ? location.replace(/[^a-z0-9]/gi, '-').toLowerCase() : 'all';
    const baseFilename = `${cleanQuery}-${cleanLocation}-${timestamp}`;

    // Export ke CSV dan JSON
    await scraper.exportToCSV(results, `${baseFilename}.csv`);
    await scraper.exportToJSON(results, `${baseFilename}.json`);

    console.log(`\nSelesai! ${results.length} tempat berhasil di-scrape (${elapsedMinutes}m ${remainingSeconds}s)`);
    console.log(`File: ${baseFilename}.csv`);
    console.log(`File: ${baseFilename}.json\n`);

    results.slice(0, 3).forEach((place, index) => {
      console.log(`${index + 1}. ${place.name} | Rating: ${place.rating} | ${place.address}`);
      if (place.phone !== 'N/A') console.log(`   Telepon: ${place.phone}`);
    });

    if (results.length > 3) {
      console.log(`\n... +${results.length - 3} tempat lainnya\n`);
    } else {
      console.log('');
    }

    await scraper.close();

  } catch (error) {
    console.error('\nError:', error.message);
    console.error('Tips: Cek koneksi internet atau coba kurangi jumlah hasil\n');
    process.exit(1);
  }
}
