"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface ResourceCardProps {
  name: string
  description?: string | null
  publicationDate?: string | null
  filePath?: string | null
  fileName?: string | null
  fileSize?: number | null
}

// File type icons based on file extension
function getFileIcon(fileName: string | null | undefined) {
  if (!fileName) {
    return (
      <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
      </svg>
    )
  }

  const ext = fileName.split('.').pop()?.toLowerCase()

  switch (ext) {
    case 'pdf':
      return (
        <svg className="w-12 h-12 text-red-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      )
    case 'doc':
    case 'docx':
      return (
        <svg className="w-12 h-12 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      )
    case 'xls':
    case 'xlsx':
      return (
        <svg className="w-12 h-12 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      )
    case 'ppt':
    case 'pptx':
      return (
        <svg className="w-12 h-12 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      )
    default:
      return (
        <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
        </svg>
      )
  }
}

// Get file type label
function getFileTypeLabel(fileName: string | null | undefined) {
  if (!fileName) return 'Document'

  const ext = fileName.split('.').pop()?.toUpperCase()
  return ext || 'Document'
}

// Format file size
function formatFileSize(bytes: number | null | undefined) {
  if (!bytes) return null

  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Format date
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

export default function ResourceCard({
  name,
  description,
  publicationDate,
  filePath,
  fileName,
  fileSize
}: ResourceCardProps) {
  const formattedDate = formatDate(publicationDate)
  const formattedSize = formatFileSize(fileSize)
  const fileTypeLabel = getFileTypeLabel(fileName)

  return (
    <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 h-full flex flex-col overflow-hidden group">
      {/* Top Section - File Icon */}
      <div className="relative h-40 w-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="transform group-hover:scale-110 transition-transform duration-200">
          {getFileIcon(fileName)}
        </div>
        {/* File type badge */}
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#a4ba36] text-white">
            {fileTypeLabel}
          </span>
        </div>
      </div>

      {/* Bottom Section - Content */}
      <CardContent className="p-4 flex flex-col flex-1">
        {/* Date */}
        {formattedDate && (
          <p className="text-xs text-gray-500 mb-1">{formattedDate}</p>
        )}

        {/* Document Name */}
        <h3 className="text-sm font-semibold text-[#a4ba36] leading-tight mb-2 line-clamp-3 group-hover:text-[#94a632] transition-colors">
          {name}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-xs text-gray-600 leading-relaxed mb-3 flex-1 line-clamp-3">
            {description}
          </p>
        )}

        {/* File size */}
        {formattedSize && (
          <p className="text-xs text-gray-400 mb-3">
            Size: {formattedSize}
          </p>
        )}

        {/* Download Button */}
        <div className="mt-auto">
          {filePath ? (
            <a
              href={filePath}
              target="_blank"
              rel="noopener noreferrer"
              download={fileName || undefined}
            >
              <Button className="bg-[#a4ba36] hover:bg-[#94a632] text-white px-4 py-2 text-sm w-full">
                Download
                <svg className="ml-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Button>
            </a>
          ) : (
            <Button className="bg-gray-400 text-white px-4 py-2 text-sm w-full cursor-not-allowed" disabled>
              Coming Soon
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
