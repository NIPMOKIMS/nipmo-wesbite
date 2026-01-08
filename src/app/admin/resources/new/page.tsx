'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import FileUpload from '@/components/admin/FileUpload'
import { cn } from '@/lib/utils'
import {
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle,
  FileText,
  Calendar,
  Type,
  AlignLeft,
} from 'lucide-react'

const resourceTypes = [
  'Guidelines',
  'Practice Notes',
  'Interpretation Notes',
  'Newsletters',
  'Announcements',
  'Legislation',
]

export default function NewResourcePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [formData, setFormData] = useState({
    type: '',
    name: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Draft' as 'Draft' | 'Published',
    file: null as File | null,
    fileUrl: '',
  })

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.type) {
      newErrors.type = 'Resource type is required'
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Document name is required'
    }

    if (formData.description && formData.description.length < 200) {
      newErrors.description = 'Description should be at least 200 characters'
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Description should not exceed 500 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      // In production:
      // const formDataToSend = new FormData()
      // Object.entries(formData).forEach(([key, value]) => {
      //   if (value !== null) formDataToSend.append(key, value)
      // })
      // await fetch('/api/admin/resources', { method: 'POST', body: formDataToSend })

      await new Promise((resolve) => setTimeout(resolve, 1000))

      setShowSuccess(true)
      setTimeout(() => {
        router.push('/admin/resources')
      }, 1500)
    } catch (error) {
      console.error('Error creating resource:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const descriptionLength = formData.description.length
  const descriptionStatus =
    descriptionLength === 0
      ? 'neutral'
      : descriptionLength < 200
      ? 'warning'
      : descriptionLength <= 500
      ? 'success'
      : 'error'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-3 shadow-lg animate-in slide-in-from-top duration-300">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-sm font-medium text-green-800">
            Resource created successfully!
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/resources">
          <Button variant="ghost" size="icon" className="rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Resource</h1>
          <p className="text-sm text-gray-500 mt-1">
            Add a new resource to the library
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          {/* Resource Type */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Type className="w-4 h-4" />
              Resource Type <span className="text-red-500">*</span>
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className={cn(
                'w-full px-4 py-3 border rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none bg-white transition-all',
                errors.type ? 'border-red-300' : 'border-gray-300'
              )}
            >
              <option value="">Select resource type...</option>
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.type && (
              <p className="text-sm text-red-500 mt-1">{errors.type}</p>
            )}
          </div>

          {/* Document Name */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4" />
              Document Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter document name..."
              className={cn(
                'w-full px-4 py-3 border rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all',
                errors.name ? 'border-red-300' : 'border-gray-300'
              )}
            />
            {errors.name && (
              <p className="text-sm text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <AlignLeft className="w-4 h-4" />
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Enter a description for this resource (200-500 characters recommended)..."
              className={cn(
                'w-full px-4 py-3 border rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none resize-none transition-all',
                errors.description ? 'border-red-300' : 'border-gray-300'
              )}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.description ? (
                <p className="text-sm text-red-500">{errors.description}</p>
              ) : (
                <p className="text-xs text-gray-400">
                  Recommended: 200-500 characters
                </p>
              )}
              <span
                className={cn(
                  'text-xs',
                  descriptionStatus === 'neutral' && 'text-gray-400',
                  descriptionStatus === 'warning' && 'text-yellow-500',
                  descriptionStatus === 'success' && 'text-green-500',
                  descriptionStatus === 'error' && 'text-red-500'
                )}
              >
                {descriptionLength}/500
              </span>
            </div>
          </div>

          {/* Publication Date */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4" />
              Publication Date
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
            />
          </div>
        </div>

        {/* File Upload Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4">
            <FileText className="w-4 h-4" />
            Upload File
          </label>
          <FileUpload
            onFileSelect={(file) => setFormData((prev) => ({ ...prev, file }))}
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            maxSize={10}
            onUploadComplete={(url) =>
              setFormData((prev) => ({ ...prev, fileUrl: url }))
            }
          />
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <label className="text-sm font-medium text-gray-700 mb-4 block">
            Status
          </label>
          <div className="flex gap-4">
            <label
              className={cn(
                'flex-1 flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all',
                formData.status === 'Draft'
                  ? 'border-[#a4ba36] bg-[#a4ba36]/5 ring-2 ring-[#a4ba36]/20'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <input
                type="radio"
                name="status"
                value="Draft"
                checked={formData.status === 'Draft'}
                onChange={handleChange}
                className="sr-only"
              />
              <div
                className={cn(
                  'w-4 h-4 rounded-full border-2 flex items-center justify-center',
                  formData.status === 'Draft'
                    ? 'border-[#a4ba36]'
                    : 'border-gray-300'
                )}
              >
                {formData.status === 'Draft' && (
                  <div className="w-2 h-2 rounded-full bg-[#a4ba36]" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Draft</p>
                <p className="text-xs text-gray-500">
                  Save as draft, not visible to public
                </p>
              </div>
            </label>

            <label
              className={cn(
                'flex-1 flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all',
                formData.status === 'Published'
                  ? 'border-[#a4ba36] bg-[#a4ba36]/5 ring-2 ring-[#a4ba36]/20'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <input
                type="radio"
                name="status"
                value="Published"
                checked={formData.status === 'Published'}
                onChange={handleChange}
                className="sr-only"
              />
              <div
                className={cn(
                  'w-4 h-4 rounded-full border-2 flex items-center justify-center',
                  formData.status === 'Published'
                    ? 'border-[#a4ba36]'
                    : 'border-gray-300'
                )}
              >
                {formData.status === 'Published' && (
                  <div className="w-2 h-2 rounded-full bg-[#a4ba36]" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Published</p>
                <p className="text-xs text-gray-500">
                  Make visible to the public immediately
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4 pt-4">
          <Link href="/admin/resources">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Create Resource
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
