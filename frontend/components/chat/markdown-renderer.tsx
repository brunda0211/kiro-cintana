/**
 * Markdown renderer component for AI messages
 * Uses react-markdown with GFM support and syntax highlighting
 */

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // Style code blocks
          code: ({ className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '')
            const inline = !match
            return inline ? (
              <code
                className="bg-gray-800 text-pink-400 px-1.5 py-0.5 rounded text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            ) : (
              <code
                className={`block bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto font-mono text-sm ${className || ''}`}
                {...props}
              >
                {children}
              </code>
            )
          },
          // Style pre blocks (wraps code blocks)
          pre: ({ children }) => (
            <pre className="my-4 overflow-hidden rounded-lg">
              {children}
            </pre>
          ),
          // Style unordered lists
          ul: ({ children }) => (
            <ul className="list-disc list-inside my-3 space-y-1 pl-4">
              {children}
            </ul>
          ),
          // Style ordered lists
          ol: ({ children }) => (
            <ol className="list-decimal list-inside my-3 space-y-1 pl-4">
              {children}
            </ol>
          ),
          // Style list items
          li: ({ children }) => (
            <li className="text-gray-200 leading-relaxed">
              {children}
            </li>
          ),
          // Style paragraphs
          p: ({ children }) => (
            <p className="my-2 leading-relaxed text-gray-200">
              {children}
            </p>
          ),
          // Style headings
          h1: ({ children }) => (
            <h1 className="text-2xl font-bold my-4 text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-bold my-3 text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold my-2 text-white">
              {children}
            </h3>
          ),
          // Style links
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 underline"
            >
              {children}
            </a>
          ),
          // Style blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-gray-600 pl-4 my-3 italic text-gray-300">
              {children}
            </blockquote>
          ),
          // Style tables
          table: ({ children }) => (
            <div className="overflow-x-auto my-4">
              <table className="min-w-full border-collapse border border-gray-700">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gray-800">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-gray-700">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="border-b border-gray-700">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-4 py-2 text-left font-semibold text-white">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2 text-gray-200">
              {children}
            </td>
          ),
          // Style horizontal rules
          hr: () => (
            <hr className="my-4 border-gray-700" />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
