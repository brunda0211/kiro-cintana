/**
 * Property-based tests for tool indicators
 * Tests knowledge base search, handoff execution, and tool status event display
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import * as fc from 'fast-check'
import { ToolCard } from './tool-card'
import { ChatMessage } from './chat-message'
import { ToolStatus, Message } from './types'

// Arbitrary generators for property-based testing

/**
 * Generate arbitrary knowledge base search tool status
 */
const knowledgeBaseToolArbitrary = fc.record({
  icon: fc.constant('🔍'),
  message: fc.constantFrom(
    'Searching knowledge base',
    'Searching university information',
    'Looking up program details'
  ),
  state: fc.constantFrom('running' as const, 'completed' as const)
})

/**
 * Generate arbitrary handoff tool status
 */
const handoffToolArbitrary = fc.record({
  icon: fc.constant('🤝'),
  message: fc.constantFrom(
    'Processing handoff',
    'Connecting with advisor',
    'Preparing handoff'
  ),
  state: fc.constantFrom('running' as const, 'completed' as const)
})

/**
 * Generate arbitrary tool status events
 */
const toolStatusEventArbitrary = fc.record({
  icon: fc.constantFrom('🔍', '🤝', '📝', '💬'),
  message: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length > 0), // Ensure non-whitespace content
  state: fc.constantFrom('running' as const, 'completed' as const)
})

/**
 * Generate arbitrary messages with tool status
 */
const messageWithToolStatusArbitrary = fc.record({
  id: fc.uuid(),
  type: fc.constant('ai' as const),
  content: fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0), // Ensure non-whitespace content
  timestamp: fc.integer({ min: 1000000000000, max: 9999999999999 }),
  toolStatus: toolStatusEventArbitrary
})

describe('Tool Indicators Property Tests', () => {
  describe('Property 11: Knowledge base search displays tool indicator', () => {
    /**
     * Feature: ai-admissions-agent, Property 11: Knowledge base search displays tool indicator
     * Validates: Requirements 3.4
     * 
     * For any knowledge base search in progress, the UI should display a tool status 
     * indicator with "🔍 Searching knowledge base" message.
     */
    it('should display knowledge base search indicator with correct icon and message', () => {
      fc.assert(
        fc.property(knowledgeBaseToolArbitrary, (toolStatus: ToolStatus) => {
          const { container } = render(<ToolCard toolStatus={toolStatus} />)
          
          // Check that the search icon is displayed using container approach
          expect(container.textContent).toContain('🔍')
          
          // Check that the message contains knowledge base search indication
          expect(container.textContent).toContain(toolStatus.message)
          
          // Verify the message is related to knowledge base search
          expect(toolStatus.message.toLowerCase()).toMatch(/search|looking|university|knowledge|program/)
          
          // Check for proper state indication
          if (toolStatus.state === 'running') {
            const pulseDots = container.querySelectorAll('.animate-pulse')
            expect(pulseDots.length).toBeGreaterThan(0)
          } else if (toolStatus.state === 'completed') {
            expect(container.textContent).toContain('✓')
          }
        }),
        { numRuns: 100 } // Run 100 iterations as specified in design doc
      )
    })
  })

  describe('Property 18: Handoff execution displays tool indicator', () => {
    /**
     * Feature: ai-admissions-agent, Property 18: Handoff execution displays tool indicator
     * Validates: Requirements 5.4
     * 
     * For any advisor handoff workflow execution, the UI should display a tool status 
     * indicator with "🤝 Processing handoff" message.
     */
    it('should display handoff execution indicator with correct icon and message', () => {
      fc.assert(
        fc.property(handoffToolArbitrary, (toolStatus: ToolStatus) => {
          const { container } = render(<ToolCard toolStatus={toolStatus} />)
          
          // Check that the handoff icon is displayed using container approach
          expect(container.textContent).toContain('🤝')
          
          // Check that the message contains handoff indication
          expect(container.textContent).toContain(toolStatus.message)
          
          // Verify the message is related to handoff processing
          expect(toolStatus.message.toLowerCase()).toMatch(/handoff|processing|connecting|advisor|preparing/)
          
          // Check for proper state indication
          if (toolStatus.state === 'running') {
            const pulseDots = container.querySelectorAll('.animate-pulse')
            expect(pulseDots.length).toBeGreaterThan(0)
          } else if (toolStatus.state === 'completed') {
            expect(container.textContent).toContain('✓')
          }
        }),
        { numRuns: 100 }
      )
    })
  })

  describe('Property 40: Tool status events display indicator', () => {
    /**
     * Feature: ai-admissions-agent, Property 40: Tool status events display indicator
     * Validates: Requirements 9.6
     * 
     * For any "tool_status" event received, the tool indicator should be displayed 
     * with the specified icon and message.
     */
    it('should display tool status events with specified icon and message', () => {
      fc.assert(
        fc.property(toolStatusEventArbitrary, (toolStatus: ToolStatus) => {
          const { container } = render(<ToolCard toolStatus={toolStatus} />)
          
          // Check that the specified icon is displayed using container approach
          expect(container.textContent).toContain(toolStatus.icon)
          
          // Check that the specified message is displayed
          expect(container.textContent).toContain(toolStatus.message)
          
          // Verify proper accessibility attributes
          expect(container.querySelector('[aria-label="Tool icon"]')).toBeInTheDocument()
          
          // Check for proper state indication based on the state
          if (toolStatus.state === 'running') {
            const pulseDots = container.querySelectorAll('.animate-pulse')
            expect(pulseDots.length).toBeGreaterThan(0)
          } else if (toolStatus.state === 'completed') {
            expect(container.textContent).toContain('✓')
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should display tool status in chat messages correctly', () => {
      fc.assert(
        fc.property(messageWithToolStatusArbitrary, (message: Message) => {
          const { container } = render(<ChatMessage message={message} />)
          
          // Check that the tool status is displayed within the message using container approach
          if (message.toolStatus) {
            expect(container.textContent).toContain(message.toolStatus.icon)
            expect(container.textContent).toContain(message.toolStatus.message)
            
            // Check for running state indicator in message
            if (message.toolStatus.state === 'running') {
              const runningIndicator = container.querySelector('.animate-pulse')
              expect(runningIndicator).toBeInTheDocument()
            }
          }
        }),
        { numRuns: 100 }
      )
    })
  })
})