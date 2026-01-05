/**
 * Tests for Loader component
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Loader } from './loader'

describe('Loader', () => {
  it('should display thinking message', () => {
    render(<Loader />)
    
    expect(screen.getByText('Thinking...')).toBeInTheDocument()
  })

  it('should render animated dots', () => {
    const { container } = render(<Loader />)
    
    // Check for the three animated dots
    const dots = container.querySelectorAll('.animate-bounce')
    expect(dots).toHaveLength(3)
  })

  it('should apply custom className', () => {
    const { container } = render(<Loader className="custom-class" />)
    
    const loaderDiv = container.firstChild as HTMLElement
    expect(loaderDiv).toHaveClass('custom-class')
  })
})