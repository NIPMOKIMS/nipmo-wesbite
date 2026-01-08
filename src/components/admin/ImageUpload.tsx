'use client'

import React, { useCallback, useState, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Upload, X, ImageIcon, Loader2, CheckCircle } from 'lucide-react'

interface ImageUploadProps {
  onImageSelect: (file: File | null, url: string | null) => void
  accept?: string
  maxSize?: number // in MB
  currentImage?: string | null
  className?: string
  uploadEndpoint?: string
}

export default function ImageUpload({
  onImageSelect,
  accept = 'image/*',
  maxSize = 5,
  currentImage = null,
  className,
  uploadEndpoint = '/api/admin/posts/upload',
}: ImageUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImage)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadComplete, setUploadComplete] = useState(!!currentImage)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    async (file: File) => {
      setError(null)

      // Check file type
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file')
        return
      }

      // Check file size
      const maxSizeBytes = maxSize * 1024 * 1024
      if (file.size > maxSizeBytes) {
        setError(`File size exceeds ${maxSize}MB limit`)
        return
      }

      setSelectedFile(file)
      setUploadComplete(false)

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        const url = reader.result as string
        setPreviewUrl(url)
      }
      reader.readAsDataURL(file)

      // Simulate upload progress
      if (uploadEndpoint) {
        setIsUploading(true)
        setUploadProgress(0)

        const interval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 100) {
              clearInterval(interval)
              setIsUploading(false)
              setUploadComplete(true)
              // In production, this would be the actual uploaded URL
              onImageSelect(file, `/uploads/images/${file.name}`)
              return 100
            }
            return prev + 10
          })
        }, 150)
      } else {
        onImageSelect(file, null)
        setUploadComplete(true)
      }
    },
    [onImageSelect, uploadEndpoint, maxSize]
  )

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true)
    } else if (e.type === 'dragleave') {
      setIsDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragActive(false)

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0])
      }
    },
    [handleFile]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      e.preventDefault()
      if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0])
      }
    },
    [handleFile]
  )

  const handleRemove = useCallback(() => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setUploadProgress(0)
    setUploadComplete(false)
    setError(null)
    onImageSelect(null, null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [onImageSelect])

  const handleClick = () => {
    inputRef.current?.click()
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className={cn('w-full', className)}>
      {!previewUrl ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
          className={cn(
            'relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-200',
            isDragActive
              ? 'border-[#a4ba36] bg-[#a4ba36]/10'
              : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400'
          )}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <div
              className={cn(
                'w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors',
                isDragActive ? 'bg-[#a4ba36]/20' : 'bg-gray-100'
              )}
            >
              <Upload
                className={cn(
                  'w-8 h-8 transition-colors',
                  isDragActive ? 'text-[#a4ba36]' : 'text-gray-400'
                )}
              />
            </div>
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold text-[#a4ba36]">Click to upload</span> or
              drag and drop
            </p>
            <p className="text-xs text-gray-400">
              PNG, JPG, GIF, WebP (Max {maxSize}MB)
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={accept}
            onChange={handleChange}
          />
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden border border-gray-200">
          {/* Image Preview */}
          <div className="relative aspect-video bg-gray-100">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-full object-cover"
            />

            {/* Upload Progress Overlay */}
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 text-white animate-spin mb-3" />
                <div className="w-3/4 h-2 bg-white/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#a4ba36] transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <span className="text-white text-sm mt-2">{uploadProgress}%</span>
              </div>
            )}

            {/* Remove Button */}
            {!isUploading && (
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* File Info */}
          <div className="p-3 bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <ImageIcon className="w-5 h-5 text-[#a4ba36]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {selectedFile?.name || 'Uploaded image'}
                </p>
                <p className="text-xs text-gray-500">
                  {selectedFile ? formatFileSize(selectedFile.size) : 'Featured image'}
                </p>
              </div>
              {uploadComplete && (
                <div className="flex items-center gap-1 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-xs font-medium">Uploaded</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
          <X className="w-4 h-4" />
          {error}
        </p>
      )}
    </div>
  )
}
