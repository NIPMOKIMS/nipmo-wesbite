'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { cn, generateSlug } from '@/lib/utils'
import RichTextEditor from '@/components/admin/RichTextEditor'
import ImageUpload from '@/components/admin/ImageUpload'
import {
  ArrowLeft,
  Save,
  Trash2,
  Calendar,
  Clock,
  Eye,
  User,
  Loader2,
  FileText,
  AlertTriangle,
  X,
} from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
}

interface Post {
  id: string
  title: string
  slug: string
  categoryId: string
  author: string
  publicationDate: string
  readTime: number
  content: string
  metaDescription: string
  status: 'Draft' | 'Published'
  featuredImage: string | null
  views: number
}

const defaultCategories: Category[] = [
  { id: '1', name: 'DSTI/ NIPMO news', slug: 'dsti-nipmo-news' },
  { id: '2', name: 'OTT Publications & Articles', slug: 'ott-publications-articles' },
  { id: '3', name: 'In the media', slug: 'in-the-media' },
]

// Mock data for demonstration
const mockPost: Post = {
  id: '1',
  title: "Celebrating National IP Month: South Africa's Innovation Journey",
  slug: 'celebrating-national-ip-month',
  categoryId: '1',
  author: 'By NIPMO',
  publicationDate: '2024-04-26',
  readTime: 5,
  content: `<h2>Introduction</h2><p>South Africa celebrates National Intellectual Property (IP) Month every April, a time dedicated to raising awareness about the importance of protecting and leveraging intellectual property for economic growth and innovation.</p><p>This year's celebration focuses on the theme "Innovation for a Sustainable Future," highlighting how IP protection drives technological advancement and sustainable development across the nation.</p><h2>Key Highlights</h2><ul><li>Over 500 new patent applications filed this quarter</li><li>Partnership with 20+ research institutions</li><li>Launch of the new IP education program</li></ul><blockquote>Intellectual property is the foundation of innovation and economic growth in the modern economy.</blockquote><p>The National Intellectual Property Management Office (NIPMO) continues to work tirelessly to ensure that South African innovations are protected and commercialized effectively.</p>`,
  metaDescription:
    'Celebrating National IP Month in South Africa - highlighting innovation, patent applications, and the importance of intellectual property protection.',
  status: 'Published',
  featuredImage: 'https://ext.same-assets.com/4026891959/4105253294.png',
  views: 1250,
}

