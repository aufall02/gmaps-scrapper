import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

class GoogleMapsScraper {
  constructor(options = {}) {
    this.headless = options.headless !== false;
    this.timeout = options.timeout || 30000;
  }

  async initialize() {
    this.browser = await puppeteer.launch({
      headless: this.headless,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-blink-features=AutomationControlled'
      ]
    });
    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1366, height: 768 });
    await this.page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
  }

  async searchPlaces(query, location = '', maxResults = 20) {
    try {
      if (!this.browser) {
        await this.initialize();
      }

      const searchQuery = location ? `${query} ${location}` : query;
      const url = `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
      
      console.log(`🔍 Mencari: ${searchQuery}`);
      await this.page.goto(url, { waitUntil: 'networkidle2', timeout: this.timeout });

      // Wait for results to load
      await this.page.waitForSelector('div[role="feed"]', { timeout: this.timeout });
      
      // Scroll to load more results
      await this.scrollResults(maxResults);

      // Extract place URLs first
      const placeUrls = await this.extractPlaceUrls(maxResults);
      console.log(`📍 Ditemukan ${placeUrls.length} tempat, mengambil detail...`);

      // Get detailed info for each place
      const places = [];
      for (let i = 0; i < placeUrls.length; i++) {
        console.log(`   ${i + 1}/${placeUrls.length} - Mengambil data...`);
        const details = await this.getPlaceDetails(placeUrls[i]);
        if (details) {
          places.push(details);
        }
        await this.sleep(1000); // Delay to avoid rate limiting
      }
      
      console.log(`✅ Selesai! Total ${places.length} tempat berhasil di-scrape\n`);
      return places;

    } catch (error) {
      console.error('Error searching places:', error.message);
      throw error;
    }
  }

  async extractPlaceUrls(maxResults) {
    const urls = await this.page.evaluate((max) => {
      const results = [];
      const placeElements = document.querySelectorAll('div[role="feed"] > div > div > a');

      for (let i = 0; i < Math.min(placeElements.length, max); i++) {
        const element = placeElements[i];
        if (element.href) {
          results.push(element.href);
        }
      }

      return results;
    }, maxResults);

    return urls;
  }

  async scrollResults(maxResults) {
    const scrollSelector = 'div[role="feed"]';
    let previousHeight = 0;
    let currentHeight = await this.page.evaluate((sel) => {
      const element = document.querySelector(sel);
      return element ? element.scrollHeight : 0;
    }, scrollSelector);

    let attempts = 0;
    const maxAttempts = Math.ceil(maxResults / 10);

    while (attempts < maxAttempts && currentHeight > previousHeight) {
      await this.page.evaluate((sel) => {
        const element = document.querySelector(sel);
        if (element) {
          element.scrollTop = element.scrollHeight;
        }
      }, scrollSelector);

      await this.sleep(2000);

      previousHeight = currentHeight;
      currentHeight = await this.page.evaluate((sel) => {
        const element = document.querySelector(sel);
        return element ? element.scrollHeight : 0;
      }, scrollSelector);

      attempts++;
    }
  }



  async getPlaceDetails(placeUrl) {
    try {
      await this.page.goto(placeUrl, { waitUntil: 'domcontentloaded', timeout: this.timeout });
      
      // Wait for place details to load
      await this.sleep(2000);

      const details = await this.page.evaluate(() => {
        const getTextContent = (selector) => {
          const element = document.querySelector(selector);
          return element ? element.textContent.trim() : '';
        };

        const getAttribute = (selector, attr) => {
          const element = document.querySelector(selector);
          return element ? element.getAttribute(attr) : '';
        };

        // Nama tempat
        const name = getTextContent('h1.DUwDvf') || getTextContent('h1');

        // Rating dan reviews
        let rating = '';
        let reviewCount = '';
        const ratingDiv = document.querySelector('div.F7nice');
        if (ratingDiv) {
          const ratingSpan = ratingDiv.querySelector('span[aria-hidden="true"]');
          rating = ratingSpan ? ratingSpan.textContent.trim() : '';
          
          const reviewSpan = ratingDiv.querySelector('span[aria-label*="review"]');
          if (reviewSpan) {
            const match = reviewSpan.getAttribute('aria-label')?.match(/([\d,]+)/);
            reviewCount = match ? match[1] : '';
          }
        }

        // Kategori
        const category = getTextContent('button.DkEaL');

        // Alamat
        let address = '';
        const addressButton = document.querySelector('button[data-item-id="address"]');
        if (addressButton) {
          const addressDiv = addressButton.querySelector('div.fontBodyMedium');
          address = addressDiv ? addressDiv.textContent.trim() : '';
        }

        // Nomor telepon
        let phone = '';
        const phoneButton = document.querySelector('button[data-item-id*="phone"]');
        if (phoneButton) {
          const phoneDiv = phoneButton.querySelector('div.fontBodyMedium');
          phone = phoneDiv ? phoneDiv.textContent.trim() : '';
        }

        // Website
        let website = '';
        const websiteLink = document.querySelector('a[data-item-id="authority"]');
        if (websiteLink) {
          const websiteDiv = websiteLink.querySelector('div.fontBodyMedium');
          website = websiteDiv ? websiteDiv.textContent.trim() : '';
        }

        // Jam buka
        let hours = '';
        const hoursButton = document.querySelector('button[data-item-id="oh"]');
        if (hoursButton) {
          const hoursDiv = hoursButton.querySelector('div.fontBodyMedium');
          hours = hoursDiv ? hoursDiv.textContent.trim() : '';
          
          // Cek status buka/tutup
          const ariaLabel = hoursButton.getAttribute('aria-label');
          if (ariaLabel) {
            hours = ariaLabel;
          }
        }

        // Plus code (koordinat)
        let plusCode = '';
        const plusCodeButton = document.querySelector('button[data-item-id="oloc"]');
        if (plusCodeButton) {
          const plusCodeDiv = plusCodeButton.querySelector('div.fontBodyMedium');
          plusCode = plusCodeDiv ? plusCodeDiv.textContent.trim() : '';
        }

        // Price level ($ $$ $$$)
        let priceLevel = '';
        const priceSpan = document.querySelector('span[aria-label*="Price"]');
        if (priceSpan) {
          priceLevel = priceSpan.getAttribute('aria-label') || '';
        }

        return {
          name: name || 'N/A',
          rating: rating || 'N/A',
          reviews: reviewCount || 'N/A',
          category: category || 'N/A',
          address: address || 'N/A',
          phone: phone || 'N/A',
          website: website || 'N/A',
          hours: hours || 'N/A',
          priceLevel: priceLevel || 'N/A',
          plusCode: plusCode || 'N/A',
          url: window.location.href
        };
      });

      return details;

    } catch (error) {
      console.error('Error getting place details:', error.message);
      return null;
    }
  }

  async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async exportToJSON(data, filename = 'results.json') {
    const fs = await import('fs/promises');
    await fs.writeFile(filename, JSON.stringify(data, null, 2));
    console.log(`Data exported to ${filename}`);
  }

  async exportToCSV(data, filename = 'results.csv') {
    const fs = await import('fs/promises');
    
    if (data.length === 0) {
      console.log('No data to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        const escaped = ('' + value).replace(/"/g, '\\"');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    await fs.writeFile(filename, csvRows.join('\n'));
    console.log(`Data exported to ${filename}`);
  }
}

export default GoogleMapsScraper;
