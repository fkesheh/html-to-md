/**
 * Utilities for improved markdown formatting
 */

/**
 * Clean up excessive whitespace while preserving intentional spacing
 */
export function cleanWhitespace(content: string): string {
  // Remove excessive blank lines (more than 2 consecutive newlines)
  content = content.replace(/\n{4,}/g, '\n\n\n')

  // Clean up spaces before newlines
  content = content.replace(/ +\n/g, '\n')

  // Clean up tabs
  content = content.replace(/\t/g, '  ')

  return content
}

/**
 * Normalize line endings
 */
export function normalizeLineEndings(content: string): string {
  return content.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
}

/**
 * Trim content but preserve meaningful structure
 */
export function smartTrim(content: string): string {
  // Trim leading/trailing whitespace
  content = content.trim()

  // Ensure content ends with a single newline
  if (content && !content.endsWith('\n')) {
    content += '\n'
  }

  return content
}

/**
 * Escape markdown special characters in text
 */
export function escapeMarkdown(text: string, inCodeBlock = false): string {
  if (inCodeBlock) return text

  // Escape markdown special characters
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`')
    .replace(/>/g, '\\>')
    .replace(/#/g, '\\#')
    .replace(/\+/g, '\\+')
    .replace(/-/g, '\\-')
    .replace(/\./g, '\\.')
    .replace(/!/g, '\\!')
    .replace(/\|/g, '\\|')
}

/**
 * Improve table cell content formatting
 */
export function formatTableCell(content: string): string {
  // Remove excessive whitespace
  content = content.trim()

  // Replace newlines with spaces in table cells
  content = content.replace(/\n+/g, ' ')

  // Collapse multiple spaces
  content = content.replace(/\s+/g, ' ')

  // Ensure minimum spacing
  if (content && !content.startsWith(' ')) {
    content = ' ' + content
  }
  if (content && !content.endsWith(' ')) {
    content = content + ' '
  }

  return content
}

/**
 * Format list item content with proper indentation
 */
export function formatListItem(
  content: string,
  level: number,
  ordered: boolean,
  index?: number
): string {
  const indent = '  '.repeat(level)
  const marker = ordered ? `${index || 1}.` : '-'

  // Split content into lines
  const lines = content.split('\n')

  // Format first line with marker
  const firstLine = `${indent}${marker} ${lines[0].trim()}`

  // Format continuation lines with proper indentation
  const continuationIndent = indent + '  ' + ' '.repeat(marker.length)
  const remainingLines = lines
    .slice(1)
    .map((line) => {
      if (line.trim()) {
        return continuationIndent + line.trim()
      }
      return ''
    })
    .join('\n')

  return remainingLines ? firstLine + '\n' + remainingLines : firstLine
}

/**
 * Format code block with language
 */
export function formatCodeBlock(code: string, language: string = ''): string {
  // Trim trailing whitespace from each line
  const lines = code.split('\n').map((line) => line.trimRight())

  // Remove leading/trailing empty lines
  while (lines.length > 0 && lines[0].trim() === '') {
    lines.shift()
  }
  while (lines.length > 0 && lines[lines.length - 1].trim() === '') {
    lines.pop()
  }

  const content = lines.join('\n')

  return '```' + language + '\n' + content + '\n```'
}

/**
 * Format blockquote with proper nesting
 */
export function formatBlockquote(content: string, level: number = 1): string {
  const prefix = '> '.repeat(level)

  return content
    .split('\n')
    .map((line) => {
      if (line.trim() === '') {
        return prefix.trim()
      }
      return prefix + line
    })
    .join('\n')
}

/**
 * Improve heading formatting
 */
export function formatHeading(content: string, level: number): string {
  const hashes = '#'.repeat(Math.min(level, 6))
  const text = content.trim()

  return `${hashes} ${text}`
}

/**
 * Format link with improved handling
 */
export function formatLink(text: string, url: string, title?: string): string {
  text = text.trim()
  url = url.trim()

  if (title) {
    return `[${text}](${url} "${title}")`
  }

  return `[${text}](${url})`
}

/**
 * Format image with improved handling
 */
export function formatImage(alt: string, url: string, title?: string): string {
  alt = alt.trim()
  url = url.trim()

  if (title) {
    return `![${alt}](${url} "${title}")`
  }

  return `![${alt}](${url})`
}

/**
 * Ensure proper spacing around block elements
 */
export function ensureBlockSpacing(content: string): string {
  // Ensure blank lines before/after headings
  content = content.replace(/([^\n])\n(#{1,6} )/g, '$1\n\n$2')
  content = content.replace(/(#{1,6} [^\n]+)\n([^\n#])/g, '$1\n\n$2')

  // Ensure blank lines before/after code blocks
  content = content.replace(/([^\n])\n```/g, '$1\n\n```')
  content = content.replace(/```\n([^`\n])/g, '```\n\n$1')

  // Ensure blank lines before/after tables
  content = content.replace(/([^\n])\n\|/g, '$1\n\n|')
  content = content.replace(/\|\n([^\n|])/g, '|\n\n$1')

  // Ensure blank lines before/after lists
  content = content.replace(/([^\n])\n([*\-+]|\d+\.) /g, '$1\n\n$2 ')

  return content
}

/**
 * Apply final formatting polish
 */
export function polishMarkdown(content: string): string {
  // Normalize line endings
  content = normalizeLineEndings(content)

  // Clean whitespace
  content = cleanWhitespace(content)

  // Ensure block spacing
  content = ensureBlockSpacing(content)

  // Smart trim
  content = smartTrim(content)

  return content
}