export default function EditPostPage() {
  const router = useRouter()
  const params = useParams()
  const postId = params.id as string

  const [categories, setCategories] = useState<Category[]>(defaultCategories)
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [formData, setFormData] = useState<Post>({
    id: '',
    title: '',
    slug: '',
    categoryId: '',
    author: 'By NIPMO',
    publicationDate: new Date().toISOString().split('T')[0],
    readTime: 5,
    content: '',
    metaDescription: '',
    status: 'Draft',
    featuredImage: null,
    views: 0,
  })

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(true)

  useEffect(() => {
    fetchPost()
    fetchCategories()
  }, [postId])

  const fetchPost = async () => {
    setLoading(true)
    try {
      // In production: const res = await fetch(`/api/admin/posts/${postId}`)
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Using mock data
      setFormData(mockPost)
    } catch (error) {
      console.error('Error fetching post:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      // In production: const res = await fetch('/api/admin/categories')
      setCategories(defaultCategories)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true)
    setFormData((prev) => ({ ...prev, slug: generateSlug(value) }))
  }

  const handleImageSelect = useCallback((file: File | null, url: string | null) => {
    setFormData((prev) => ({ ...prev, featuredImage: url }))
  }, [])

  const handleSave = async () => {
    if (!formData.title.trim()) {
      alert('Please enter a title')
      return
    }

    setIsSaving(true)

    try {
      // In production: await fetch(`/api/admin/posts/${postId}`, { method: 'PUT', body: JSON.stringify(formData) })
      await new Promise((resolve) => setTimeout(resolve, 1000))

      router.push('/admin/posts')
    } catch (error) {
      console.error('Error saving post:', error)
      alert('Failed to save post')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)

    try {
      // In production: await fetch(`/api/admin/posts/${postId}`, { method: 'DELETE' })
      await new Promise((resolve) => setTimeout(resolve, 500))

      router.push('/admin/posts')
    } catch (error) {
      console.error('Error deleting post:', error)
      alert('Failed to delete post')
    } finally {
      setIsDeleting(false)
    }
  }

  const selectedCategory = categories.find((c) => c.id === formData.categoryId)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#a4ba36] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/posts">
            <Button variant="ghost" size="sm" className="text-gray-500">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Post</h1>
            <p className="text-sm text-gray-500 mt-1">
              Update and manage this blog post
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => setDeleteModal(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
          <Button
            className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Update Post
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6 px-4 py-3 bg-white rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Eye className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{formData.views.toLocaleString()}</span>
          <span className="text-gray-400">views</span>
        </div>
        <div className="w-px h-5 bg-gray-200" />
        <div className="flex items-center gap-2 text-sm">
          <span
            className={cn(
              'px-2 py-1 rounded-full text-xs font-medium',
              formData.status === 'Published'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-600'
            )}
          >
            {formData.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="xl:col-span-2 space-y-6">
          {/* Title & Slug */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter post title..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg font-medium focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="slug"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Slug
                </label>
                <div className="flex items-center">
                  <span className="px-4 py-2.5 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-sm text-gray-500">
                    /blog/
                  </span>
                  <input
                    id="slug"
                    type="text"
                    value={formData.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="post-slug"
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-r-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Featured Image
            </h2>
            <ImageUpload
              onImageSelect={handleImageSelect}
              currentImage={formData.featuredImage}
            />
          </div>

          {/* Content Editor */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Content</h2>
            <RichTextEditor
              content={formData.content}
              onChange={(content) =>
                setFormData((prev) => ({ ...prev, content }))
              }
              placeholder="Start writing your post content..."
            />
          </div>

          {/* SEO / Meta Description */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              SEO Settings
            </h2>
            <div>
              <label
                htmlFor="metaDescription"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Meta Description
              </label>
              <textarea
                id="metaDescription"
                value={formData.metaDescription}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    metaDescription: e.target.value,
                  }))
                }
                placeholder="Brief description for search engines (150-160 characters recommended)"
                rows={3}
                maxLength={160}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">
                {formData.metaDescription.length}/160 characters
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Post Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Post Settings
            </h2>

            <div className="space-y-4">
              {/* Category */}
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Category
                </label>
                <select
                  id="category"
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, categoryId: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none bg-white"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Author */}
              <div>
                <label
                  htmlFor="author"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Author
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="author"
                    type="text"
                    value={formData.author}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, author: e.target.value }))
                    }
                    placeholder="By NIPMO"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                </div>
              </div>

              {/* Publication Date */}
              <div>
                <label
                  htmlFor="publicationDate"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Publication Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="publicationDate"
                    type="date"
                    value={formData.publicationDate}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        publicationDate: e.target.value,
                      }))
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                </div>
              </div>

              {/* Read Time */}
              <div>
                <label
                  htmlFor="readTime"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Read Time (minutes)
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="readTime"
                    type="number"
                    min={1}
                    max={60}
                    value={formData.readTime}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        readTime: parseInt(e.target.value) || 1,
                      }))
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                </div>
              </div>

              {/* Status Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <div className="flex rounded-lg border border-gray-300 overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, status: 'Draft' }))
                    }
                    className={cn(
                      'flex-1 px-4 py-2 text-sm font-medium transition-colors',
                      formData.status === 'Draft'
                        ? 'bg-gray-100 text-gray-900'
                        : 'bg-white text-gray-500 hover:bg-gray-50'
                    )}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, status: 'Published' }))
                    }
                    className={cn(
                      'flex-1 px-4 py-2 text-sm font-medium transition-colors',
                      formData.status === 'Published'
                        ? 'bg-[#a4ba36] text-white'
                        : 'bg-white text-gray-500 hover:bg-gray-50'
                    )}
                  >
                    Published
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Preview</h2>
              <Eye className="w-4 h-4 text-gray-400" />
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              {/* Preview Image */}
              <div className="aspect-video bg-gray-100 relative">
                {formData.featuredImage ? (
                  <img
                    src={formData.featuredImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FileText className="w-12 h-12 text-gray-300" />
                  </div>
                )}
              </div>

              {/* Preview Content */}
              <div className="p-4">
                {selectedCategory && (
                  <span className="inline-block px-2 py-1 bg-[#a4ba36]/10 text-[#a4ba36] text-xs font-medium rounded mb-2">
                    {selectedCategory.name}
                  </span>
                )}
                <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 mb-2">
                  {formData.title || 'Post Title'}
                </h3>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{formData.author || 'By NIPMO'}</span>
                  <span>•</span>
                  <span>{formData.readTime} min read</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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
                  Delete Post
                </h3>
                <p className="text-sm text-gray-500">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-medium text-gray-900">
                "{formData.title}"
              </span>
              ? This will permanently remove the post and all associated data.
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
