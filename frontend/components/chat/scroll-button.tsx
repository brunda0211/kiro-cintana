/**
 * ScrollButton component
 * Floating button to scroll to bottom, only visible when not at bottom
 */

import React from 'react'
import { Button } from '@/components/ui/button'

interface ScrollButtonProps {
  isVisible: boolean
  onClick: () => void
}

export function ScrollButton({ isVisible, onClick }: ScrollButtonProps) {
  if (!isVisible) {
    return null
  }

  return (
    <div className="fixed bottom-20 right-4 z-10">
      <Button
        onClick={onClick}
        size="sm"
        className="rounded-full shadow-lg hover:shadow-xl transition-shadow"
        aria-label="Scroll to bottom"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </Button>
    </div>
  )
}