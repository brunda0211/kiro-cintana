/**
 * Frontend configuration
 * Reads from environment variables
 */

export const config = {
  agentProxyUrl: process.env.NEXT_PUBLIC_AGENT_PROXY_URL || '',
  formSubmissionApi: process.env.NEXT_PUBLIC_FORM_SUBMISSION_API || '',
  universityName: process.env.NEXT_PUBLIC_UNIVERSITY_NAME || 'University',
  universityShortName: process.env.NEXT_PUBLIC_UNIVERSITY_SHORT_NAME || 'U',
}
