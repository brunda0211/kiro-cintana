'use client'

/**
 * NemoChatInterface component
 * Main chat interface with state management, streaming responses, and auto-scroll
 */

import React, { useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Message, ToolStatus } from './types'
import { streamChatResponse, AgentStreamEvent } from '@/lib/agent-client'
import { useStickToBottom } from '@/hooks/use-stick-to-bottom'
import { ChatMessage } from './chat-message'
import { ChatInput } from './chat-input'
import { EmptyState } from './empty-state'
import { Loader } from './loader'
import { ScrollButton } from './scroll-button'
import { ToolCard } from './tool-card'

interface NemoChatInterfaceProps {
  phoneNumber: string
  systemMessage?: string
  className?: string
}

export function NemoChatInterface({
  phoneNumber,
  systemMessage,
  className = '',
}: NemoChatInterfaceProps) {
  // State management
  const [messages, setMessages] = useState<Message[]>([])
  const [currentStreamingMessage, setCurrentStreamingMessage] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [currentTool, setCurrentTool] = useState<ToolStatus | null>(null)
  const [sessionId, setSessionId] = useState<string>('')

  // Auto-scroll logic
  const { ref: messagesRef, isAtBottom, scrollToBottom } = useStickToBottom<HTMLDivElement>()

  // Initialize sessionId on mount
  useEffect(() => {
    setSessionId(uuidv4())
  }, [])

  // Auto-scroll when new messages arrive or streaming updates
  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom()
    }
  }, [messages, currentStreamingMessage, isAtBottom, scrollToBottom])

  // Handle sending a message
  const handleSendMessage = useCallback(async (messageText: string) => {
    if (!sessionId || isStreaming) return

    // Add user message
    const userMessage: Message = {
      id: uuidv4(),
      type: 'user',
      content: messageText,
      timestamp: Date.now(),
    }
    setMessages(prev => [...prev, userMessage])

    // Start streaming
    setIsStreaming(true)
    setCurrentStreamingMessage('')
    setCurrentTool(null)

    try {
      const stream = streamChatResponse({
        message: messageText,
        sessionId,
        phoneNumber,
        systemMessage,
      })

      for await (const event of stream) {
        handleStreamEvent(event)
      }
    } catch (error) {
      console.error('Error in handleSendMessage:', error)
      // Add error message
      const errorMessage: Message = {
        id: uuidv4(),
        type: 'ai',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsStreaming(false)
      setCurrentStreamingMessage('')
      setCurrentTool(null)
    }
  }, [sessionId, phoneNumber, systemMessage, isStreaming])

  // Handle regenerating the last AI message
  const handleRegenerate = useCallback(async () => {
    if (!sessionId || isStreaming || messages.length === 0) return

    // Find the last user message
    const lastUserMessage = [...messages].reverse().find(msg => msg.type === 'user')
    if (!lastUserMessage) return

    // Remove all messages after the last user message
    const userMessageIndex = messages.findIndex(msg => msg.id === lastUserMessage.id)
    setMessages(prev => prev.slice(0, userMessageIndex + 1))

    // Regenerate response
    await handleSendMessage(lastUserMessage.content)
  }, [sessionId, messages, isStreaming, handleSendMessage])

  // Handle stream events
  const handleStreamEvent = useCallback((event: AgentStreamEvent) => {
    switch (event.type) {
      case 'response':
        // Append content to streaming message
        setCurrentStreamingMessage(prev => prev + event.content)
        break

      case 'tool_status':
        // Display tool indicator
        setCurrentTool({
          icon: event.icon,
          message: event.message,
          state: 'running',
        })
        break

      case 'tool_result':
        // Mark tool as completed
        setCurrentTool(prev => prev ? { ...prev, state: 'completed' } : null)
        break

      case 'final':
        // Complete message and clear streaming state
        const aiMessage: Message = {
          id: uuidv4(),
          type: 'ai',
          content: event.content || currentStreamingMessage,
          timestamp: Date.now(),
          toolStatus: currentTool || undefined,
        }
        setMessages(prev => [...prev, aiMessage])
        setCurrentStreamingMessage('')
        setCurrentTool(null)
        setIsStreaming(false)
        break

      case 'error':
        // Display user-friendly error message
        const errorMessage: Message = {
          id: uuidv4(),
          type: 'ai',
          content: 'I apologize, but I encountered an issue. Please try again.',
          timestamp: Date.now(),
        }
        setMessages(prev => [...prev, errorMessage])
        setCurrentStreamingMessage('')
        setCurrentTool(null)
        setIsStreaming(false)
        break
    }
  }, [currentStreamingMessage, currentTool])

  // Handle suggested question clicks
  const handleSuggestedQuestionClick = useCallback((question: string) => {
    handleSendMessage(question)
  }, [handleSendMessage])

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Nemo</h2>
      </div>

      {/* Messages Container */}
      <div
        ref={messagesRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.length === 0 && !isStreaming ? (
          <EmptyState onSuggestedQuestionClick={handleSuggestedQuestionClick} />
        ) : (
          <>
            {/* Render messages */}
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onRegenerate={message.type === 'ai' ? handleRegenerate : undefined}
              />
            ))}

            {/* Current tool indicator */}
            {currentTool && (
              <ToolCard toolStatus={currentTool} />
            )}

            {/* Streaming message */}
            {isStreaming && currentStreamingMessage && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg px-4 py-2 bg-muted text-foreground">
                  <div className="message-content">
                    <p className="whitespace-pre-wrap break-words">
                      {currentStreamingMessage}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Loading indicator */}
            {isStreaming && !currentStreamingMessage && !currentTool && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg px-4 py-2 bg-muted text-foreground">
                  <Loader />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Scroll to bottom button */}
      <ScrollButton
        isVisible={!isAtBottom}
        onClick={scrollToBottom}
      />

      {/* Chat Input */}
      <div className="p-4 border-t">
        <ChatInput
          onSendMessage={handleSendMessage}
          disabled={isStreaming}
          placeholder="Ask me about programs, admissions, or campus life..."
        />
      </div>
    </div>
  )
}