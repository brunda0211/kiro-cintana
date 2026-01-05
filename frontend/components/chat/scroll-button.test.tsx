/**
 * Tests for ScrollButton component
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ScrollButton } from './scroll-button'

describe('ScrollButton', () => {
  it('should render when visible', () => {
    const mockOnClick = vi.fn()
    render(<ScrollButton isVisible={true} onClick={mockOnClick} />)
    
    const button = screen.getByRole('button', { name: 'Scroll to bottom' })
    expect(button).toBeInTheDocument()
  })

  it('should not render when not visible', () => {
    const mockOnClick = vi.fn()
    render(<ScrollButton isVisible={false} onClick={mockOnClick} />)
    
    const button = screen.queryByRole('button', { name: 'Scroll to bottom' })
    expect(button).not.toBeInTheDocument()
  })

  it('should call onClick when clicked', () => {
    const mockOnClick = vi.fn()
    render(<ScrollButton isVisible={true} onClick={mockOnClick} />)
    
    const button = screen.getByRole('button', { name: 'Scroll to bottom' })
    fireEvent.click(button)
    
    expect(mockOnClick).toHaveBeenCalledTimes(1)
  })

  it('should have proper styling classes', () => {
    const mockOnClick = vi.fn()
    const { container } = render(<ScrollButton isVisible={true} onClick={mockOnClick} />)
    
    // Check for fixed positioning and z-index
    const wrapper = container.querySelector('.fixed.bottom-20.right-4.z-10')
    expect(wrapper).toBeInTheDocument()
    
    // Check for rounded button with shadow
    const button = container.querySelector('.rounded-full.shadow-lg')
    expect(button).toBeInTheDocument()
  })
})