import { type NextRequest, NextResponse } from "next/server"

interface ParsedFile {
  name: string
  path: string
  functions: Array<{
    name: string
    line: number
    args: string[]
    docstring: string | null
  }>
  classes: Array<{
    name: string
    line: number
    methods: string[]
  }>
  imports: string[]
}

function parsePythonFile(content: string, filename: string): ParsedFile {
  const lines = content.split("\n")
  const functions: ParsedFile["functions"] = []
  const classes: ParsedFile["classes"] = []
  const imports: string[] = []

  // Parse imports
  const importRegex = /^(import|from)\s+[\w\s.]+/
  const funcRegex = /^def\s+(\w+)\s*$$(.*?)$$\s*:/
  // Parse class definitions
  const classRegex = /^class\s+(\w+)/
  // Parse docstrings
  const docstringRegex = /^\s*"""([\s\S]*?)"""/

  let currentClass: string | null = null
  let classIndent = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed || trimmed.startsWith("#")) continue

    // Check for imports
    if (importRegex.test(trimmed)) {
      imports.push(trimmed)
    }

    // Check for classes
    const classMatch = trimmed.match(classRegex)
    if (classMatch) {
      currentClass = classMatch[1]
      classIndent = line.search(/\S/)
      classes.push({
        name: currentClass,
        line: i + 1,
        methods: [],
      })
    }

    // Check for functions
    const funcMatch = trimmed.match(funcRegex)
    if (funcMatch) {
      const funcName = funcMatch[1]
      const argsStr = funcMatch[2]
      const args = argsStr
        .split(",")
        .map((arg) => arg.trim().split(":")[0].split("=")[0].trim())
        .filter((arg) => arg && arg !== "self")

      // Check for docstring
      let docstring: string | null = null
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim()
        if (nextLine.startsWith('"""')) {
          const docMatch = nextLine.match(docstringRegex)
          if (docMatch) {
            docstring = docMatch[1].trim()
          }
        }
      }

      functions.push({
        name: funcName,
        line: i + 1,
        args,
        docstring,
      })

      // Add to current class if inside one
      if (currentClass) {
        const lastClass = classes[classes.length - 1]
        const funcIndent = line.search(/\S/)
        if (funcIndent > classIndent) {
          lastClass.methods.push(funcName)
        }
      }
    }
  }

  return {
    name: filename,
    path: filename,
    functions,
    classes,
    imports,
  }
}

export async function POST(request: NextRequest) {
  try {
    const { filename, jobId, file_content } = await request.json()

    if (!filename || !jobId || !file_content) {
      return NextResponse.json({ error: "Missing filename, jobId, or file_content" }, { status: 400 })
    }

    const parsed = parsePythonFile(file_content, filename)

    return NextResponse.json({
      success: true,
      job_id: jobId,
      parsed_data: parsed,
      file_count: 1,
    })
  } catch (error) {
    console.error("[v0] Parse error:", error)
    return NextResponse.json({ error: "Failed to parse file" }, { status: 500 })
  }
}
