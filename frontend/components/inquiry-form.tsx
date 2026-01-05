'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { submitInquiryForm, type FormData } from '@/lib/form-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  cellPhone: z.string().min(10, 'Valid phone number required'),
  homePhone: z.string().optional(),
  headquarters: z.string().min(1, 'Campus selection required'),
  programType: z.string().min(1, 'Program type required'),
})

interface InquiryFormProps {
  onSuccess: (formData: FormData) => void
}

export function InquiryForm({ onSuccess }: InquiryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  })

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    setError('')

    try {
      const result = await submitInquiryForm(data)

      if (result.success) {
        onSuccess(data)
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Start Your Journey</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">First Name *</label>
              <Input {...register('firstName')} />
              {errors.firstName && (
                <p className="text-sm text-red-500 mt-1">{errors.firstName.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name *</label>
              <Input {...register('lastName')} />
              {errors.lastName && (
                <p className="text-sm text-red-500 mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email *</label>
            <Input type="email" {...register('email')} />
            {errors.email && (
              <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Cell Phone *</label>
              <Input {...register('cellPhone')} />
              {errors.cellPhone && (
                <p className="text-sm text-red-500 mt-1">{errors.cellPhone.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Home Phone</label>
              <Input {...register('homePhone')} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Campus *</label>
            <select
              {...register('headquarters')}
              className="w-full h-10 px-3 border rounded-md"
            >
              <option value="">Select campus...</option>
              <option value="Main Campus">Main Campus</option>
              <option value="North Campus">North Campus</option>
              <option value="South Campus">South Campus</option>
              <option value="Online">Online</option>
            </select>
            {errors.headquarters && (
              <p className="text-sm text-red-500 mt-1">{errors.headquarters.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Program Type *</label>
            <select
              {...register('programType')}
              className="w-full h-10 px-3 border rounded-md"
            >
              <option value="">Select program type...</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Graduate">Graduate</option>
              <option value="Certificate">Certificate</option>
              <option value="Continuing Education">Continuing Education</option>
            </select>
            {errors.programType && (
              <p className="text-sm text-red-500 mt-1">{errors.programType.message}</p>
            )}
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Submitting...' : 'Start Chat with Nemo'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
