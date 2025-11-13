/**
 * Fetch HTML from a URL with SPA support
 * This module provides utilities for fetching HTML content from URLs
 * with basic support for client-side rendered content
 */

export interface FetchHtmlOptions {
  /**
   * Request timeout in milliseconds
   * @default 10000
   */
  timeout?: number

  /**
   * Custom headers to send with the request
   */
  headers?: Record<string, string>

  /**
   * Wait time in milliseconds after page load to allow JS to execute
   * Useful for simple SPAs that render quickly
   * @default 0
   */
  waitAfterLoad?: number

  /**
   * Custom fetch function for advanced use cases
   * Can be used to integrate with Puppeteer, Playwright, etc.
   */
  customFetcher?: (url: string, options: FetchHtmlOptions) => Promise<string>

  /**
   * Follow redirects
   * @default true
   */
  followRedirects?: boolean
}

/**
 * Check if a string is a valid URL
 */
export function isUrl(str: string): boolean {
  if (typeof str !== 'string') return false
  try {
    const url = new URL(str)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Fetch HTML content from a URL
 * For Node.js environment, uses https/http modules
 * For browser environment, uses fetch API
 */
export async function fetchHtml(
  url: string,
  options: FetchHtmlOptions = {}
): Promise<string> {
  const {
    timeout = 10000,
    headers = {},
    waitAfterLoad = 0,
    customFetcher,
    followRedirects = true,
  } = options

  // Use custom fetcher if provided
  if (customFetcher) {
    return await customFetcher(url, options)
  }

  // Browser environment
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          ...headers,
        },
        signal: controller.signal,
        redirect: followRedirects ? 'follow' : 'manual',
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const html = await response.text()

      // Wait for potential client-side rendering
      if (waitAfterLoad > 0) {
        await new Promise((resolve) => setTimeout(resolve, waitAfterLoad))
      }

      return html
    } finally {
      clearTimeout(timeoutId)
    }
  }

  // Node.js environment
  return await fetchHtmlNode(url, { timeout, headers, followRedirects })
}

/**
 * Fetch HTML in Node.js environment using built-in https/http modules
 */
async function fetchHtmlNode(
  url: string,
  options: {
    timeout: number
    headers: Record<string, string>
    followRedirects: boolean
  }
): Promise<string> {
  // Try to use node-fetch if available
  try {
    // Dynamic import for node-fetch (optional dependency)
    // @ts-ignore
    const fetch = require('node-fetch')
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), options.timeout)

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          ...options.headers,
        },
        signal: controller.signal,
        redirect: options.followRedirects ? 'follow' : 'manual',
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.text()
    } finally {
      clearTimeout(timeoutId)
    }
  } catch (err) {
    // node-fetch not available, use built-in modules
  }

  // Fallback to built-in https/http modules
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const protocol = urlObj.protocol === 'https:' ? require('https') : require('http')

    const req = protocol.get(
      url,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          ...options.headers,
        },
        timeout: options.timeout,
      },
      (res: any) => {
        // Handle redirects
        if (
          options.followRedirects &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          const redirectUrl = new URL(res.headers.location, url).href
          fetchHtmlNode(redirectUrl, options).then(resolve).catch(reject)
          return
        }

        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`HTTP error! status: ${res.statusCode}`))
          return
        }

        let data = ''
        res.setEncoding('utf8')
        res.on('data', (chunk: string) => {
          data += chunk
        })
        res.on('end', () => {
          resolve(data)
        })
      }
    )

    req.on('error', reject)
    req.on('timeout', () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
  })
}

/**
 * Create a Puppeteer-based fetcher for advanced SPA support
 * This is an example that users can use with puppeteer
 *
 * Usage:
 * ```js
 * import puppeteer from 'puppeteer'
 * import html2md from 'html-to-md'
 *
 * const browser = await puppeteer.launch()
 * const customFetcher = createPuppeteerFetcher(browser)
 *
 * const md = await html2md('https://example.com', {
 *   customFetcher,
 *   waitUntil: 'networkidle0'
 * })
 *
 * await browser.close()
 * ```
 */
export function createPuppeteerFetcher(
  browser: any,
  puppeteerOptions: {
    waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2'
    waitForSelector?: string
    scrollToBottom?: boolean
  } = {}
) {
  return async (url: string, options: FetchHtmlOptions): Promise<string> => {
    const page = await browser.newPage()

    try {
      // Set custom headers if provided
      if (options.headers) {
        await page.setExtraHTTPHeaders(options.headers)
      }

      // Navigate to the page
      await page.goto(url, {
        waitUntil: puppeteerOptions.waitUntil || 'networkidle0',
        timeout: options.timeout || 30000,
      })

      // Wait for specific selector if provided
      if (puppeteerOptions.waitForSelector) {
        await page.waitForSelector(puppeteerOptions.waitForSelector, {
          timeout: options.timeout || 30000,
        })
      }

      // Scroll to bottom to trigger lazy loading
      if (puppeteerOptions.scrollToBottom) {
        await page.evaluate(async () => {
          await new Promise<void>((resolve) => {
            let totalHeight = 0
            const distance = 100
            const timer = setInterval(() => {
              const scrollHeight = document.body.scrollHeight
              window.scrollBy(0, distance)
              totalHeight += distance

              if (totalHeight >= scrollHeight) {
                clearInterval(timer)
                resolve()
              }
            }, 100)
          })
        })
      }

      // Additional wait time if specified
      if (options.waitAfterLoad && options.waitAfterLoad > 0) {
        await new Promise((resolve) => setTimeout(resolve, options.waitAfterLoad))
      }

      // Get the final HTML
      const html = await page.content()
      return html
    } finally {
      await page.close()
    }
  }
}
