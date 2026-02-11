/**
 * Shared types for agent system
 */

export interface AgentConfig {
  apiKey: string
  model?: string
  maxRetries?: number
  temperature?: number
}

export interface AgentResponse<T> {
  success: boolean
  data?: T
  error?: string
  metadata?: {
    tokensUsed?: number
    latencyMs?: number
    retries?: number
  }
}
