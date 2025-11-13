const { isUrl } = require('../../src/utils/fetchHtml')

describe('fetchHtml utilities', () => {
  describe('isUrl', () => {
    test('should detect valid HTTP URLs', () => {
      expect(isUrl('http://example.com')).toBe(true)
      expect(isUrl('https://example.com')).toBe(true)
      expect(isUrl('https://example.com/path')).toBe(true)
      expect(isUrl('https://example.com/path?query=1')).toBe(true)
    })

    test('should reject invalid URLs', () => {
      expect(isUrl('not a url')).toBe(false)
      expect(isUrl('ftp://example.com')).toBe(false)
      expect(isUrl('file:///path/to/file')).toBe(false)
      expect(isUrl('')).toBe(false)
      expect(isUrl(null)).toBe(false)
      expect(isUrl(undefined)).toBe(false)
    })

    test('should reject HTML strings', () => {
      expect(isUrl('<html><body>test</body></html>')).toBe(false)
      expect(isUrl('<div>content</div>')).toBe(false)
    })
  })
})
