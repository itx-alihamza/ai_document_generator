import { generateText } from "ai"
import { type NextRequest, NextResponse } from "next/server"

interface GenerationRequest {
  jobId: string
  fileContent: string
  docType: "docstring" | "comments" | "readme"
  parsedData: any
}

function createPrompt(fileContent: string, docType: string, parsedData: any): string {
  const functions = parsedData.functions || []
  const classes = parsedData.classes || []

  const functionsList = functions
    .map((f: any) => `- ${f.name}(${f.args.join(", ")})`)
    .join("\n")
  const classesList = classes.map((c: any) => `- ${c.name}`).join("\n")

  let prompt = ""

  if (docType === "docstring") {
    prompt = `Generate comprehensive Python docstrings for the following code. Include detailed descriptions, arguments, return values, and exceptions.

Code:
\`\`\`python
${fileContent}
\`\`\`

Functions to document:
${functionsList}

Classes to document:
${classesList}

Please generate docstrings in Google style format for all functions and classes.`
  } else if (docType === "comments") {
    prompt = `Generate detailed inline comments for the following Python code. Explain the "why" behind the implementation, not just the "what".

Code:
\`\`\`python
${fileContent}
\`\`\`

Functions:
${functionsList}

Classes:
${classesList}

Please add helpful comments that explain the purpose, logic, and important implementation details.`
  } else if (docType === "readme") {
    prompt = `Generate a comprehensive README.md file for this Python project.

Code:
\`\`\`python
${fileContent}
\`\`\`

Functions:
${functionsList}

Classes:
${classesList}

Please include: Overview, Installation instructions, Functions/Classes description, Usage examples, and API reference.`
  }

  return prompt
}

async function generateDocumentation(
  fileContent: string,
  docType: string,
  parsedData: any
): Promise<{ text: string; error?: string }> {
  try {
    const prompt = createPrompt(fileContent, docType, parsedData)

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: prompt,
      temperature: 0.7,
      maxTokens: 2000,
    })

    return { text }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    console.error("[v0] Generation error:", errorMessage)

    return {
      text: "",
      error: errorMessage,
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { jobId, fileContent, docType, parsedData }: GenerationRequest = await request.json()

    if (!jobId || !fileContent || !docType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await generateDocumentation(fileContent, docType, parsedData)

    if (result.error) {
      return NextResponse.json(
        {
          error: "GENERATION_FAILED",
          message: result.error,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      job_id: jobId,
      doc_type: docType,
      generated_documentation: result.text,
    })
  } catch (error) {
    console.error("[v0] Generation route error:", error)
    return NextResponse.json({ error: "Failed to generate documentation" }, { status: 500 })
  }
}
