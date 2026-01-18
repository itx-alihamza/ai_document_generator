import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!file.name.endsWith(".zip") && !file.name.endsWith(".py")) {
      return NextResponse.json({ error: "Only .zip and .py files are supported" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const content = await file.text()

    const jobId = `job-${Date.now()}`

    return NextResponse.json({
      success: true,
      job_id: jobId,
      files_processed: 1,
      message: `Successfully uploaded ${file.name}`,
      filename: file.name,
      file_content: content,
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Failed to process upload" }, { status: 500 })
  }
}
