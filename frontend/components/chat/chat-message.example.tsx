/**
 * Example usage of ChatMessage component
 * This file demonstrates how to use the ChatMessage component in your application
 */

import { ChatMessage } from './chat-message'
import { Message } from './types'

// Example: User message
const userMessage: Message = {
  id: '1',
  type: 'user',
  content: 'What programs do you offer?',
  timestamp: Date.now(),
}

// Example: AI message with markdown
const aiMessage: Message = {
  id: '2',
  type: 'ai',
  content: `We offer several programs:

- **Computer Science** - Bachelor's and Master's degrees
- **Engineering** - Multiple specializations
- **Business Administration** - MBA and undergraduate

Would you like to know more about any specific program?`,
  timestamp: Date.now(),
}

// Example: AI message with tool status
const aiMessageWithTool: Message = {
  id: '3',
  type: 'ai',
  content: 'Based on our knowledge base, the Computer Science program requires...',
  timestamp: Date.now(),
  toolStatus: {
    icon: '🔍',
    message: 'Searching knowledge base',
    state: 'completed',
  },
}

// Example usage in a component
export function ChatMessageExamples() {
  const handleRegenerate = () => {
    console.log('Regenerating message...')
  }

  return (
    <div className="space-y-4 p-4">
      {/* User message */}
      <ChatMessage message={userMessage} />

      {/* AI message with regenerate button */}
      <ChatMessage message={aiMessage} onRegenerate={handleRegenerate} />

      {/* AI message with tool status */}
      <ChatMessage message={aiMessageWithTool} onRegenerate={handleRegenerate} />
    </div>
  )
}
