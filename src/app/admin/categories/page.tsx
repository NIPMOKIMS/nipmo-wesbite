'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  AlertTriangle,
  X,
  Loader2,
  Check,
} from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
  description: string
  postCount: number
  createdAt: string
}

// Mock data for demonstration
const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Intellectual Property',
    slug: 'intellectual-property',
    description: 'Articles related to intellectual property rights and protection',
    postCount: 12,
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Patents',
    slug: 'patents',
    description: 'Patent applications, registrations, and related news',
    postCount: 8,
    createdAt: '2024-01-10',
  },
  {
    id: '3',
    name: 'Trademarks',
    slug: 'trademarks',
    description: 'Trademark registration and protection information',
    postCount: 5,
    createdAt: '2024-01-08',
  },
  {
    id: '4',
    name: 'Research & Innovation',
    slug: 'research-innovation',
    description: 'News about research institutions and innovation',
    postCount: 0,
    createdAt: '2024-01-05',
  },
  {
    id: '5',
    name: 'Announcements',
    slug: 'announcements',
    description: 'Official announcements from NIPMO',
    postCount: 15,
    createdAt: '2024-01-03',
  },
  {
    id: '6',
    name: 'Events',
    slug: 'events',
    description: 'Upcoming and past events',
    postCount: 3,
    createdAt: '2024-01-01',
  },
]

interface FormData {
  name: string
  slug: string
  description: string
}

