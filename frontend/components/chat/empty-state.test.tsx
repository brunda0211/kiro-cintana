/**
 * Tests for EmptyState component
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EmptyState } from './empty-state'

describe('EmptyState', () => {
  it('should display welcome message', () => {
    const mockOnClick = vi.fn()
    render(<EmptyState onSuggestedQuestionClick={mockOnClick} />)
    
    expect(screen.getByText('Welcome! 👋')).toBeInTheDocument()
    expect(screen.getByText("I'm here to help you explore our programs and answer your questions.")).toBeInTheDocument()
  })

  it('should display suggested questions', () => {
    const mockOnClick = vi.fn()
    render(<EmptyState onSuggestedQuestionClick={mockOnClick} />)
    
    expect(screen.getByText('Try asking:')).toBeInTheDocument()
    expect(screen.getByText('What programs do you offer?')).toBeInTheDocument()
    expect(screen.getByText('Tell me about admissions requirements')).toBeInTheDocument()
    expect(screen.getByText("What's campus life like?")).toBeInTheDocument()
  })

  it('should call onSuggestedQuestionClick when a question is clicked', () => {
    const mockOnClick = vi.fn()
    render(<EmptyState onSuggestedQuestionClick={mockOnClick} />)
    
    const questionButton = screen.getByText('What programs do you offer?')
    fireEvent.click(questionButton)
    
    expect(mockOnClick).toHaveBeenCalledWith('What programs do you offer?')
  })
})