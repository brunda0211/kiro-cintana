/**
 * EmptyState component
 * Displays welcome message and suggested questions when chat has no messages
 */

import React from 'react'

interface EmptyStateProps {
  onSuggestedQuestionClick: (question: string) => void
}

export function EmptyState({ onSuggestedQuestionClick }: EmptyStateProps) {
  const suggestedQuestions = [
    'What programs do you offer?',
    'Tell me about admissions requirements',
    "What's campus life like?",
  ]

  return (
    <div className="text-center py-12">
      <p className="text-lg font-medium mb-2">Welcome! 👋</p>
      <p className="text-muted-foreground mb-4">
        I&apos;m here to help you explore our programs and answer your questions.
      </p>
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Try asking:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {suggestedQuestions.map((question) => (
            <button
              key={question}
              onClick={() => onSuggestedQuestionClick(question)}
              className="px-3 py-1 text-sm border rounded-full hover:bg-accent transition-colors"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}