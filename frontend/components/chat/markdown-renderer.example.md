# MarkdownRenderer Component Usage

The `MarkdownRenderer` component is a styled markdown renderer for AI messages with support for:

- GitHub Flavored Markdown (GFM)
- Syntax highlighting for code blocks
- Styled lists, tables, blockquotes, and more

## Example Usage

```tsx
import { MarkdownRenderer } from '@/components/chat/markdown-renderer'

function ChatMessage({ content }: { content: string }) {
  return (
    <div className="message-bubble">
      <MarkdownRenderer content={content} />
    </div>
  )
}
```

## Features

### Code Blocks
Supports inline code and multi-line code blocks with syntax highlighting:

```typescript
const greeting = "Hello, World!"
console.log(greeting)
```

### Lists
- Unordered lists with proper spacing
- Nested list support
- Styled list markers

1. Ordered lists
2. With proper numbering
3. And consistent styling

### Tables
| Feature | Supported |
|---------|-----------|
| GFM     | ✓         |
| Syntax  | ✓         |
| Tables  | ✓         |

### Links and Formatting
- **Bold text**
- *Italic text*
- [External links](https://example.com) open in new tabs
- `Inline code` with distinct styling

### Blockquotes
> Blockquotes are styled with a left border and italic text

## Styling
The component uses Tailwind CSS classes and includes:
- Dark theme optimized colors
- Proper spacing and typography
- Responsive design
- Syntax highlighting via highlight.js (github-dark theme)
