# SPA Support for html-to-md

This document describes the enhanced Single Page Application (SPA) support added to html-to-md.

## Features

### 1. URL Support

You can now pass URLs directly to `html2md()` and it will automatically fetch and convert the HTML:

```javascript
import html2md from 'html-to-md'

// Automatically detects URL and fetches HTML
const markdown = await html2md('https://example.com')
console.log(markdown)
```

### 2. Basic Fetch Options

Configure timeout, headers, and other fetch options:

```javascript
const markdown = await html2md('https://example.com', {
  fetchOptions: {
    timeout: 30000, // 30 seconds
    headers: {
      'Authorization': 'Bearer token',
      'User-Agent': 'MyBot/1.0'
    },
    followRedirects: true,
    waitAfterLoad: 2000 // Wait 2 seconds for JS to execute
  }
})
```

### 3. Custom Fetcher

For advanced SPA support, provide a custom fetcher function:

```javascript
const customFetcher = async (url, options) => {
  // Your custom logic here
  // Could use axios, fetch, or any HTTP client
  const response = await axios.get(url, {
    headers: options.headers,
    timeout: options.timeout
  })
  return response.data
}

const markdown = await html2md('https://example.com', {
  fetchOptions: {
    customFetcher
  }
})
```

### 4. Puppeteer Integration

For full SPA support with JavaScript rendering, use the provided Puppeteer helper:

```javascript
import html2md from 'html-to-md'
import { createPuppeteerFetcher } from 'html-to-md/dist/utils/fetchHtml'
import puppeteer from 'puppeteer'

async function convertSPA() {
  // Launch browser
  const browser = await puppeteer.launch()

  // Create custom fetcher with Puppeteer
  const customFetcher = createPuppeteerFetcher(browser, {
    waitUntil: 'networkidle0', // Wait until network is idle
    waitForSelector: '.main-content', // Wait for specific element
    scrollToBottom: true // Scroll to trigger lazy loading
  })

  // Convert SPA to markdown
  const markdown = await html2md('https://spa-example.com', {
    fetchOptions: {
      customFetcher,
      waitAfterLoad: 3000 // Additional wait time
    }
  })

  console.log(markdown)

  // Close browser
  await browser.close()
}

convertSPA()
```

### 5. Playwright Integration

You can also integrate with Playwright:

```javascript
import html2md from 'html-to-md'
import { chromium } from 'playwright'

async function convertWithPlaywright() {
  const browser = await chromium.launch()
  const context = await browser.newContext()

  const customFetcher = async (url, options) => {
    const page = await context.newPage()

    // Set custom headers
    if (options.headers) {
      await page.setExtraHTTPHeaders(options.headers)
    }

    // Navigate to page
    await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: options.timeout || 30000
    })

    // Wait for dynamic content
    if (options.waitAfterLoad) {
      await page.waitForTimeout(options.waitAfterLoad)
    }

    // Get HTML
    const html = await page.content()
    await page.close()

    return html
  }

  const markdown = await html2md('https://example.com', {
    fetchOptions: { customFetcher }
  })

  await browser.close()
  return markdown
}
```

## Enhanced Markdown Formatting

The library now includes improved markdown formatting for better readability:

### Improved Code Blocks

Enhanced language detection supports more patterns and language aliases:

```javascript
// Detects language from various class names:
// - language-javascript, lang-js, data-language="js"
// - Automatically normalizes: js → javascript, py → python, etc.
```

### Better Table Formatting

Tables now have improved spacing and alignment:

```markdown
| Header 1 | Header 2 | Header 3 |
|----------|:--------:|---------:|
| Cell 1   | Cell 2   | Cell 3   |
| Data 1   | Data 2   | Data 3   |
```

### Improved Whitespace Handling

- Removes excessive blank lines (more than 2 consecutive)
- Ensures proper spacing around block elements
- Cleans up trailing spaces
- Normalizes line endings

### Better List Formatting

Nested lists now maintain proper indentation:

