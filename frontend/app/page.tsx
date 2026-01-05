'use client'

import { useState } from 'react'
import { InquiryForm } from '@/components/inquiry-form'
import { NemoChatInterface } from '@/components/chat/nemo-chat-interface'
import type { FormData } from '@/lib/form-api'
import { config } from '@/lib/config'

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false)
  const [formContext, setFormContext] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')

  const handleFormSuccess = (data: FormData) => {
    const context = `New student inquiry: ${data.firstName} ${data.lastName}, interested in ${data.programType} programs at ${data.headquarters}. Email: ${data.email}, Phone: ${data.cellPhone}`
    setFormContext(context)
    setPhoneNumber(data.cellPhone)
    setChatOpen(true)
  }

  if (chatOpen) {
    return (
      <NemoChatInterface
        phoneNumber={phoneNumber}
        formContext={formContext}
        onClose={() => setChatOpen(false)}
      />
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">{config.universityName}</h1>
          <p className="text-xl text-muted-foreground">
            Transform Your Future with World-Class Education
          </p>
        </div>

        {/* Program Highlights */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 bg-card rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">🎓 Diverse Programs</h3>
            <p className="text-muted-foreground">
              Undergraduate, graduate, and certificate programs across multiple disciplines
            </p>
          </div>
          <div className="p-6 bg-card rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">🌟 Expert Faculty</h3>
            <p className="text-muted-foreground">
              Learn from industry leaders and renowned academics
            </p>
          </div>
          <div className="p-6 bg-card rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">🚀 Career Success</h3>
            <p className="text-muted-foreground">
              Strong alumni network and career placement support
            </p>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">
            Chat with Nemo, Our AI Admissions Assistant
          </h2>
          <InquiryForm onSuccess={handleFormSuccess} />
        </div>

        {/* Footer */}
        <footer className="text-center text-muted-foreground">
          <p>© 2024 {config.universityName}. All rights reserved.</p>
        </footer>
      </div>
    </main>
  )
}
