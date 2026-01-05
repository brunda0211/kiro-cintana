/**
 * Tests for ToolCard component
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ToolCard } from './tool-card'
import { ToolStatus } from './types'

describe('ToolCard', () => {
  it('should display tool icon and message', () => {
    const toolStatus: ToolStatus = {
      icon: '🔍',
      message: 'Searching knowledge base',
      state: 'running'
    }
    
    render(<ToolCard toolStatus={toolStatus} />)
    
    expect(screen.getByText('🔍')).toBeInTheDocument()
    expect(screen.getByText('Searching knowledge base')).toBeInTheDocument()
  })

  it('should show running indicator when state is running', () => {
    const toolStatus: ToolStatus = {
      icon: '🔍',
      message: 'Searching knowledge base',
      state: 'running'
    }
    
    const { container } = render(<ToolCard toolStatus={toolStatus} />)
    
    // Check for animated pulse dots
    const pulseDots = container.querySelectorAll('.animate-pulse')
    expect(pulseDots).toHaveLength(3)
  })

  it('should show completed indicator when state is completed', () => {
    const toolStatus: ToolStatus = {
      icon: '🤝',
      message: 'Processing handoff',
      state: 'completed'
    }
    
    render(<ToolCard toolStatus={toolStatus} />)
    
    expect(screen.getByText('✓')).toBeInTheDocument()
    expect(screen.getByLabelText('Completed')).toBeInTheDocument()
  })

  it('should apply custom className', () => {
    const toolStatus: ToolStatus = {
      icon: '🔍',
      message: 'Searching knowledge base',
      state: 'running'
    }
    
    const { container } = render(<ToolCard toolStatus={toolStatus} className="custom-class" />)
    
    const toolCard = container.firstChild as HTMLElement
    expect(toolCard).toHaveClass('custom-class')
  })

  it('should have proper accessibility attributes', () => {
    const toolStatus: ToolStatus = {
      icon: '🔍',
      message: 'Searching knowledge base',
      state: 'running'
    }
    
    render(<ToolCard toolStatus={toolStatus} />)
    
    expect(screen.getByLabelText('Tool icon')).toBeInTheDocument()
  })
})