```markdown
- Item 1
  - Nested item 1.1
  - Nested item 1.2
    - Deeply nested item
- Item 2
  1. Numbered nested item
  2. Another numbered item
```

### Enhanced Blockquotes

Improved handling of nested blockquotes:

```markdown
> Level 1 quote
>> Level 2 quote
>>> Level 3 quote
```

## API Reference

### `html2md(urlOrHtml, options, force)`

Main function that auto-detects URLs and HTML strings.

**Parameters:**
- `urlOrHtml` (string): URL or HTML string to convert
- `options` (object): Conversion options
  - All existing options (skipTags, emptyTags, etc.)
  - `fetchOptions` (object): Fetch configuration for URLs
    - `timeout` (number): Request timeout in milliseconds (default: 10000)
    - `headers` (object): Custom HTTP headers
    - `waitAfterLoad` (number): Wait time after page load (default: 0)
    - `customFetcher` (function): Custom fetch function
    - `followRedirects` (boolean): Follow HTTP redirects (default: true)
- `force` (boolean): Force override config

**Returns:**
- For HTML strings: `string` (synchronous)
- For URLs: `Promise<string>` (asynchronous)

### `html2mdSync(html, options, force)`

Synchronous conversion for HTML strings only.

### `html2mdAsync(url, options, force)`

Asynchronous conversion with URL fetching.

### `isUrl(str)`

Utility to check if a string is a valid HTTP/HTTPS URL.

### `fetchHtml(url, options)`

Utility to fetch HTML from a URL.

### `createPuppeteerFetcher(browser, options)`

Helper to create a Puppeteer-based custom fetcher.

## Migration Guide

### For Existing Users

The library remains **100% backward compatible**. All existing code will work without changes:

```javascript
// This still works exactly as before
const markdown = html2md('<html>...</html>')
```

### New Features

To use new features, simply pass URLs or add fetch options:

```javascript
// New: Pass URLs directly
const markdown = await html2md('https://example.com')

// New: Configure fetch behavior
const markdown = await html2md('https://example.com', {
  fetchOptions: { timeout: 20000 }
})
```

## Examples

See the `examples/` directory for complete examples:
- `basic-fetch.js` - Simple URL fetching
- `with-puppeteer.js` - Full SPA support with Puppeteer
- `with-playwright.js` - Playwright integration
- `custom-fetcher.js` - Custom fetcher implementation

## Performance Tips

1. **For static sites**: Use default fetching (no Puppeteer needed)
2. **For simple SPAs**: Use `waitAfterLoad` option (lightweight)
3. **For complex SPAs**: Use Puppeteer/Playwright with `customFetcher`
4. **Reuse browser instances**: When converting multiple URLs, reuse the same browser instance

```javascript
// Good: Reuse browser
const browser = await puppeteer.launch()
const fetcher = createPuppeteerFetcher(browser)

for (const url of urls) {
  const md = await html2md(url, {
    fetchOptions: { customFetcher: fetcher }
  })
}

await browser.close()

// Bad: Launch new browser for each URL (slow!)
for (const url of urls) {
  const browser = await puppeteer.launch()
  const fetcher = createPuppeteerFetcher(browser)
  const md = await html2md(url, { fetchOptions: { customFetcher: fetcher } })
  await browser.close()
}
```

## Troubleshooting

### "Request timeout" errors

Increase the timeout value:

```javascript
const markdown = await html2md(url, {
  fetchOptions: { timeout: 60000 } // 60 seconds
})
```

### Dynamic content not appearing

Use `waitAfterLoad` or a custom fetcher with Puppeteer:

```javascript
const markdown = await html2md(url, {
  fetchOptions: {
    waitAfterLoad: 5000, // Wait 5 seconds
    customFetcher: createPuppeteerFetcher(browser, {
      waitUntil: 'networkidle0'
    })
  }
})
```

### CORS errors in browser

URL fetching only works in Node.js environment or with proper CORS setup.

## License

Same as html-to-md (MIT)
