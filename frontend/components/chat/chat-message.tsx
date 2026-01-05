/**
 * ChatMessage component
 * Displays individual chat messages with user/AI styling, timestamps, markdown rendering, and regenerate button
 */

import React from 'react'
import { Message } from './types'
import { formatTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { MarkdownRenderer } from './markdown-renderer'

interface ChatMessageProps {
  message: Message
  onRegenerate?: () => void
}

export function ChatMessage({ message, onRegenerate }: ChatMessageProps) {
  const isUser = message.type === 'user'
  const isAI = message.type === 'ai'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground'
        }`}
      >
        {/* Tool status indicator */}
        {message.toolStatus && (
          <div className="text-xs mb-2 opacity-70 flex items-center gap-1">
            <span>{message.toolStatus.icon}</span>
            <span>{message.toolStatus.message}</span>
            {message.toolStatus.state === 'running' && (
              <span className="inline-block w-2 h-2 bg-current rounded-full animate-pulse ml-1" />
            )}
          </div>
        )}

        {/* Message content */}
        <div className="message-content">
          {isAI ? (
            <MarkdownRenderer content={message.content} />
          ) : (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          )}
        </div>

        {/* Timestamp */}
        <div className="text-xs opacity-70 mt-2">
          {formatTime(message.timestamp)}
        </div>

        {/* Regenerate button for AI messages */}
        {isAI && onRegenerate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRegenerate}
            className="mt-2 h-8 px-2 text-xs hover:bg-background/10"
          >
            🔄 Regenerate
          </Button>
        )}
      </div>
    </div>
  )
}
