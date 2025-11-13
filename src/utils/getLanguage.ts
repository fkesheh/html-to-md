/**
 * Enhanced language detection for code blocks
 * Supports more patterns and language aliases
 */

// Language aliases mapping
const LANGUAGE_ALIASES: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  rb: 'ruby',
  sh: 'bash',
  yml: 'yaml',
  md: 'markdown',
  'c++': 'cpp',
  'c#': 'csharp',
  cs: 'csharp',
  golang: 'go',
}

const DEFAULT_LANG = ''

/**
 * Extract language from code block HTML
 * Supports multiple patterns:
 * - class="language-xxx"
 * - class="lang-xxx"
 * - data-language="xxx"
 * - Highlight.js classes (hljs-xxx)
 */
function getLanguage(str: string): string {
  // Try language-xxx pattern (most common)
  let matchLang = str.match(/<.*?class=".*?language-([^\s"]*)?.*".*>/)
  if (matchLang && matchLang[1]) {
    return normalizeLanguage(matchLang[1])
  }

  // Try lang-xxx pattern
  matchLang = str.match(/<.*?class=".*?lang-([^\s"]*)?.*".*>/)
  if (matchLang && matchLang[1]) {
    return normalizeLanguage(matchLang[1])
  }

  // Try data-language attribute
  matchLang = str.match(/<.*?data-language="([^"]*)".*>/)
  if (matchLang && matchLang[1]) {
    return normalizeLanguage(matchLang[1])
  }

  // Try data-lang attribute
  matchLang = str.match(/<.*?data-lang="([^"]*)".*>/)
  if (matchLang && matchLang[1]) {
    return normalizeLanguage(matchLang[1])
  }

  // Try to detect from Highlight.js classes
  const hljsMatch = str.match(
    /<span.*?hljs-(comment|keyword|number|string|literal|built_in|function|title|bullet|meta|tag|attr|attribute|regexp|symbol|class|operator|variable|constant|property|params|doctag|type|name|selector|quote|section|addition|deletion|link|formula).*?<\/span>/
  )

  // If we found highlight.js spans, try to detect language from context
  if (hljsMatch) {
    // Look for specific language indicators
    if (str.includes('function') || str.includes('const') || str.includes('let') || str.includes('var')) {
      return 'javascript'
    }
    if (str.includes('def ') || str.includes('import ') || str.includes('print(')) {
      return 'python'
    }
    if (str.includes('public class') || str.includes('private ') || str.includes('System.out')) {
      return 'java'
    }
    if (str.includes('#include') || str.includes('std::')) {
      return 'cpp'
    }
    if (str.includes('<?php') || str.includes('echo ')) {
      return 'php'
    }
    if (str.includes('fn ') || str.includes('let mut')) {
      return 'rust'
    }
    if (str.includes('func ') || str.includes('package main')) {
      return 'go'
    }
    if (str.includes('interface ') && str.includes('implements')) {
      return 'typescript'
    }

    // Generic code detected but can't determine language
    return DEFAULT_LANG
  }

  return DEFAULT_LANG
}

/**
 * Normalize language name using aliases
 */
function normalizeLanguage(lang: string): string {
  const normalized = lang.toLowerCase().trim()
  return LANGUAGE_ALIASES[normalized] || normalized
}

export default getLanguage
export { normalizeLanguage, LANGUAGE_ALIASES }
