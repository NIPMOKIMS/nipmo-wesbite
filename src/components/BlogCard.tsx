"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface BlogCardProps {
  id: string
  slug: string
  title: string
  excerpt: string | null
  featuredImage: string | null
  category: {
    id: string
    name: string
    slug: string
  } | null
  authorName: string | null
  publicationDate: string | null
  createdAt: string
  readTime: number | null
  views: number
}

// Format date helper
function formatDate(dateString: string | null | undefined) {
  if (!dateString) return null

  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  } catch {
    return dateString
  }
}

// Truncate text to specified length
function truncateText(text: string | null, maxLength: number = 150): string {
  if (!text) return ""
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + "..."
}

export default function BlogCard({
  id,
  slug,
  title,
  excerpt,
  featuredImage,
  category,
  authorName,
  publicationDate,
  createdAt,
  readTime,
  views
}: BlogCardProps) {
  const displayDate = formatDate(publicationDate || createdAt)
  const displayExcerpt = truncateText(excerpt, 150)

  // Default placeholder image if no featured image
  const imageUrl = featuredImage || "https://ext.same-assets.com/4026891959/1746930974.jpeg"

  return (
    <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 h-full flex flex-col overflow-hidden group">
      {/* Image Section */}
      <div className="relative h-48 w-full overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          crossOrigin="anonymous"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Category Badge */}
        {category && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#a4ba36] text-white shadow-sm">
              {category.name}
            </span>
          </div>
        )}

        {/* Date & Read Time Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          {displayDate && (
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {displayDate}
            </span>
          )}
          {readTime && (
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {readTime} min read
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <CardContent className="p-4 flex flex-col flex-1">
        {/* Title */}
        <Link href={`/news-insights/article/${slug}`}>
          <h3 className="text-lg font-semibold text-gray-900 leading-tight mb-2 line-clamp-2 group-hover:text-[#a4ba36] transition-colors cursor-pointer">
            {title}
          </h3>
        </Link>

        {/* Excerpt */}
        {displayExcerpt && (
          <p className="text-sm text-gray-600 leading-relaxed mb-4 flex-1 line-clamp-3">
            {displayExcerpt}
          </p>
        )}

        {/* Author & Views */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          {authorName && (
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {authorName}
            </span>
          )}
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {views.toLocaleString()} views
          </span>
        </div>

        {/* Read More Button */}
        <div className="mt-auto">
          <Link href={`/news-insights/article/${slug}`}>
            <Button className="bg-[#a4ba36] hover:bg-[#94a632] text-white px-4 py-2 text-sm w-full">
              Read More
              <svg className="ml-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

// Skeleton loader for blog cards
export function BlogCardSkeleton() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden animate-pulse">
      <div className="h-48 bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
        <div className="flex justify-between">
          <div className="h-3 bg-gray-200 rounded w-1/4" />
          <div className="h-3 bg-gray-200 rounded w-1/4" />
        </div>
        <div className="h-10 bg-gray-200 rounded w-full mt-4" />
      </div>
    </div>
  )
}
