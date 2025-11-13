/**
 * Example of using html-to-md with Puppeteer for full SPA support
 *
 * Install dependencies:
 * npm install puppeteer
 */

const html2md = require('../dist/index').default
const { createPuppeteerFetcher } = require('../dist/utils/fetchHtml')

async function convertSPA() {
  let browser

  try {
    console.log('=== Puppeteer Integration Example ===\n')

    // Note: This example requires puppeteer to be installed
    // You can install it with: npm install puppeteer
    const puppeteer = require('puppeteer')

    console.log('Launching browser...')
    browser = await puppeteer.launch({
      headless: 'new'
    })

    // Create a custom fetcher with Puppeteer
    const customFetcher = createPuppeteerFetcher(browser, {
      waitUntil: 'networkidle0', // Wait for network to be idle
      scrollToBottom: false // Don't scroll (set to true for lazy-loaded content)
    })

    console.log('Fetching and converting URL...')
    const markdown = await html2md('https://example.com', {
      fetchOptions: {
        customFetcher,
        timeout: 30000
      }
    })

    console.log('Converted Markdown:')
    console.log(markdown.substring(0, 500) + '...')
    console.log('\nTotal length:', markdown.length, 'characters')

    // Example with wait for specific selector
    console.log('\n=== With Selector Wait ===')
    const fetcherWithSelector = createPuppeteerFetcher(browser, {
      waitUntil: 'networkidle2',
      waitForSelector: 'body', // Wait for body element
      scrollToBottom: true // Scroll to trigger lazy loading
    })

    const markdown2 = await html2md('https://example.com', {
      fetchOptions: {
        customFetcher: fetcherWithSelector,
        waitAfterLoad: 1000 // Additional wait time
      }
    })

    console.log('Length with selector wait:', markdown2.length, 'characters')

  } catch (error) {
    if (error.code === 'MODULE_NOT_FOUND' && error.message.includes('puppeteer')) {
      console.error('\nError: Puppeteer is not installed.')
      console.error('Please install it with: npm install puppeteer')
    } else {
      console.error('Error:', error.message)
    }
  } finally {
    if (browser) {
      console.log('\nClosing browser...')
      await browser.close()
    }
  }
}

// Run the example
if (require.main === module) {
  convertSPA()
    .then(() => console.log('\nDone!'))
    .catch(err => console.error('Fatal error:', err))
}

module.exports = { convertSPA }
