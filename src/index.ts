import { getTagConstructor, unescapeStr, clearComment } from './utils'
import config from './config'
import { Html2MdOptions } from './type'
import { DOUBLE } from './utils/CONSTANT'
import { isUrl, fetchHtml } from './utils/fetchHtml'
import { polishMarkdown } from './utils/formatMarkdown'

/**
 * Convert HTML string to Markdown
 * @param str - HTML string to convert
 * @param options - Conversion options
 * @param force - Force override config
 * @returns Markdown string
 */
function html2md(str: string, options?: Html2MdOptions, force?: boolean): string
/**
 * Convert HTML from URL to Markdown (async)
 * @param urlOrHtml - URL to fetch HTML from, or HTML string
 * @param options - Conversion options including fetchOptions for URLs
 * @param force - Force override config
 * @returns Promise<Markdown string>
 */
function html2md(
  urlOrHtml: string,
  options?: Html2MdOptions,
  force?: boolean
): Promise<string>

function html2md(
  urlOrHtml: string,
  options?: Html2MdOptions,
  force = false
): string | Promise<string> {
  // Check if input is a URL
  if (isUrl(urlOrHtml)) {
    return html2mdAsync(urlOrHtml, options, force)
  }

  // Original synchronous implementation for HTML strings
  return html2mdSync(urlOrHtml, options, force)
}

/**
 * Synchronous HTML to Markdown conversion
 */
function html2mdSync(str: string, options?: Html2MdOptions, force = false): string {
  config.reset()
  config.set(options, force)
  str = clearComment(str)
  str = str.trim()
  str = str.replace(/(\r\n)/g, '').replace(/&nbsp;/g, ' ')
  str = `<${DOUBLE}skip${DOUBLE}>${str}</${DOUBLE}skip${DOUBLE}>`
  let res = ''
  const prevTagName = null
  const nextTagName = `${DOUBLE}skip${DOUBLE}`
  const nextTagStr = str
  const SubTagClass = getTagConstructor(nextTagName)
  const parseOptions = {
    parentTag: null,
    prevTagName,
    prevTagStr: res,
  }
  const subTag = new SubTagClass(nextTagStr, nextTagName, parseOptions)
  const subContent = subTag.exec()
  res += subContent
  return beforeReturn(unescapeStr(res))
}

/**
 * Asynchronous HTML to Markdown conversion with URL support
 */
async function html2mdAsync(
  url: string,
  options?: Html2MdOptions,
  force = false
): Promise<string> {
  // Fetch HTML from URL
  const html = await fetchHtml(url, options?.fetchOptions)

  // Convert to markdown using synchronous function
  return html2mdSync(html, options, force)
}

function beforeReturn(str: string) {
  // console.log('beforeReturn', str)
  str = str.replace(/^\s+/, '')
  str = str.replace(/\s+$/, '')
  str = str.replace(/☈/g, ' ')

  // Apply improved markdown formatting
  str = polishMarkdown(str)

  return str
}

// Export both sync and async versions
export default html2md
export { html2md, html2mdSync, html2mdAsync }
