"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Copy, Download, AlertCircle } from "lucide-react"

interface DocumentationGeneratorProps {
  jobId: string
  uploadedFilename?: string
  fileContent?: string
  onGenerationSuccess?: (documentation: string) => void
}

type DocType = "docstring" | "comments" | "readme"

export default function DocumentationGenerator({
  jobId,
  uploadedFilename,
  fileContent = "",
  onGenerationSuccess,
}: DocumentationGeneratorProps) {
  const [docType, setDocType] = useState<DocType>("docstring")
  const [isLoading, setIsLoading] = useState(false)
  const [isParsingLoading, setIsParsingLoading] = useState(false)
  const [documentation, setDocumentation] = useState<string | null>(null)
  const [parsedData, setParsedData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleParseFile = async () => {
    if (!fileContent) {
      alert("No file content available")
      return
    }

    setIsParsingLoading(true)
    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: uploadedFilename || "uploaded_file.py",
          jobId: jobId,
          file_content: fileContent,
        }),
      })

      if (!response.ok) {
        throw new Error("Parse failed")
      }

      const data = await response.json()
      setParsedData(data.parsed_data)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Parse failed")
    } finally {
      setIsParsingLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!fileContent) {
      setError("Please upload a file first")
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: jobId,
          fileContent: fileContent,
          docType: docType,
          parsedData: parsedData,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || "Generation failed")
        return
      }

      setDocumentation(data.generated_documentation)
      if (onGenerationSuccess) {
        onGenerationSuccess(data.generated_documentation)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed")
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (documentation) {
      navigator.clipboard.writeText(documentation)
      alert("Copied to clipboard!")
    }
  }

  const downloadMarkdown = () => {
    if (documentation) {
      const element = document.createElement("a")
      element.setAttribute("href", "data:text/markdown;charset=utf-8," + encodeURIComponent(documentation))
      element.setAttribute("download", `documentation_${docType}.md`)
      element.style.display = "none"
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Card className="p-6">
        <div className="space-y-4">
          {uploadedFilename && (
            <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950">
              <p className="text-sm text-green-900 dark:text-green-100">
                Uploaded: <span className="font-mono font-semibold">{uploadedFilename}</span>
              </p>
            </div>
          )}

          <Button onClick={handleParseFile} disabled={isParsingLoading || !fileContent} className="w-full">
            {isParsingLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Parsing...
              </>
            ) : (
              "Parse Code Structure"
            )}
          </Button>

          {parsedData && (
            <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950">
              <h4 className="mb-2 font-semibold text-blue-900 dark:text-blue-100">Code Structure</h4>
              <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                <p>Functions: {parsedData.functions?.length || 0}</p>
                <p>Classes: {parsedData.classes?.length || 0}</p>
                <p>Imports: {parsedData.imports?.length || 0}</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Documentation Type</label>
            <Tabs value={docType} onValueChange={(v) => setDocType(v as DocType)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="docstring">Docstrings</TabsTrigger>
                <TabsTrigger value="comments">Comments</TabsTrigger>
                <TabsTrigger value="readme">README</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <Button onClick={handleGenerate} disabled={isLoading || !parsedData} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Documentation"
            )}
          </Button>
        </div>
      </Card>

      {documentation && (
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">
                Generated {docType === "docstring" ? "Docstrings" : docType === "comments" ? "Comments" : "README"}
              </h3>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={downloadMarkdown}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <pre className="overflow-auto rounded-lg bg-muted p-4 text-sm max-h-96 whitespace-pre-wrap break-words">
            {documentation}
          </pre>
        </Card>
      )}
    </div>
  )
}
