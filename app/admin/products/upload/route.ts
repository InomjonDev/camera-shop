import { createClient } from "@/lib/supabase/server"
import { getOwnerRole } from "@/lib/db"
import {
  PRODUCT_IMAGES_ALLOWED_TYPES,
  PRODUCT_IMAGES_BUCKET,
  PRODUCT_IMAGES_MAX_BYTES,
  isProductImageType,
} from "@/lib/storage"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    if ((await getOwnerRole()) !== "owner") {
      return Response.json({ error: "Not authorized" }, { status: 403 })
    }

    const form = await request.formData()
    const file = form.get("image")

    if (!(file instanceof File)) {
      return Response.json({ error: "No image file provided" }, { status: 400 })
    }
    if (file.size === 0) {
      return Response.json({ error: "The selected file is empty" }, { status: 400 })
    }
    if (file.size > PRODUCT_IMAGES_MAX_BYTES) {
      return Response.json(
        { error: "Image is too large — max 4 MB" },
        { status: 413 }
      )
    }
    if (!isProductImageType(file.type)) {
      return Response.json(
        { error: "Unsupported file type — use JPEG, PNG, WebP, GIF, or AVIF" },
        { status: 415 }
      )
    }

    const ext = PRODUCT_IMAGES_ALLOWED_TYPES[file.type]
    const path = `products/${Date.now()}-${crypto.randomUUID()}.${ext}`

    const supabase = await createClient()
    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false })

    if (error) {
      console.error("[upload] storage upload failed:", error.message)
      return Response.json(
        { error: "Upload failed — please try again" },
        { status: 500 }
      )
    }

    const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path)
    return Response.json({ url: data.publicUrl })
  } catch (err) {
    console.error("[upload] unexpected error:", err)
    return Response.json(
      { error: "Upload failed — please try again" },
      { status: 500 }
    )
  }
}