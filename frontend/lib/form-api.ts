/**
 * Form submission API client
 */

import { config } from './config'

export interface FormData {
  firstName: string
  lastName: string
  email: string
  cellPhone: string
  homePhone?: string
  headquarters: string
  programType: string
}

export interface FormSubmissionResponse {
  success: boolean
  message: string
  leadId?: string
}

/**
 * Submit inquiry form to create Salesforce Lead
 */
export async function submitInquiryForm(
  data: FormData
): Promise<FormSubmissionResponse> {
  try {
    const response = await fetch(`${config.formSubmissionApi}/submit-form`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!response.ok) {
      return {
        success: false,
        message: result.message || 'Failed to submit form',
      }
    }

    return result
  } catch (error) {
    console.error('Form submission error:', error)
    return {
      success: false,
      message: 'Network error. Please try again.',
    }
  }
}
