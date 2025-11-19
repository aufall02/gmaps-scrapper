import GoogleMapsScraper from './scraper.js';

async function main() {
  const scraper = new GoogleMapsScraper({
    headless: false,
    timeout: 30000
  });

  try {
    // Simple search
    const results = await scraper.searchPlaces('hotel', 'Bali', 15);
    
    console.log(`\nFound ${results.length} places:\n`);
    results.forEach((place, index) => {
      console.log(`${index + 1}. ${place.name}`);
      console.log(`   Rating: ${place.rating || 'N/A'} | Reviews: ${place.reviews}`);
      console.log(`   Category: ${place.category}`);
      console.log(`   Address: ${place.address}`);
      console.log(`   URL: ${place.url}\n`);
    });

    // Save results
    await scraper.exportToJSON(results, 'hotels-bali.json');
    await scraper.exportToCSV(results, 'hotels-bali.csv');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await scraper.close();
  }
}

main();
