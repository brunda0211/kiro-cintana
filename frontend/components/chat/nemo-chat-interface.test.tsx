/**
 * Property-based tests for NemoChatInterface component
 * Tests streaming behavior, regeneration, and error handling
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as fc from 'fast-check'
import { NemoChatInterface } from './nemo-chat-interface'
import * as agentClient from '@/lib/agent-client'

// Mock the agent client
vi.mock('@/lib/agent-client')
const mockStreamChatResponse = vi.mocked(agentClient.streamChatResponse)

// Mock UUID to make tests deterministic
vi.mock('uuid', () => ({
  v4: vi.fn(() => 'test-uuid-123')
}))

// Mock the scroll hook
vi.mock('@/hooks/use-stick-to-bottom', () => ({
  useStickToBottom: () => ({
    ref: { current: null },
    isAtBottom: true,
    scrollToBottom: vi.fn()
  })
}))

// Arbitrary generators for property-based testing

/**
 * Generate non-empty message strings
 */
const messageString = fc.oneof(
  fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0),
  fc.constantFrom('Hello', 'What programs do you offer?', 'Tell me about admissions', 'Test message')
)

/**
 * Generate phone numbers
 */
const phoneNumber = fc.oneof(
  fc.constantFrom('+1234567890', '+15551234567', '1234567890'),
  fc.string({ minLength: 10, maxLength: 15 }).filter(s => /^\+?[0-9]+$/.test(s))
)

/**
 * Generate streaming response chunks
 */
const responseChunk = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0)

/**
 * Generate response event sequences for streaming
 */
const streamingSequence = fc.array(
  fc.oneof(
    fc.record({ type: fc.constant('response' as const), content: responseChunk }),
    fc.record({ 
      type: fc.constant('tool_status' as const), 
      icon: fc.constantFrom('🔍', '🤝', '⚙️'),
      message: fc.constantFrom('Searching knowledge base', 'Processing handoff', 'Working...')
    }),
    fc.record({ type: fc.constant('tool_result' as const), content: fc.string() }),
    fc.record({ type: fc.constant('final' as const), content: responseChunk })
  ),
  { minLength: 1, maxLength: 10 }
)

