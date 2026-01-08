'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileText,
  AlertTriangle,
  X,
  Loader2,
  Filter,
  Eye,
} from 'lucide-react'

interface Post {
  id: string
  title: string
  slug: string
  category: string
  author: string
  date: string
  views: number
  status: 'Published' | 'Draft'
  featuredImage?: string
}

const categories = [
  'All',
  'DSTI/ NIPMO news',
  'OTT Publications & Articles',
  'In the media',
]

const statusOptions = ['All', 'Published', 'Draft']

// Mock data for demonstration
const mockPosts: Post[] = [
  {
    id: '1',
    title: 'Celebrating National IP Month: South Africa\'s Innovation Journey',
    slug: 'celebrating-national-ip-month',
    category: 'DSTI/ NIPMO news',
    author: 'By NIPMO',
    date: '2024-04-26',
    views: 1250,
    status: 'Published',
    featuredImage: 'https://ext.same-assets.com/4026891959/4105253294.png',
  },
  {
    id: '2',
    title: 'Technology Transfer Best Practices for Research Institutions',
    slug: 'technology-transfer-best-practices',
    category: 'OTT Publications & Articles',
    author: 'By Dr. Sarah Chen',
    date: '2024-04-20',
    views: 890,
    status: 'Published',
  },
  {
    id: '3',
    title: 'NIPMO Quarterly Newsletter - Q1 2024',
    slug: 'nipmo-quarterly-newsletter-q1-2024',
    category: 'DSTI/ NIPMO news',
    author: 'By NIPMO',
    date: '2024-04-15',
    views: 2340,
    status: 'Published',
  },
  {
    id: '4',
    title: 'Understanding Patent Applications: A Comprehensive Guide',
    slug: 'understanding-patent-applications',
    category: 'OTT Publications & Articles',
    author: 'By Patent Office',
    date: '2024-04-10',
    views: 567,
    status: 'Draft',
  },
  {
    id: '5',
    title: 'South African Universities Lead in Innovation',
    slug: 'south-african-universities-innovation',
    category: 'In the media',
    author: 'By Business Day',
    date: '2024-04-05',
    views: 1890,
    status: 'Published',
  },
  {
    id: '6',
    title: 'Intellectual Property Rights and SMEs',
    slug: 'intellectual-property-rights-smes',
    category: 'OTT Publications & Articles',
    author: 'By NIPMO',
    date: '2024-03-28',
    views: 432,
    status: 'Draft',
  },
  {
    id: '7',
    title: 'Annual IP Report 2023: Key Findings',
    slug: 'annual-ip-report-2023',
    category: 'DSTI/ NIPMO news',
    author: 'By NIPMO',
    date: '2024-03-20',
    views: 3456,
    status: 'Published',
  },
  {
    id: '8',
    title: 'Workshop: Commercializing Research Outputs',
    slug: 'workshop-commercializing-research',
    category: 'DSTI/ NIPMO news',
    author: 'By Events Team',
    date: '2024-03-15',
    views: 789,
    status: 'Published',
  },
  {
    id: '9',
    title: 'Trademark Registration Process Simplified',
    slug: 'trademark-registration-simplified',
    category: 'OTT Publications & Articles',
    author: 'By Legal Team',
    date: '2024-03-10',
    views: 1234,
    status: 'Published',
  },
  {
    id: '10',
    title: 'NIPMO Partners with International IP Organizations',
    slug: 'nipmo-international-partnerships',
    category: 'In the media',
    author: 'By Reuters',
    date: '2024-03-05',
    views: 2567,
    status: 'Published',
  },
]

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    post: Post | null
  }>({ isOpen: false, post: null })
  const [isDeleting, setIsDeleting] = useState(false)

  const itemsPerPage = 8

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    setLoading(true)
    try {
      // In production, this would be: const res = await fetch('/api/admin/posts')
      // Simulating API call
      await new Promise((resolve) => setTimeout(resolve, 500))
      setPosts(mockPosts)
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch = post.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
      const matchesCategory =
        categoryFilter === 'All' || post.category === categoryFilter
      const matchesStatus =
        statusFilter === 'All' || post.status === statusFilter
      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [posts, searchQuery, categoryFilter, statusFilter])

  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredPosts.slice(start, start + itemsPerPage)
  }, [filteredPosts, currentPage])

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage)

  const handleDelete = async () => {
    if (!deleteModal.post) return

    setIsDeleting(true)
    try {
      // In production: await fetch(`/api/admin/posts/${deleteModal.post.id}`, { method: 'DELETE' })
      await new Promise((resolve) => setTimeout(resolve, 500))
      setPosts((prev) => prev.filter((p) => p.id !== deleteModal.post?.id))
      setDeleteModal({ isOpen: false, post: null })
    } catch (error) {
      console.error('Error deleting post:', error)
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

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`
    }
    return views.toString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Posts</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create and manage blog posts and articles
          </p>
        </div>
        <Link href="/admin/posts/new">
          <Button className="bg-[#a4ba36] hover:bg-[#93a730] text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add Post
          </Button>
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none bg-white min-w-[200px]"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'All' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none bg-white min-w-[140px]"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Status' : status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#a4ba36] animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <FileText className="w-12 h-12 mb-4 text-gray-300" />
            <p className="text-lg font-medium">No posts found</p>
            <p className="text-sm mt-1">
              {searchQuery || categoryFilter !== 'All' || statusFilter !== 'All'
                ? 'Try adjusting your filters'
                : 'Get started by creating a new post'}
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
                      Title
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Author
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedPosts.map((post) => (
                    <tr
                      key={post.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {post.featuredImage ? (
                              <img
                                src={post.featuredImage}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <FileText className="w-5 h-5 text-[#a4ba36]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate max-w-[250px]">
                              {post.title}
                            </p>
                            <p className="text-xs text-gray-400 truncate max-w-[250px]">
                              /{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          {post.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600 whitespace-nowrap">
                        {post.author}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(post.date)}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-sm text-gray-600">
                          <Eye className="w-4 h-4 text-gray-400" />
                          {formatViews(post.views)}
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
                            post.status === 'Published'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          )}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/posts/${post.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-500 hover:text-[#a4ba36] hover:bg-[#a4ba36]/10"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-500 hover:text-red-500 hover:bg-red-50"
                            onClick={() => setDeleteModal({ isOpen: true, post })}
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
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">
                Showing{' '}
                <span className="font-medium">
                  {(currentPage - 1) * itemsPerPage + 1}
                </span>{' '}
                to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, filteredPosts.length)}
                </span>{' '}
                of <span className="font-medium">{filteredPosts.length}</span>{' '}
                posts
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
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() =>
              !isDeleting && setDeleteModal({ isOpen: false, post: null })
            }
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() =>
                !isDeleting && setDeleteModal({ isOpen: false, post: null })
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
                "{deleteModal.post?.title}"
              </span>
              ? This will permanently remove the post and all associated data.
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteModal({ isOpen: false, post: null })}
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
