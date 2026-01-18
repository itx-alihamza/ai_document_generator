"use client"

import { useState } from "react"
import FileUploader from "@/components/file-uploader"
import DocumentationGenerator from "@/components/documentation-generator"
import EvaluationPanel from "@/components/evaluation-panel"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  const [jobId, setJobId] = useState<string | null>(null)
  const [uploadedFiles, setUploadedFiles] = useState<number>(0)
  const [uploadedFilename, setUploadedFilename] = useState<string>("")
  const [fileContent, setFileContent] = useState<string>("")
  const [generatedDocumentation, setGeneratedDocumentation] = useState<string>("")

  const handleUploadSuccess = (id: string, count: number, filename?: string, content?: string) => {
    setJobId(id)
    setUploadedFiles(count)
    if (filename) {
      setUploadedFilename(filename)
    }
    if (content) {
      setFileContent(content)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight">Doc Generator</h1>
          <p className="mt-2 text-muted-foreground">AI-powered automated documentation for your source code</p>
        </div>

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">Upload Code</TabsTrigger>
            <TabsTrigger value="generate" disabled={!jobId}>
              Generate Docs
            </TabsTrigger>
            <TabsTrigger value="evaluate" disabled={!jobId}>
              Evaluate
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-4">
            <Card className="p-6">
              <FileUploader onUploadSuccess={handleUploadSuccess} />
              {uploadedFiles > 0 && (
                <div className="mt-4 rounded-lg bg-green-50 p-4 dark:bg-green-950">
                  <p className="text-sm font-medium text-green-900 dark:text-green-100">
                    Successfully uploaded {uploadedFiles} file(s)
                  </p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Generate Tab */}
          <TabsContent value="generate" className="space-y-4">
            {jobId && (
              <DocumentationGenerator
                jobId={jobId}
                uploadedFilename={uploadedFilename}
                fileContent={fileContent}
                onGenerationSuccess={(doc) => {
                  setGeneratedDocumentation(doc)
                }}
              />
            )}
          </TabsContent>

          {/* Evaluate Tab */}
          <TabsContent value="evaluate" className="space-y-4">
            {jobId && (
              <EvaluationPanel
                jobId={jobId}
                generatedDocumentation={generatedDocumentation}
                fileContent={fileContent}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
