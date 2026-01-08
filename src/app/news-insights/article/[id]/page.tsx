"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Header from "@/components/Header"
import ResourcePageFooter from "@/components/ResourcePageFooter"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface Post {
  id: string
  title: string
  slug: string
  content: string | null
  excerpt: string | null
  featuredImage: string | null
  authorName: string | null
  readTime: number | null
  metaDescription: string | null
  views: number
  publicationDate: string | null
  createdAt: string
  updatedAt: string
  category: {
    id: string
    name: string
    slug: string
  } | null
}

interface RelatedPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  featuredImage: string | null
  publicationDate: string | null
  createdAt: string
}

interface ArticleResponse {
  post: Post
  relatedPosts: RelatedPost[]
}

// Format date helper
function formatDate(dateString: string | null | undefined) {
  if (!dateString) return null

  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  } catch {
    return dateString
  }
}

// Article skeleton loader
function ArticleSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Hero skeleton */}
      <div className="h-64 lg:h-96 bg-gray-200 mb-8" />

      {/* Content skeleton */}
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
        <div className="flex gap-4 mb-6">
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="h-4 bg-gray-200 rounded w-32" />
          <div className="h-4 bg-gray-200 rounded w-20" />
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-4/5" />
        </div>
      </div>
    </div>
  )
}

export default function ArticlePage() {
  const params = useParams()
  const slug = params?.id as string

  const [post, setPost] = useState<Post | null>(null)
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchArticle() {
      if (!slug) return

      try {
        setIsLoading(true)
        setError(null)

        const response = await fetch(`/api/posts/${slug}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Article not found')
          }
          throw new Error('Failed to fetch article')
        }

        const data: ArticleResponse = await response.json()
        setPost(data.post)
        setRelatedPosts(data.relatedPosts)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setIsLoading(false)
      }
    }

    fetchArticle()
  }, [slug])

  // Social share functions
  const shareOnTwitter = () => {
    if (!post) return
    const text = encodeURIComponent(post.title)
    const url = encodeURIComponent(window.location.href)
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank')
  }

  const shareOnFacebook = () => {
    const url = encodeURIComponent(window.location.href)
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank')
  }

  const shareOnLinkedIn = () => {
    if (!post) return
    const url = encodeURIComponent(window.location.href)
    const title = encodeURIComponent(post.title)
    window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${title}`, '_blank')
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = window.location.href
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      alert('Link copied to clipboard!')
    }
  }

  const displayDate = post ? formatDate(post.publicationDate || post.createdAt) : null
  const imageUrl = post?.featuredImage || "https://ext.same-assets.com/4026891959/1746930974.jpeg"

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Loading State */}
      {isLoading && <ArticleSkeleton />}

      {/* Error State */}
      {error && (
        <div className="py-20">
          <div className="container mx-auto px-4 text-center">
            <svg className="mx-auto h-16 w-16 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{error}</h1>
            <p className="text-gray-500 mb-6">The article you're looking for might have been removed or doesn't exist.</p>
            <Link href="/news-insights">
              <Button className="bg-[#a4ba36] hover:bg-[#94a632] text-white">
                ← Back to News & Insights
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Article Content */}
      {!isLoading && !error && post && (
        <>
          {/* Hero Image */}
          <section className="relative h-64 lg:h-96 xl:h-[500px] bg-gray-900">
            <img
              src={imageUrl}
              alt={post.title}
              className="w-full h-full object-cover"
              crossOrigin="anonymous"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

            {/* Category Badge on Image */}
            {post.category && (
              <div className="absolute top-6 left-6">
                <Link href={`/news-insights/${post.category.slug}`}>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-[#a4ba36] text-white hover:bg-[#94a632] transition-colors">
                    {post.category.name}
                  </span>
                </Link>
              </div>
            )}
          </section>

          {/* Article Meta & Content */}
          <article className="py-8 lg:py-12">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                {/* Back Link */}
                <Link href="/news-insights" className="inline-flex items-center gap-2 text-[#a4ba36] hover:text-[#94a632] text-sm font-medium mb-6">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to News & Insights
                </Link>

                {/* Title */}
                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 leading-tight mb-6">
                  {post.title}
                </h1>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 pb-8 border-b border-gray-200">
                  {post.authorName && (
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="font-medium text-gray-700">{post.authorName}</span>
                    </div>
                  )}

                  {displayDate && (
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{displayDate}</span>
                    </div>
                  )}

                  {post.readTime && (
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{post.readTime} min read</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>{post.views.toLocaleString()} views</span>
                  </div>
                </div>

                {/* Article Content */}
                {post.content ? (
                  <div
                    className="prose prose-lg max-w-none
                      prose-headings:text-gray-900 prose-headings:font-bold
                      prose-p:text-gray-700 prose-p:leading-relaxed
                      prose-a:text-[#a4ba36] prose-a:no-underline hover:prose-a:underline
                      prose-strong:text-gray-900
                      prose-ul:text-gray-700 prose-ol:text-gray-700
                      prose-li:marker:text-[#a4ba36]
                      prose-blockquote:border-l-[#a4ba36] prose-blockquote:bg-gray-50 prose-blockquote:py-2 prose-blockquote:px-4
                      prose-img:rounded-lg prose-img:shadow-md
                      prose-hr:border-gray-200
                    "
                    dangerouslySetInnerHTML={{ __html: post.content }}
                  />
                ) : post.excerpt ? (
                  <p className="text-lg text-gray-700 leading-relaxed">
                    {post.excerpt}
                  </p>
                ) : (
                  <p className="text-gray-500 italic">No content available for this article.</p>
                )}

                {/* Social Share */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Share this article</h3>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={shareOnTwitter}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                      Share on X
                    </button>

                    <button
                      onClick={shareOnFacebook}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#1877F2] text-white rounded-lg hover:bg-[#166FE5] transition-colors text-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                      Share on Facebook
                    </button>

                    <button
                      onClick={shareOnLinkedIn}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#0A66C2] text-white rounded-lg hover:bg-[#004182] transition-colors text-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                      Share on LinkedIn
                    </button>

                    <button
                      onClick={copyLink}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                      Copy Link
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="py-12 lg:py-16 bg-gray-50">
              <div className="container mx-auto px-4">
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-8 text-center">
                  Related Articles
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  {relatedPosts.map((relatedPost) => (
                    <Link
                      key={relatedPost.id}
                      href={`/news-insights/article/${relatedPost.slug}`}
                      className="group"
                    >
                      <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
                        <div className="relative h-40 overflow-hidden">
                          <img
                            src={relatedPost.featuredImage || "https://ext.same-assets.com/4026891959/1746930974.jpeg"}
                            alt={relatedPost.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            crossOrigin="anonymous"
                          />
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                          <p className="text-xs text-gray-500 mb-2">
                            {formatDate(relatedPost.publicationDate || relatedPost.createdAt)}
                          </p>
                          <h3 className="font-semibold text-gray-900 group-hover:text-[#a4ba36] transition-colors line-clamp-2 flex-1">
                            {relatedPost.title}
                          </h3>
                          {relatedPost.excerpt && (
                            <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                              {relatedPost.excerpt}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <ResourcePageFooter />
    </div>
  )
}
