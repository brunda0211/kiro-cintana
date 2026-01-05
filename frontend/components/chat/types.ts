/**
 * Chat message types
 */

export interface ToolStatus {
  icon: string
  message: string
  state: 'running' | 'completed'
}

export interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: number
  toolStatus?: ToolStatus
}
