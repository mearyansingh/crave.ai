'use client'

import { Camera, ImageIcon, Upload, X } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { RingLoader } from 'react-spinners'
import { Button } from './ui/button'

export default function ImageUploader({ loading, onImageSelect }: { loading: boolean, onImageSelect: (file: File | null) => void }) {

  const [previewImg, setPreviewImg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setPreviewImg(reader.result);
      } else if (reader.result instanceof ArrayBuffer) {
        // Handle ArrayBuffer by converting to Base64 Data URL, assuming 'file' is in scope.
        const binary = new Uint8Array(reader.result);
        const base64 = btoa(String.fromCharCode(...binary));
        setPreviewImg(`data:${file.type};base64,${base64}`);
      } else {
        setPreviewImg(null);
      }
    };
    reader.readAsDataURL(file);

    // Pass file to parent
    onImageSelect(file);
  }, [onImageSelect])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.webp']
    },
    maxFiles: 1,
    maxSize: 10485760, // 10mb
    noClick: true,
    noKeyboard: true,
    multiple: false,
    // disabled: loading,
  })

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onDrop([file]);
    }
  };

  const clearImage = () => {
    setPreviewImg(null);
    onImageSelect(null); // Removed call as onImageSelect expects File, not null
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  //Review mode
  if (previewImg) {
    return (
      <div className="relative w-full aspect-video bg-stone-100 rounded-2xl overflow-hidden border-2 border-stone-200">
        <Image
          src={previewImg}
          alt="Pantry preview"
          fill
          className="object-cover"
        />
        {!loading && (
          <button
            onClick={clearImage}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
          >
            <X className="w-5 h-5 text-stone-700" />
          </button>
        )}
        {loading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <RingLoader color="white" />
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <div
        {...getRootProps()}
        className={`relative w-full aspect-square border-2 border-dashed rounded-2xl transition-all cursor-pointer ${isDragActive
          ? "border-lime-600 bg-lime-50 scale-[1.02]"
          : "border-stone-300 bg-stone-50 hover:border-lime-400 hover:bg-lime-50/50"
          }`}
      >
        <input {...getInputProps()} />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
          {/* Icon */}
          <div
            className={`p-4 rounded-full transition-all ${isDragActive ? "bg-lime-600 scale-110" : "bg-lime-100"
              }`}
          >
            {isDragActive ? (
              <ImageIcon className="w-8 h-8 text-white" />
            ) : (
              <Camera className="w-8 h-8 text-lime-600" />
            )}
          </div>

          {/* Text */}
          <div>
            <h3 className="text-xl font-bold text-stone-900 mb-2">
              {isDragActive ? "Drop your image here" : "Scan Your Pantry"}
            </h3>
            <p className="text-stone-600 text-sm max-w-sm">
              {isDragActive
                ? "Release to upload"
                : "Take a photo or drag & drop an image of your fridge/pantry"}
            </p>
          </div>

          {/* Buttons */}
          {!isDragActive && (
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Camera/File Button - Works on both mobile & desktop */}
              <Button
                type="button"
                variant="default"
                // disabled={loading}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="hover:bg-lime-700 text-white gap-2"
              >
                <Camera className="w-4 h-4" />
                Take Photo
              </Button>

              {/* Upload Button - Opens file browser */}
              <Button
                type="button"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  open();
                }}
                className="border-lime-200 text-lime-700 bg-white hover:bg-lime-50 gap-2"
              >
                <Upload className="w-4 h-4" />
                Browse Files
              </Button>
            </div>
          )}

          {/* Helper Text */}
          <p className="text-xs text-stone-400">
            Supports JPG, PNG, WebP • Max 10MB
          </p>
        </div>
      </div>

      {/* Hidden file input with capture attribute for mobile */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </>
  )
}