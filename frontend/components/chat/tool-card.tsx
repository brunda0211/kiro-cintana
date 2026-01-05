/**
 * ToolCard component
 * Display tool usage indicator with icon and message
 * Support running and completed states
 */

import React from 'react'
import { ToolStatus } from './types'

interface ToolCardProps {
  toolStatus: ToolStatus
  className?: string
}

export function ToolCard({ toolStatus, className = '' }: ToolCardProps) {
  const { icon, message, state } = toolStatus

  return (
    <div className={`flex items-center gap-2 p-3 rounded-lg bg-muted/50 border ${className}`}>
      <div className="flex items-center gap-2">
        <span className="text-lg" role="img" aria-label="Tool icon">
          {icon}
        </span>
        <span className="text-sm text-foreground">{message}</span>
      </div>
      
      {state === 'running' && (
        <div className="flex items-center gap-1 ml-auto">
          <div className="w-2 h-2 bg-current rounded-full animate-pulse opacity-70"></div>
          <div className="w-2 h-2 bg-current rounded-full animate-pulse opacity-70 [animation-delay:0.2s]"></div>
          <div className="w-2 h-2 bg-current rounded-full animate-pulse opacity-70 [animation-delay:0.4s]"></div>
        </div>
      )}
      
      {state === 'completed' && (
        <div className="ml-auto">
          <span className="text-green-500 text-sm" role="img" aria-label="Completed">
            ✓
          </span>
        </div>
      )}
    </div>
  )
}