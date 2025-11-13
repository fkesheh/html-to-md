/**
 * Basic usage examples for html-to-md with enhanced formatting
 */

const html2md = require('../dist/index').default

// Example 1: Basic HTML to Markdown conversion
const basicHtml = `
<h1>Welcome to html-to-md</h1>
<p>This is a <strong>powerful</strong> library for converting HTML to Markdown.</p>

<h2>Features</h2>
<ul>
  <li>Zero dependencies</li>
  <li>Lightweight (10KB gzipped)</li>
  <li>97% test coverage</li>
  <li>Enhanced SPA support</li>
</ul>

<h2>Code Example</h2>
<pre><code class="language-javascript">
const html2md = require('html-to-md')
const markdown = html2md('<h1>Hello</h1>')
console.log(markdown)
</code></pre>

<h2>Table Example</h2>
<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th align="center">Status</th>
      <th align="right">Version</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Basic Conversion</td>
      <td align="center">✓</td>
      <td align="right">0.8.0</td>
    </tr>
    <tr>
      <td>SPA Support</td>
      <td align="center">✓</td>
      <td align="right">0.9.0</td>
    </tr>
  </tbody>
</table>

<blockquote>
  <p>This library is designed to be simple and efficient.</p>
  <blockquote>
    <p>Nested blockquotes are also supported!</p>
  </blockquote>
</blockquote>
`

console.log('=== Basic Conversion ===')
const markdown = html2md(basicHtml)
console.log(markdown)
console.log('\n')

// Example 2: Ordered lists
const orderedListHtml = `
<h3>Installation Steps</h3>
<ol>
  <li>Install the package
    <ol>
      <li>Using npm: <code>npm install html-to-md</code></li>
      <li>Using yarn: <code>yarn add html-to-md</code></li>
    </ol>
  </li>
  <li>Import in your code</li>
  <li>Start converting!</li>
</ol>
`

console.log('=== Ordered List Example ===')
console.log(html2md(orderedListHtml))
console.log('\n')

// Example 3: Complex nested structure
const complexHtml = `
<div>
  <h1>Documentation</h1>

  <h2>Getting Started</h2>
  <p>Follow these steps to get started:</p>

  <ol>
    <li>
      <strong>Installation</strong>
      <p>Install the package using your preferred package manager.</p>
      <pre><code class="language-bash">npm install html-to-md</code></pre>
    </li>
    <li>
      <strong>Basic Usage</strong>
      <p>Import and use the library in your code:</p>
      <pre><code class="language-javascript">
const html2md = require('html-to-md')
const result = html2md('<h1>Title</h1>')
      </code></pre>
    </li>
  </ol>

  <h2>Advanced Features</h2>
  <ul>
    <li>Custom tag handling
      <ul>
        <li>Skip tags</li>
        <li>Empty tags</li>
        <li>Ignore tags</li>
      </ul>
    </li>
    <li>Tag listeners for custom processing</li>
    <li>URL fetching with SPA support</li>
  </ul>
</div>
`

console.log('=== Complex Structure Example ===')
console.log(html2md(complexHtml))
