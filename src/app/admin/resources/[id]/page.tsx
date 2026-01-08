'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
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
  Trash2,
  AlertTriangle,
  X,
} from 'lucide-react'

const resourceTypes = [
  'Guidelines',
  'Practice Notes',
  'Interpretation Notes',
  'Newsletters',
  'Announcements',
  'Legislation',
]

interface ResourceData {
  id: string
  name: string
  type: string
  status: 'Published' | 'Draft'
  date: string
  description?: string
  fileUrl?: string
  fileName?: string
}

// Mock data for demonstration
const mockResources: Record<string, ResourceData> = {
  '1': {
    id: '1',
    name: 'IP Guidelines 2024',
    type: 'Guidelines',
    status: 'Published',
    date: '2024-01-15',
    description:
      'Comprehensive guidelines for intellectual property management in South Africa. These guidelines cover all aspects of IP registration, protection, and commercialization. They are designed to help institutions and individuals understand the IP landscape and make informed decisions about their intellectual property assets.',
    fileUrl: '/uploads/ip-guidelines-2024.pdf',
    fileName: 'ip-guidelines-2024.pdf',
  },
  '2': {
    id: '2',
    name: 'Practice Note on Patent Applications',
    type: 'Practice Notes',
    status: 'Published',
    date: '2024-01-10',
    description:
      'Detailed practice notes on patent application procedures and requirements. This document provides step-by-step guidance for filing patent applications, including required documentation, fees, and timelines. It also covers common pitfalls and best practices for successful applications.',
    fileUrl: '/uploads/practice-note-patents.pdf',
    fileName: 'practice-note-patents.pdf',
  },
}

export default function EditResourcePage() {
  const router = useRouter()
  const params = useParams()
  const resourceId = params.id as string

  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [deleteModal, setDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [formData, setFormData] = useState({
    type: '',
    name: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Draft' as 'Draft' | 'Published',
    file: null as File | null,
    fileUrl: '',
    fileName: '',
  })

  useEffect(() => {
    fetchResource()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceId])

  const fetchResource = async () => {
    setLoading(true)
    try {
      // In production: const res = await fetch(`/api/admin/resources/${resourceId}`)
      await new Promise((resolve) => setTimeout(resolve, 500))

      const resource = mockResources[resourceId]
      if (resource) {
        setFormData({
          type: resource.type,
          name: resource.name,
          description: resource.description || '',
          date: resource.date,
          status: resource.status,
          file: null,
          fileUrl: resource.fileUrl || '',
          fileName: resource.fileName || '',
        })
      }
    } catch (error) {
      console.error('Error fetching resource:', error)
    } finally {
      setLoading(false)
    }
  }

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
      // await fetch(`/api/admin/resources/${resourceId}`, { method: 'PUT', body: formDataToSend })

      await new Promise((resolve) => setTimeout(resolve, 1000))

      setShowSuccess(true)
      setTimeout(() => {
        router.push('/admin/resources')
      }, 1500)
    } catch (error) {
      console.error('Error updating resource:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      // In production: await fetch(`/api/admin/resources/${resourceId}`, { method: 'DELETE' })
      await new Promise((resolve) => setTimeout(resolve, 500))
      router.push('/admin/resources')
    } catch (error) {
      console.error('Error deleting resource:', error)
    } finally {
      setIsDeleting(false)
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#a4ba36] animate-spin" />
          <p className="text-sm text-gray-500">Loading resource...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-3 shadow-lg animate-in slide-in-from-top duration-300">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-sm font-medium text-green-800">
            Resource updated successfully!
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/resources">
            <Button variant="ghost" size="icon" className="rounded-lg">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Resource</h1>
            <p className="text-sm text-gray-500 mt-1">
              Update resource details and file
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
          onClick={() => setDeleteModal(true)}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </Button>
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
            File
          </label>

          {formData.fileUrl && !formData.file ? (
            <div className="mb-4">
              <div className="flex items-center gap-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="w-12 h-12 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-[#a4ba36]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {formData.fileName}
                  </p>
                  <p className="text-xs text-gray-500">Current file</p>
                </div>
                <a
                  href={formData.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#a4ba36] hover:text-[#93a730] font-medium"
                >
                  View
                </a>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Upload a new file below to replace the current one
              </p>
            </div>
          ) : null}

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
                Updating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Update Resource
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => !isDeleting && setDeleteModal(false)}
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => !isDeleting && setDeleteModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              disabled={isDeleting}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Delete Resource
                </h3>
                <p className="text-sm text-gray-500">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-medium text-gray-900">
                "{formData.name}"
              </span>
              ? This will permanently remove the resource and any associated
              files.
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
