/**
 * Example of fetching and converting URLs
 * Note: Requires Node.js environment
 */

const html2md = require('../dist/index').default

async function fetchAndConvert() {
  try {
    console.log('=== URL Fetching Example ===\n')

    // Example 1: Basic URL fetching
    console.log('Fetching from example.com...')
    const markdown = await html2md('https://example.com', {
      fetchOptions: {
        timeout: 10000,
        headers: {
          'User-Agent': 'html-to-md/1.0'
        }
      }
    })

    console.log('Converted Markdown:')
    console.log(markdown)
    console.log('\n')

    // Example 2: With wait time for client-side rendering
    console.log('=== With Wait Time ===')
    const markdownWithWait = await html2md('https://example.com', {
      fetchOptions: {
        timeout: 15000,
        waitAfterLoad: 2000 // Wait 2 seconds after page load
      }
    })

    console.log('Length:', markdownWithWait.length, 'characters')

  } catch (error) {
    console.error('Error:', error.message)
  }
}

// Run the example
if (require.main === module) {
  fetchAndConvert()
    .then(() => console.log('Done!'))
    .catch(err => console.error('Fatal error:', err))
}

module.exports = { fetchAndConvert }
