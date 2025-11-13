const {
  cleanWhitespace,
  normalizeLineEndings,
  smartTrim,
  formatTableCell,
  formatCodeBlock,
  formatHeading,
  formatLink,
  formatImage,
  polishMarkdown,
} = require('../../src/utils/formatMarkdown')

describe('formatMarkdown utilities', () => {
  describe('cleanWhitespace', () => {
    test('should remove excessive blank lines', () => {
      const input = 'line1\n\n\n\n\nline2'
      const expected = 'line1\n\n\nline2'
      expect(cleanWhitespace(input)).toBe(expected)
    })

    test('should remove trailing spaces', () => {
      const input = 'line1   \nline2  \n'
      const expected = 'line1\nline2\n'
      expect(cleanWhitespace(input)).toBe(expected)
    })

    test('should convert tabs to spaces', () => {
      const input = 'line1\tline2'
      const expected = 'line1  line2'
      expect(cleanWhitespace(input)).toBe(expected)
    })
  })

  describe('normalizeLineEndings', () => {
    test('should convert CRLF to LF', () => {
      const input = 'line1\r\nline2\r\n'
      const expected = 'line1\nline2\n'
      expect(normalizeLineEndings(input)).toBe(expected)
    })

    test('should convert CR to LF', () => {
      const input = 'line1\rline2\r'
      const expected = 'line1\nline2\n'
      expect(normalizeLineEndings(input)).toBe(expected)
    })
  })

  describe('smartTrim', () => {
    test('should trim leading and trailing whitespace', () => {
      const input = '  \n  content  \n  '
      const expected = 'content\n'
      expect(smartTrim(input)).toBe(expected)
    })

    test('should ensure single trailing newline', () => {
      const input = 'content'
      const expected = 'content\n'
      expect(smartTrim(input)).toBe(expected)
    })

    test('should handle empty string', () => {
      expect(smartTrim('')).toBe('')
    })
  })

  describe('formatTableCell', () => {
    test('should trim and add spacing', () => {
      const input = '  content  '
      const result = formatTableCell(input)
      expect(result.trim()).toBe('content')
      expect(result.startsWith(' ')).toBe(true)
      expect(result.endsWith(' ')).toBe(true)
    })

    test('should replace newlines with spaces', () => {
      const input = 'line1\nline2\nline3'
      const result = formatTableCell(input)
      expect(result).not.toContain('\n')
      expect(result).toContain('line1')
      expect(result).toContain('line2')
      expect(result).toContain('line3')
    })

    test('should collapse multiple spaces', () => {
      const input = 'word1    word2     word3'
      const result = formatTableCell(input)
      expect(result).toContain('word1 word2 word3')
    })
  })

  describe('formatCodeBlock', () => {
    test('should format code block with language', () => {
      const code = 'console.log("hello")'
      const result = formatCodeBlock(code, 'javascript')
      expect(result).toBe('```javascript\nconsole.log("hello")\n```')
    })

    test('should format code block without language', () => {
      const code = 'some code'
      const result = formatCodeBlock(code)
      expect(result).toBe('```\nsome code\n```')
    })

    test('should remove leading and trailing blank lines', () => {
      const code = '\n\nconsole.log("hello")\n\n'
      const result = formatCodeBlock(code, 'javascript')
      expect(result).toBe('```javascript\nconsole.log("hello")\n```')
    })
  })

  describe('formatHeading', () => {
    test('should format heading with correct level', () => {
      expect(formatHeading('Title', 1)).toBe('# Title')
      expect(formatHeading('Title', 2)).toBe('## Title')
      expect(formatHeading('Title', 3)).toBe('### Title')
    })

    test('should cap at level 6', () => {
      expect(formatHeading('Title', 7)).toBe('###### Title')
      expect(formatHeading('Title', 10)).toBe('###### Title')
    })

    test('should trim content', () => {
      expect(formatHeading('  Title  ', 1)).toBe('# Title')
    })
  })

  describe('formatLink', () => {
    test('should format basic link', () => {
      const result = formatLink('text', 'https://example.com')
      expect(result).toBe('[text](https://example.com)')
    })

    test('should format link with title', () => {
      const result = formatLink('text', 'https://example.com', 'Example')
      expect(result).toBe('[text](https://example.com "Example")')
    })

    test('should trim text and url', () => {
      const result = formatLink('  text  ', '  https://example.com  ')
      expect(result).toBe('[text](https://example.com)')
    })
  })

  describe('formatImage', () => {
    test('should format basic image', () => {
      const result = formatImage('alt text', 'https://example.com/image.png')
      expect(result).toBe('![alt text](https://example.com/image.png)')
    })

    test('should format image with title', () => {
      const result = formatImage(
        'alt text',
        'https://example.com/image.png',
        'Image Title'
      )
      expect(result).toBe('![alt text](https://example.com/image.png "Image Title")')
    })
  })

  describe('polishMarkdown', () => {
    test('should apply all formatting improvements', () => {
      const input = '  \r\nline1\r\n\r\n\r\n\r\nline2  \r\n  '
      const result = polishMarkdown(input)
      expect(result).toContain('line1')
      expect(result).toContain('line2')
      expect(result.endsWith('\n')).toBe(true)
    })

    test('should ensure block spacing', () => {
      const input = '# Heading\ntext\n```\ncode\n```\nmore text'
      const result = polishMarkdown(input)
      // Should have proper spacing around code blocks
      expect(result).toContain('```\n\nmore text')
    })
  })
})
