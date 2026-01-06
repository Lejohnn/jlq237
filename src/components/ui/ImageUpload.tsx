'use client'

import { useState, useRef } from 'react'
import { Button } from './Button'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

interface ImageUploadProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  maxImages?: number
  className?: string
}

export function ImageUpload({ images, onImagesChange, maxImages = 5, className = '' }: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return

    const newImages: string[] = []
    const remainingSlots = maxImages - images.length

    Array.from(files).slice(0, remainingSlots).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const result = e.target?.result as string
          newImages.push(result)
          
          if (newImages.length === Math.min(files.length, remainingSlots)) {
            onImagesChange([...images, ...newImages])
          }
        }
        reader.readAsDataURL(file)
      }
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    onImagesChange(newImages)
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={className}>
      {/* Zone de drop */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isDragOver
            ? 'border-[#81ae45] bg-green-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />

        {images.length === 0 ? (
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <Upload className="w-6 h-6 text-gray-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                Glissez-déposez vos images ici
              </p>
              <p className="text-sm text-gray-500">
                ou{' '}
                <button
                  type="button"
                  onClick={openFileDialog}
                  className="text-[#81ae45] hover:text-[#6d9438] font-medium"
                >
                  parcourez vos fichiers
                </button>
              </p>
              <p className="text-xs text-gray-400 mt-2">
                PNG, JPG, JPEG jusqu'à {maxImages} images
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {images.map((image, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={image}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {index === 0 && (
                    <div className="absolute bottom-2 left-2 bg-[#81ae45] text-white text-xs px-2 py-1 rounded">
                      Image principale
                    </div>
                  )}
                </div>
              ))}
            </div>

            {images.length < maxImages && (
              <div className="text-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={openFileDialog}
                  className="inline-flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Ajouter plus d'images ({images.length}/{maxImages})
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {images.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          <p>• La première image sera utilisée comme image principale</p>
          <p>• Vous pouvez réorganiser en supprimant et réajoutant les images</p>
        </div>
      )}
    </div>
  )
}