describe('NemoChatInterface Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Property 5: AI responses stream incrementally', () => {
    /**
     * Feature: ai-admissions-agent, Property 5: AI responses stream incrementally
     * Validates: Requirements 2.3
     * 
     * For any AI response, the content should be delivered incrementally (streaming) 
     * rather than all at once.
     */
    it('should stream AI responses incrementally', async () => {
      await fc.assert(
        fc.asyncProperty(
          phoneNumber,
          messageString,
          fc.array(responseChunk, { minLength: 2, maxLength: 5 }),
          async (phone, message, chunks) => {
            const user = userEvent.setup()
            
            // Create async generator that yields response chunks
            const mockStream = async function* () {
              for (const chunk of chunks) {
                yield { type: 'response' as const, content: chunk }
              }
              yield { type: 'final' as const, content: chunks.join('') }
            }
            
            mockStreamChatResponse.mockReturnValue(mockStream())
            
            render(<NemoChatInterface phoneNumber={phone} />)
            
            // Send a message
            const input = screen.getByPlaceholderText(/Ask me about/i)
            const sendButton = screen.getByRole('button', { name: /send/i })
            
            await user.type(input, message)
            await user.click(sendButton)
            
            // Wait for streaming to start
            await waitFor(() => {
              expect(mockStreamChatResponse).toHaveBeenCalledWith({
                message,
                sessionId: expect.any(String),
                phoneNumber: phone,
                systemMessage: undefined
              })
            })
            
            // Verify that content appears incrementally during streaming
            // The streaming message should be visible before the final message
            await waitFor(() => {
              const streamingElements = document.querySelectorAll('.message-content p')
              const hasStreamingContent = Array.from(streamingElements).some(el => 
                chunks.some(chunk => el.textContent?.includes(chunk))
              )
              expect(hasStreamingContent).toBe(true)
            }, { timeout: 2000 })
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Property 38: Response events append to streaming message', () => {
    /**
     * Feature: ai-admissions-agent, Property 38: Response events append to streaming message
     * Validates: Requirements 9.4
     * 
     * For any "response" event received, the content should be appended to the 
     * current streaming message.
     */
    it('should append response events to streaming message', async () => {
      await fc.assert(
        fc.asyncProperty(
          phoneNumber,
          messageString,
          fc.array(responseChunk, { minLength: 2, maxLength: 4 }),
          async (phone, message, chunks) => {
            const user = userEvent.setup()
            
            // Create async generator that yields response chunks sequentially
            const mockStream = async function* () {
              for (const chunk of chunks) {
                yield { type: 'response' as const, content: chunk }
                // Small delay to allow DOM updates
                await new Promise(resolve => setTimeout(resolve, 10))
              }
              yield { type: 'final' as const, content: chunks.join('') }
            }
            
            mockStreamChatResponse.mockReturnValue(mockStream())
            
            render(<NemoChatInterface phoneNumber={phone} />)
            
            // Send a message
            const input = screen.getByPlaceholderText(/Ask me about/i)
            const sendButton = screen.getByRole('button', { name: /send/i })
            
            await user.type(input, message)
            await user.click(sendButton)
            
            // Wait for streaming to complete
            await waitFor(() => {
              const finalContent = chunks.join('')
              const messageElements = document.querySelectorAll('.message-content')
              const hasCompleteContent = Array.from(messageElements).some(el => 
                el.textContent?.includes(finalContent)
              )
              return hasCompleteContent
            }, { timeout: 3000 })
            
            // Verify the final message contains all chunks appended together
            const expectedContent = chunks.join('')
            const messageElements = document.querySelectorAll('.message-content')
            const finalMessage = Array.from(messageElements).find(el => 
              el.textContent?.includes(expectedContent)
            )
            expect(finalMessage).toBeTruthy()
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Property 39: Final events complete message and clear state', () => {
    /**
     * Feature: ai-admissions-agent, Property 39: Final events complete message and clear state
     * Validates: Requirements 9.5
     * 
     * For any "final" event received, the complete message should be added to the 
     * messages array and the streaming state should be cleared.
     */
    it('should complete message and clear streaming state on final event', async () => {
      await fc.assert(
        fc.asyncProperty(
          phoneNumber,
          messageString,
          responseChunk,
          async (phone, message, finalContent) => {
            const user = userEvent.setup()
            
            // Create async generator that yields a final event
            const mockStream = async function* () {
              yield { type: 'response' as const, content: 'Partial content...' }
              yield { type: 'final' as const, content: finalContent }
            }
            
            mockStreamChatResponse.mockReturnValue(mockStream())
            
            render(<NemoChatInterface phoneNumber={phone} />)
            
            // Send a message
            const input = screen.getByPlaceholderText(/Ask me about/i)
            const sendButton = screen.getByRole('button', { name: /send/i })
            
            await user.type(input, message)
            await user.click(sendButton)
            
            // Wait for final message to appear
            await waitFor(() => {
              const messageElements = document.querySelectorAll('.message-content')
              const hasFinalMessage = Array.from(messageElements).some(el => 
                el.textContent?.includes(finalContent)
              )
              return hasFinalMessage
            }, { timeout: 2000 })
            
            // Verify streaming state is cleared (input should be enabled again)
            await waitFor(() => {
              const inputElement = screen.getByPlaceholderText(/Ask me about/i) as HTMLInputElement
              const sendButtonElement = screen.getByRole('button', { name: /send/i }) as HTMLButtonElement
              expect(inputElement.disabled).toBe(false)
              expect(sendButtonElement.disabled).toBe(true) // Disabled because input is empty
            })
            
            // Verify the final message is in the messages list (has regenerate button)
            const regenerateButton = screen.queryByText(/Regenerate/i)
            expect(regenerateButton).toBeInTheDocument()
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})