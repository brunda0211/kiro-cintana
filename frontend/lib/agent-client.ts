/**
 * SSE streaming client for agent communication
 */

import { config } from './config'

// Agent stream event types
export type AgentStreamEvent =
  | { type: 'response'; content: string }
  | { type: 'tool_status'; icon: string; message: string }
  | { type: 'tool_result'; content: string }
  | { type: 'final'; content: string }
  | { type: 'error'; message: string }

/**
 * Normalize raw SSE events to standard AgentStreamEvent type
 */
export function normalizeRawEvent(rawEvent: any): AgentStreamEvent | null {
  // Handle different backend event formats
  if (rawEvent.response) {
    return { type: 'response', content: rawEvent.response }
  }
  if (rawEvent.thinking) {
    // Tool status indicator
    const message = rawEvent.thinking
    const icon = message.includes('🔍') ? '🔍' : message.includes('🤝') ? '🤝' : '⚙️'
    return { type: 'tool_status', icon, message }
  }
  if (rawEvent.tool_result) {
    return { type: 'tool_result', content: rawEvent.tool_result }
  }
  if (rawEvent.final_result) {
    return { type: 'final', content: rawEvent.final_result }
  }
  if (rawEvent.error) {
    return { type: 'error', message: rawEvent.error }
  }
  
  // Direct type match
  if (rawEvent.type) {
    return rawEvent as AgentStreamEvent
  }
  
  return null
}

/**
 * Stream chat response from agent proxy using SSE
 */
export async function* streamChatResponse(params: {
  message: string
  sessionId: string
  phoneNumber: string
  systemMessage?: string
}): AsyncGenerator<AgentStreamEvent> {
  const { message, sessionId, phoneNumber, systemMessage } = params

  try {
    const response = await fetch(config.agentProxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: message,
        session_id: sessionId,
        phone_number: phoneNumber,
        system_message: systemMessage,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('No response body')
    }

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      
      // Process complete SSE events (lines starting with "data: ")
      const lines = buffer.split('\n')
      buffer = lines.pop() || '' // Keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim()
          
          if (data) {
            try {
              const parsed = JSON.parse(data)
              const normalized = normalizeRawEvent(parsed)
              
              if (normalized) {
                yield normalized
              }
            } catch (e) {
              console.error('Failed to parse SSE event:', e)
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error in streamChatResponse:', error)
    yield {
      type: 'error',
      message: 'Connection error. Please try again.',
    }
  }
}