const initialFormData: FormData = {
  name: '',
  slug: '',
  description: '',
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Modal states
  const [formModal, setFormModal] = useState<{
    isOpen: boolean
    mode: 'add' | 'edit'
    category: Category | null
  }>({ isOpen: false, mode: 'add', category: null })

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    category: Category | null
  }>({ isOpen: false, category: null })

  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const itemsPerPage = 8

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      // In production, this would be: const res = await fetch('/api/admin/categories')
      await new Promise((resolve) => setTimeout(resolve, 500))
      setCategories(mockCategories)
    } catch (error) {
      console.error('Error fetching categories:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch =
        category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.description.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesSearch
    })
  }, [categories, searchQuery])

  const paginatedCategories = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredCategories.slice(start, start + itemsPerPage)
  }, [filteredCategories, currentPage])

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage)

  // Generate slug from name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  const handleNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      slug: generateSlug(name),
    }))
  }

  const openAddModal = () => {
    setFormData(initialFormData)
    setFormModal({ isOpen: true, mode: 'add', category: null })
    setErrorMessage('')
  }

  const openEditModal = (category: Category) => {
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description,
    })
    setFormModal({ isOpen: true, mode: 'edit', category })
    setErrorMessage('')
  }

  const closeFormModal = () => {
    if (!isSubmitting) {
      setFormModal({ isOpen: false, mode: 'add', category: null })
      setFormData(initialFormData)
      setErrorMessage('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      setErrorMessage('Category name is required')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      // In production, this would be an API call
      await new Promise((resolve) => setTimeout(resolve, 500))

      if (formModal.mode === 'add') {
        const newCategory: Category = {
          id: String(Date.now()),
          name: formData.name,
          slug: formData.slug,
          description: formData.description,
          postCount: 0,
          createdAt: new Date().toISOString().split('T')[0],
        }
        setCategories((prev) => [newCategory, ...prev])
        setSuccessMessage('Category created successfully')
      } else if (formModal.category) {
        setCategories((prev) =>
          prev.map((cat) =>
            cat.id === formModal.category?.id
              ? { ...cat, ...formData }
              : cat
          )
        )
        setSuccessMessage('Category updated successfully')
      }

      closeFormModal()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      setErrorMessage('An error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteModal.category) return

    // Check if category has posts
    if (deleteModal.category.postCount > 0) {
      return
    }

    setIsDeleting(true)
    try {
      // In production: await fetch(`/api/admin/categories/${deleteModal.category.id}`, { method: 'DELETE' })
      await new Promise((resolve) => setTimeout(resolve, 500))
      setCategories((prev) =>
        prev.filter((c) => c.id !== deleteModal.category?.id)
      )
      setDeleteModal({ isOpen: false, category: null })
      setSuccessMessage('Category deleted successfully')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      console.error('Error deleting category:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Check className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-sm text-green-700">{successMessage}</p>
          <button
            onClick={() => setSuccessMessage('')}
            className="ml-auto text-green-500 hover:text-green-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage post categories and organization
          </p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
          />
        </div>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#a4ba36] animate-spin" />
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <FolderOpen className="w-12 h-12 mb-4 text-gray-300" />
            <p className="text-lg font-medium">No categories found</p>
            <p className="text-sm mt-1">
              {searchQuery
                ? 'Try adjusting your search'
                : 'Get started by adding a new category'}
            </p>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Slug
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Posts
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedCategories.map((category) => (
                    <tr
                      key={category.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FolderOpen className="w-4 h-4 text-[#a4ba36]" />
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {category.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                          {category.slug}
                        </code>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600 max-w-xs truncate">
                        {category.description || '-'}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
                            category.postCount > 0
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          )}
                        >
                          {category.postCount} {category.postCount === 1 ? 'post' : 'posts'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(category.createdAt)}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-500 hover:text-[#a4ba36] hover:bg-[#a4ba36]/10"
                            onClick={() => openEditModal(category)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={cn(
                              'text-gray-500',
                              category.postCount > 0
                                ? 'opacity-50 cursor-not-allowed'
                                : 'hover:text-red-500 hover:bg-red-50'
                            )}
                            onClick={() =>
                              category.postCount === 0 &&
                              setDeleteModal({ isOpen: true, category })
                            }
                            disabled={category.postCount > 0}
                            title={
                              category.postCount > 0
                                ? 'Cannot delete category with posts'
                                : 'Delete category'
                            }
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-500">
                  Showing{' '}
                  <span className="font-medium">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>{' '}
                  to{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * itemsPerPage, filteredCategories.length)}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium">{filteredCategories.length}</span>{' '}
                  categories
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={cn(
                            'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                            currentPage === page
                              ? 'bg-[#a4ba36] text-white'
                              : 'text-gray-600 hover:bg-gray-100'
                          )}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="disabled:opacity-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Category Modal */}
      {formModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeFormModal}
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6 animate-in fade-in zoom-in duration-200">
            <button
              onClick={closeFormModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              disabled={isSubmitting}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                {formModal.mode === 'add' ? 'Add New Category' : 'Edit Category'}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {formModal.mode === 'add'
                  ? 'Create a new category for organizing posts'
                  : 'Update the category details'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message */}
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-600">{errorMessage}</p>
                </div>
              )}

              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g., Intellectual Property"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                />
              </div>

              {/* Slug Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Slug
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="auto-generated-from-name"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all bg-gray-50"
                />
                <p className="text-xs text-gray-500 mt-1">
                  URL-friendly identifier. Auto-generated from name.
                </p>
              </div>

              {/* Description Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Brief description of this category..."
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeFormModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {formModal.mode === 'add' ? 'Creating...' : 'Saving...'}
                    </>
                  ) : formModal.mode === 'add' ? (
                    'Create Category'
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() =>
              !isDeleting && setDeleteModal({ isOpen: false, category: null })
            }
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() =>
                !isDeleting && setDeleteModal({ isOpen: false, category: null })
              }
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
                  Delete Category
                </h3>
                <p className="text-sm text-gray-500">
                  This action cannot be undone
                </p>
              </div>
            </div>

            {deleteModal.category && deleteModal.category.postCount > 0 ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-800">
                      Cannot delete this category
                    </p>
                    <p className="text-sm text-amber-700 mt-1">
                      This category has {deleteModal.category.postCount} posts assigned to it.
                      Please reassign or delete those posts first.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to delete{' '}
                <span className="font-medium text-gray-900">
                  "{deleteModal.category?.name}"
                </span>
                ? This will permanently remove the category.
              </p>
            )}

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteModal({ isOpen: false, category: null })}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              {deleteModal.category && deleteModal.category.postCount === 0 && (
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
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
