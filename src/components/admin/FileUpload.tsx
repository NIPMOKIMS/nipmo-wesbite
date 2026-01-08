'use client'

import React, { useCallback, useState, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Upload, X, FileText, Loader2, CheckCircle } from 'lucide-react'

interface FileUploadProps {
  onFileSelect: (file: File | null) => void
  accept?: string
  maxSize?: number // in MB
  currentFile?: { name: string; url: string } | null
  className?: string
  uploadEndpoint?: string
  onUploadComplete?: (url: string) => void
}

export default function FileUpload({
  onFileSelect,
  accept = '.pdf,.doc,.docx,.xls,.xlsx',
  maxSize = 10,
  currentFile = null,
  className,
  uploadEndpoint = '/api/admin/resources/upload',
  onUploadComplete,
}: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadComplete, setUploadComplete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleFile = useCallback(
    async (file: File) => {
      // Validate file
      setError(null)

      // Check file size
      const maxSizeBytes = maxSize * 1024 * 1024
      if (file.size > maxSizeBytes) {
        setError(`File size exceeds ${maxSize}MB limit`)
        return
      }

      // Check file type
      const acceptedTypes = accept.split(',').map((t) => t.trim().toLowerCase())
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
      const isValidType = acceptedTypes.some(
        (type) => type === fileExtension || type === file.type || type === '*'
      )

      if (!isValidType) {
        setError(`File type not accepted. Allowed types: ${accept}`)
        return
      }

      setSelectedFile(file)
      onFileSelect(file)
      setUploadComplete(false)

      // Simulate upload progress
      if (uploadEndpoint) {
        setIsUploading(true)
        setUploadProgress(0)

        // Simulate upload with progress
        const interval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 100) {
              clearInterval(interval)
              setIsUploading(false)
              setUploadComplete(true)
              if (onUploadComplete) {
                onUploadComplete(`/uploads/${file.name}`)
              }
              return 100
            }
            return prev + 10
          })
        }, 200)
      }
    },
    [onFileSelect, uploadEndpoint, onUploadComplete, maxSize, accept]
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
    setUploadProgress(0)
    setUploadComplete(false)
    setError(null)
    onFileSelect(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [onFileSelect])

  const handleClick = () => {
    inputRef.current?.click()
  }

  const displayFile = selectedFile || currentFile

  return (
    <div className={cn('w-full', className)}>
      {!displayFile ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
          className={cn(
            'relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-200',
            isDragActive
              ? 'border-[#a4ba36] bg-[#a4ba36]/10'
              : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400'
          )}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload
              className={cn(
                'w-10 h-10 mb-3 transition-colors',
                isDragActive ? 'text-[#a4ba36]' : 'text-gray-400'
              )}
            />
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold text-[#a4ba36]">Click to upload</span> or
              drag and drop
            </p>
            <p className="text-xs text-gray-400">
              {accept.replace(/\./g, '').toUpperCase()} (Max {maxSize}MB)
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
        <div className="relative flex items-center gap-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-[#a4ba36]" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {selectedFile?.name || currentFile?.name}
            </p>
            <p className="text-xs text-gray-500">
              {selectedFile ? formatFileSize(selectedFile.size) : 'Uploaded file'}
            </p>

            {isUploading && (
              <div className="mt-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#a4ba36] transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-10">{uploadProgress}%</span>
                </div>
              </div>
            )}

            {uploadComplete && (
              <div className="flex items-center gap-1 mt-1 text-xs text-green-600">
                <CheckCircle className="w-3 h-3" />
                <span>Upload complete</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isUploading ? (
              <Loader2 className="w-5 h-5 text-[#a4ba36] animate-spin" />
            ) : (
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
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
