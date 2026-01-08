'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { cn, generateSlug } from '@/lib/utils'
import RichTextEditor from '@/components/admin/RichTextEditor'
import ImageUpload from '@/components/admin/ImageUpload'
import {
  ArrowLeft,
  Save,
  Send,
  Calendar,
  Clock,
  Eye,
  User,
  Loader2,
  FileText,
} from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
}

const defaultCategories: Category[] = [
  { id: '1', name: 'DSTI/ NIPMO news', slug: 'dsti-nipmo-news' },
  { id: '2', name: 'OTT Publications & Articles', slug: 'ott-publications-articles' },
  { id: '3', name: 'In the media', slug: 'in-the-media' },
]

export default function NewPostPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>(defaultCategories)
  const [isSaving, setIsSaving] = useState(false)
  const [saveType, setSaveType] = useState<'draft' | 'publish'>('draft')

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    categoryId: '',
    author: 'By NIPMO',
    publicationDate: new Date().toISOString().split('T')[0],
    readTime: 5,
    content: '',
    metaDescription: '',
    status: 'Draft' as 'Draft' | 'Published',
    featuredImage: null as string | null,
  })

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && formData.title) {
      setFormData((prev) => ({
        ...prev,
        slug: generateSlug(prev.title),
      }))
    }
  }, [formData.title, slugManuallyEdited])

  const fetchCategories = async () => {
    try {
      // In production: const res = await fetch('/api/admin/categories')
      // Using mock data for now
      setCategories(defaultCategories)
      if (defaultCategories.length > 0) {
        setFormData((prev) => ({ ...prev, categoryId: defaultCategories[0].id }))
      }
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

  const handleSave = async (status: 'Draft' | 'Published') => {
    if (!formData.title.trim()) {
      alert('Please enter a title')
      return
    }

    setIsSaving(true)
    setSaveType(status === 'Draft' ? 'draft' : 'publish')

    try {
      const postData = {
        ...formData,
        status,
      }

      // In production: await fetch('/api/admin/posts', { method: 'POST', body: JSON.stringify(postData) })
      await new Promise((resolve) => setTimeout(resolve, 1000))

      router.push('/admin/posts')
    } catch (error) {
      console.error('Error saving post:', error)
      alert('Failed to save post')
    } finally {
      setIsSaving(false)
    }
  }

  const selectedCategory = categories.find((c) => c.id === formData.categoryId)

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
            <h1 className="text-2xl font-bold text-gray-900">Create New Post</h1>
            <p className="text-sm text-gray-500 mt-1">
              Write and publish a new blog post
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => handleSave('Draft')}
            disabled={isSaving}
          >
            {isSaving && saveType === 'draft' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save as Draft
          </Button>
          <Button
            className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
            onClick={() => handleSave('Published')}
            disabled={isSaving}
          >
            {isSaving && saveType === 'publish' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            Publish
          </Button>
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
    </div>
  )
}
