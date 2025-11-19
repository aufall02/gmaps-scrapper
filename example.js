import GoogleMapsScraper from './scraper.js';

async function main() {
  const scraper = new GoogleMapsScraper({
    headless: false, // Set to true to run without browser UI
    timeout: 30000
  });

  try {
    // Example 1: Search for restaurants in a location
    console.log('\n=== Example 1: Searching for restaurants ===\n');
    const restaurants = await scraper.searchPlaces('restaurant', 'Jakarta', 10);
    console.log(`\nFound ${restaurants.length} restaurants`);
    console.log(restaurants.slice(0, 3)); // Show first 3 results

    // Export to JSON
    await scraper.exportToJSON(restaurants, 'restaurants.json');

    // Export to CSV
    await scraper.exportToCSV(restaurants, 'restaurants.csv');

    // Example 2: Get detailed information for a specific place
    if (restaurants.length > 0 && restaurants[0].url !== 'N/A') {
      console.log('\n=== Example 2: Getting place details ===\n');
      const placeDetails = await scraper.getPlaceDetails(restaurants[0].url);
      console.log(placeDetails);
    }

    // Example 3: Search for coffee shops
    console.log('\n=== Example 3: Searching for coffee shops ===\n');
    const coffeeShops = await scraper.searchPlaces('coffee shop', 'Bandung', 5);
    console.log(`\nFound ${coffeeShops.length} coffee shops`);
    console.log(coffeeShops);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await scraper.close();
    console.log('\nScraper closed');
  }
}

main();
