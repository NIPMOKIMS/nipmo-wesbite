"use client"

import { Input } from "@/components/ui/input"
import { useState, useEffect, useMemo } from "react"
import Header from "@/components/Header"
import ResourceCard from "@/components/ResourceCard"
import ResourcePageFooter from "@/components/ResourcePageFooter"

interface Resource {
  id: number
  type: string
  name: string
  description: string | null
  file_path: string | null
  file_name: string | null
  file_size: number | null
  publication_date: string | null
}

interface ApiResponse {
  resources: Resource[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function InterpretationNotes() {
  const [searchQuery, setSearchQuery] = useState("")
  const [resources, setResources] = useState<Resource[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch resources from API
  useEffect(() => {
    async function fetchResources() {
      try {
        setIsLoading(true)
        setError(null)
        const response = await fetch('/api/resources?type=interpretation-notes&limit=100')

        if (!response.ok) {
          throw new Error('Failed to fetch interpretation notes')
        }

        const data: ApiResponse = await response.json()
        setResources(data.resources)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setIsLoading(false)
      }
    }

    fetchResources()
  }, [])

  // Filter resources based on search query
  const filteredResources = useMemo(() => {
    if (!searchQuery) return resources

    return resources.filter(resource =>
      resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (resource.description && resource.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )
  }, [searchQuery, resources])

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Interpretation Notes Content */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Header and Search */}
            <div className="mb-12">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Interpretation Notes
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Access our interpretation notes providing clarity on intellectual property regulations and legislation.
              </p>

              {/* Search Bar */}
              <div className="relative max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <Input
                  type="text"
                  placeholder="Search interpretation notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#a4ba36] focus:border-[#a4ba36] w-full"
                />
              </div>

              {/* Results Count */}
              {!isLoading && !error && (
                <p className="mt-4 text-sm text-gray-500">
                  {filteredResources.length} of {resources.length} interpretation notes found
                </p>
              )}
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-lg overflow-hidden animate-pulse">
                    <div className="h-40 bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-full" />
                      <div className="h-10 bg-gray-200 rounded w-full mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-16">
                <svg className="mx-auto h-16 w-16 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load interpretation notes</h3>
                <p className="text-gray-500 mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="text-[#a4ba36] hover:text-[#94a632] font-medium"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Interpretation Notes Grid */}
            {!isLoading && !error && filteredResources.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredResources.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    name={resource.name}
                    description={resource.description}
                    publicationDate={resource.publication_date}
                    filePath={resource.file_path}
                    fileName={resource.file_name}
                    fileSize={resource.file_size}
                  />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && filteredResources.length === 0 && (
              <div className="text-center py-16">
                <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No interpretation notes found</h3>
                <p className="text-gray-500">
                  {searchQuery
                    ? "Try adjusting your search query to find what you're looking for."
                    : "No interpretation notes have been published yet. Check back later."}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <ResourcePageFooter />
    </div>
  )
}
