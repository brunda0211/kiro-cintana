/**
 * Property-based tests for ChatMessage component
 * Tests message display styling and regenerate button functionality
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import * as fc from 'fast-check'
import { ChatMessage } from './chat-message'
import { Message } from './types'

// Arbitrary generators for property-based testing

/**
 * Generate non-whitespace strings for message content
 */
const nonWhitespaceString = fc.oneof(
  fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0),
  fc.constantFrom('Hello', 'Test message', 'How are you?', 'This is a test', '123', 'a')
)

/**
 * Generate arbitrary user messages
 */
const userMessageArbitrary = fc.record({
  id: fc.uuid(),
  type: fc.constant('user' as const),
  content: nonWhitespaceString,
  timestamp: fc.integer({ min: 1000000000000, max: 9999999999999 }), // Valid Unix timestamps
})

/**
 * Generate arbitrary AI messages
 */
const aiMessageArbitrary = fc.record({
  id: fc.uuid(),
  type: fc.constant('ai' as const),
  content: nonWhitespaceString,
  timestamp: fc.integer({ min: 1000000000000, max: 9999999999999 }),
})

describe('ChatMessage Property Tests', () => {
  describe('Property 4: User messages display with correct styling', () => {
    /**
     * Feature: ai-admissions-agent, Property 4: User messages display with correct styling
     * Validates: Requirements 2.2
     * 
     * For any user message sent in the chat, the message should be displayed 
     * in a user-styled bubble with a timestamp.
     */
    it('should display user messages with user-styled bubble and timestamp', () => {
      fc.assert(
        fc.property(userMessageArbitrary, (message: Message) => {
          const { container } = render(<ChatMessage message={message} />)
          
          // Check that message content is rendered (look for the actual content element)
          const messageContentElement = container.querySelector('.message-content p')
          expect(messageContentElement).toBeInTheDocument()
          expect(messageContentElement?.textContent).toBe(message.content)
          
          // Check for user-specific styling (right-aligned)
          const outerDiv = container.querySelector('.flex')
          expect(outerDiv).toHaveClass('justify-end')
          
          // Check for primary background (user styling)
          const bubbleDiv = container.querySelector('.bg-primary')
          expect(bubbleDiv).toBeInTheDocument()
          expect(bubbleDiv).toHaveClass('text-primary-foreground')
          
          // Check that timestamp is displayed
          const timestampElements = container.querySelectorAll('.text-xs.opacity-70')
          expect(timestampElements.length).toBeGreaterThan(0)
          
          // Verify no regenerate button for user messages
          const regenerateButton = screen.queryByText(/Regenerate/i)
          expect(regenerateButton).not.toBeInTheDocument()
        }),
        { numRuns: 100 } // Run 100 iterations as specified in design doc
      )
    })
  })

  describe('Property 6: Completed AI messages include regenerate button', () => {
    /**
     * Feature: ai-admissions-agent, Property 6: Completed AI messages include regenerate button
     * Validates: Requirements 2.4
     * 
     * For any completed AI message, the message should be displayed in an AI-styled 
     * bubble with a regenerate button.
     */
    it('should display AI messages with AI-styled bubble, timestamp, and regenerate button', () => {
      fc.assert(
        fc.property(aiMessageArbitrary, (message: Message) => {
          const mockRegenerate = vi.fn()
          const { container } = render(
            <ChatMessage message={message} onRegenerate={mockRegenerate} />
          )
          
          // Check that message content area exists (content may be transformed by markdown)
          const messageContent = container.querySelector('.message-content')
          expect(messageContent).toBeInTheDocument()
          
          // Check for AI-specific styling (left-aligned)
          const outerDiv = container.querySelector('.flex')
          expect(outerDiv).toHaveClass('justify-start')
          
          // Check for muted background (AI styling)
          const bubbleDiv = container.querySelector('.bg-muted')
          expect(bubbleDiv).toBeInTheDocument()
          expect(bubbleDiv).toHaveClass('text-foreground')
          
          // Check that timestamp is displayed
          const timestampElements = container.querySelectorAll('.text-xs.opacity-70')
          expect(timestampElements.length).toBeGreaterThan(0)
          
          // Check that regenerate button is present
          const regenerateButtons = container.querySelectorAll('button')
          const regenerateButton = Array.from(regenerateButtons).find(btn => 
            btn.textContent?.includes('Regenerate')
          )
          expect(regenerateButton).toBeInTheDocument()
          
          // Verify button is clickable
          if (regenerateButton) {
            regenerateButton.click()
            expect(mockRegenerate).toHaveBeenCalledTimes(1)
          }
        }),
        { numRuns: 100 } // Run 100 iterations as specified in design doc
      )
    })

    it('should not display regenerate button when onRegenerate is not provided', () => {
      fc.assert(
        fc.property(aiMessageArbitrary, (message: Message) => {
          render(<ChatMessage message={message} />)
          
          // Verify no regenerate button when callback not provided
          const regenerateButton = screen.queryByText(/Regenerate/i)
          expect(regenerateButton).not.toBeInTheDocument()
        }),
        { numRuns: 100 }
      )
    })
  })
})
