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
} from 'lucide-react'

interface Resource {
  id: string
  name: string
  type: string
  status: 'Published' | 'Draft'
  date: string
  fileUrl?: string
}

const resourceTypes = [
  'All',
  'Guidelines',
  'Practice Notes',
  'Interpretation Notes',
  'Newsletters',
  'Announcements',
  'Legislation',
]

const statusOptions = ['All', 'Published', 'Draft']

// Mock data for demonstration
const mockResources: Resource[] = [
  {
    id: '1',
    name: 'IP Guidelines 2024',
    type: 'Guidelines',
    status: 'Published',
    date: '2024-01-15',
  },
  {
    id: '2',
    name: 'Practice Note on Patent Applications',
    type: 'Practice Notes',
    status: 'Published',
    date: '2024-01-10',
  },
  {
    id: '3',
    name: 'Newsletter Q1 2024',
    type: 'Newsletters',
    status: 'Draft',
    date: '2024-01-08',
  },
  {
    id: '4',
    name: 'Interpretation Note - Trademark Classification',
    type: 'Interpretation Notes',
    status: 'Published',
    date: '2024-01-05',
  },
  {
    id: '5',
    name: 'System Maintenance Announcement',
    type: 'Announcements',
    status: 'Published',
    date: '2024-01-03',
  },
  {
    id: '6',
    name: 'IP Act Amendment 2024',
    type: 'Legislation',
    status: 'Draft',
    date: '2024-01-01',
  },
  {
    id: '7',
    name: 'Guidelines for Research Institutions',
    type: 'Guidelines',
    status: 'Published',
    date: '2023-12-20',
  },
  {
    id: '8',
    name: 'Practice Note on Design Applications',
    type: 'Practice Notes',
    status: 'Published',
    date: '2023-12-15',
  },
  {
    id: '9',
    name: 'Newsletter Q4 2023',
    type: 'Newsletters',
    status: 'Published',
    date: '2023-12-10',
  },
  {
    id: '10',
    name: 'Holiday Schedule Announcement',
    type: 'Announcements',
    status: 'Published',
    date: '2023-12-01',
  },
]

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    resource: Resource | null
  }>({ isOpen: false, resource: null })
  const [isDeleting, setIsDeleting] = useState(false)

  const itemsPerPage = 8

  useEffect(() => {
    fetchResources()
  }, [])

  const fetchResources = async () => {
    setLoading(true)
    try {
      // In production, this would be: const res = await fetch('/api/admin/resources')
      // Simulating API call
      await new Promise((resolve) => setTimeout(resolve, 500))
      setResources(mockResources)
    } catch (error) {
      console.error('Error fetching resources:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesSearch = resource.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
      const matchesType = typeFilter === 'All' || resource.type === typeFilter
      const matchesStatus =
        statusFilter === 'All' || resource.status === statusFilter
      return matchesSearch && matchesType && matchesStatus
    })
  }, [resources, searchQuery, typeFilter, statusFilter])

  const paginatedResources = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredResources.slice(start, start + itemsPerPage)
  }, [filteredResources, currentPage])

  const totalPages = Math.ceil(filteredResources.length / itemsPerPage)

  const handleDelete = async () => {
    if (!deleteModal.resource) return

    setIsDeleting(true)
    try {
      // In production: await fetch(`/api/admin/resources/${deleteModal.resource.id}`, { method: 'DELETE' })
      await new Promise((resolve) => setTimeout(resolve, 500))
      setResources((prev) =>
        prev.filter((r) => r.id !== deleteModal.resource?.id)
      )
      setDeleteModal({ isOpen: false, resource: null })
    } catch (error) {
      console.error('Error deleting resource:', error)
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resources</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage guidelines, practice notes, and other resources
          </p>
        </div>
        <Link href="/admin/resources/new">
          <Button className="bg-[#a4ba36] hover:bg-[#93a730] text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add Resource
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
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none bg-white min-w-[180px]"
            >
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Types' : type}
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

      {/* Resources Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#a4ba36] animate-spin" />
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <FileText className="w-12 h-12 mb-4 text-gray-300" />
            <p className="text-lg font-medium">No resources found</p>
            <p className="text-sm mt-1">
              {searchQuery || typeFilter !== 'All' || statusFilter !== 'All'
                ? 'Try adjusting your filters'
                : 'Get started by adding a new resource'}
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
                      Date
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Type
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
                  {paginatedResources.map((resource) => (
                    <tr
                      key={resource.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6 text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(resource.date)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="w-4 h-4 text-[#a4ba36]" />
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {resource.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600 whitespace-nowrap">
                        {resource.type}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
                            resource.status === 'Published'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          )}
                        >
                          {resource.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/resources/${resource.id}`}>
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
                            onClick={() =>
                              setDeleteModal({ isOpen: true, resource })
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
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">
                Showing{' '}
                <span className="font-medium">
                  {(currentPage - 1) * itemsPerPage + 1}
                </span>{' '}
                to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, filteredResources.length)}
                </span>{' '}
                of{' '}
                <span className="font-medium">{filteredResources.length}</span>{' '}
                resources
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
              !isDeleting && setDeleteModal({ isOpen: false, resource: null })
            }
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() =>
                !isDeleting && setDeleteModal({ isOpen: false, resource: null })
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
                "{deleteModal.resource?.name}"
              </span>
              ? This will permanently remove the resource and any associated
              files.
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  setDeleteModal({ isOpen: false, resource: null })
                }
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
