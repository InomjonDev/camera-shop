"use client"

import { useEffect, useId, useRef, useState } from "react"
import {
  PRODUCT_IMAGES_MAX_BYTES,
  PRODUCT_IMAGES_MAX_COUNT,
} from "@/lib/storage"
import { UploadIcon, XIcon } from "@/components/icons"

const HEIC_TYPES = new Set(["image/heic", "image/heif"])

async function heicToJpeg(file: File): Promise<Blob | null> {
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error("decode failed"))
      img.src = dataUrl
    })
    const canvas = document.createElement("canvas")
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext("2d")
    if (!ctx || canvas.width === 0 || canvas.height === 0) return null
    ctx.drawImage(img, 0, 0)
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    )
  } catch {
    return null
  }
}

async function prepareFile(file: File): Promise<{ blob: Blob; name: string }> {
  if (HEIC_TYPES.has(file.type)) {
    const jpeg = await heicToJpeg(file)
    if (!jpeg) {
      throw new Error("Couldn't read this photo — try a JPEG or PNG instead")
    }
    return { blob: jpeg, name: `${file.name.replace(/\.\w+$/, "")}.jpg` }
  }
  return { blob: file, name: file.name }
}

function uploadImage(
  blob: Blob,
  filename: string,
  onProgress: (pct: number) => void
): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/admin/products/upload")
    xhr.responseType = "json"
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      const res = xhr.response as { url?: string; error?: string } | null
      if (xhr.status === 200 && res?.url) {
        resolve({ url: res.url })
      } else {
        reject(new Error(res?.error ?? "Upload failed — please try again"))
      }
    }
    xhr.onerror = () => reject(new Error("Upload failed — check your connection"))
    const form = new FormData()
    form.append("image", blob, filename)
    xhr.send(form)
  })
}

type Photo = {
  id: string
  url: string | null
  preview: string
  objectUrl: boolean
}

let photoSeq = 0

type Props = {
  name: string
  existingUrls?: string[] | null
  onBusyChange?: (busy: boolean) => void
}

export function ProductImagesUpload({ name, existingUrls, onBusyChange }: Props) {
  const inputId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [photos, setPhotos] = useState<Photo[]>(() =>
    (existingUrls ?? []).map((url) => ({
      id: `p${photoSeq++}`,
      url,
      preview: url,
      objectUrl: false,
    }))
  )
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState("")
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    onBusyChange?.(uploading)
  }, [uploading, onBusyChange])

  useEffect(() => {
    return () => {
      for (const photo of photos) {
        if (photo.objectUrl) URL.revokeObjectURL(photo.preview)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const removePhoto = (id: string) => {
    if (uploading) return
    setPhotos((prev) => {
      const photo = prev.find((p) => p.id === id)
      if (photo?.objectUrl) URL.revokeObjectURL(photo.preview)
      return prev.filter((p) => p.id !== id)
    })
    setError(null)
  }

  const handleFiles = async (files: File[]) => {
    if (files.length === 0 || uploading) return

    const room = PRODUCT_IMAGES_MAX_COUNT - photos.length - files.length
    if (room < 0) {
      setError(`Maximum ${PRODUCT_IMAGES_MAX_COUNT} photos per product`)
      return
    }
    const oversized = files.find((f) => f.size > PRODUCT_IMAGES_MAX_BYTES)
    if (oversized) {
      setError("One of the photos is too large — max 4 MB each")
      return
    }

    setError(null)
    setUploading(true)
    setProgress(0)
    let done = 0
    const total = files.length

    for (const file of files) {
      const id = `p${photoSeq++}`
      const objectUrl = URL.createObjectURL(file)
      setPhotos((prev) => [
        ...prev,
        { id, url: null, preview: objectUrl, objectUrl: true },
      ])
      setUploadStatus(`Uploading ${done + 1} of ${total}…`)

      try {
        const { blob, name: filename } = await prepareFile(file)
        const { url } = await uploadImage(blob, filename, setProgress)
        setPhotos((prev) =>
          prev.map((p) => {
            if (p.id !== id || p.url) return p
            URL.revokeObjectURL(p.preview)
            return { ...p, url, preview: url, objectUrl: false }
          })
        )
      } catch (err) {
        setPhotos((prev) => {
          const photo = prev.find((p) => p.id === id)
          if (photo?.objectUrl) URL.revokeObjectURL(photo.preview)
          return prev.filter((p) => p.id !== id)
        })
        setError(err instanceof Error ? err.message : "Upload failed — please try again")
        break
      }
      done += 1
      setUploadStatus("")
    }

    setUploading(false)
    setProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        Product photos ({photos.length}/{PRODUCT_IMAGES_MAX_COUNT})
      </span>

      <div className="flex flex-col gap-3">
        <label
          htmlFor={inputId}
          className={`flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-edge bg-surface-2/70 px-3.5 py-3 text-sm text-muted transition duration-150 hover:border-primary/50 hover:text-primary ${
            uploading ? "pointer-events-none opacity-40" : ""
          }`}
        >
          <UploadIcon className="h-4 w-4" />
          {photos.length === 0 ? "Choose photos from your device" : "Add more photos"}
        </label>
        <input
          id={inputId}
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={uploading}
          onChange={(e) => handleFiles(Array.from(e.target.files ?? []))}
        />

        {photos.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {photos.map((photo) => (
              <li key={photo.id} className="relative">
                <div className="flex h-20 w-28 items-center justify-center overflow-hidden rounded-md border border-edge bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.preview} alt="" className="h-full w-full object-cover" />
                </div>
                <button
                  type="button"
                  aria-label="Remove photo"
                  title="Remove photo"
                  onClick={() => removePhoto(photo.id)}
                  disabled={uploading || !photo.url}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-edge bg-background text-muted transition hover:border-red-500/60 hover:text-red-400 disabled:pointer-events-none disabled:opacity-40"
                >
                  <XIcon className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {uploading && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-edge">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
              {uploadStatus || "Uploading…"}
            </span>
          </div>
        )}

        <p className="text-xs text-muted">
          JPEG, PNG, WebP, GIF, or AVIF — max 4 MB each · first photo is the cover
        </p>
      </div>

      {photos.map((photo) =>
        photo.url ? <input key={photo.id} type="hidden" name={name} value={photo.url} /> : null
      )}

      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}