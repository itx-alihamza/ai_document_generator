"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Loader2, AlertCircle } from "lucide-react"

interface EvaluationPanelProps {
  jobId: string
  generatedDocumentation?: string
  fileContent?: string
}

export default function EvaluationPanel({
  jobId,
  generatedDocumentation: initialDoc,
  fileContent,
}: EvaluationPanelProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [generatedDoc, setGeneratedDoc] = useState(initialDoc || "")
  const [originalCode, setOriginalCode] = useState(fileContent || "")
  const [humanDoc, setHumanDoc] = useState("")
  const [metrics, setMetrics] = useState<any>(null)

  const handleEvaluate = async () => {
    if (!generatedDoc || !originalCode) {
      alert("Please provide both generated documentation and original code")
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: jobId,
          originalCode: originalCode,
          generatedDoc: generatedDoc,
          humanDoc: humanDoc || undefined,
        }),
      })

      if (!response.ok) {
        throw new Error("Evaluation failed")
      }

      const data = await response.json()
      setMetrics(data.metrics)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Evaluation failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <label className="block text-sm font-semibold mb-2">Generated Documentation</label>
          <textarea
            value={generatedDoc}
            onChange={(e) => setGeneratedDoc(e.target.value)}
            placeholder="Paste generated documentation here..."
            className="min-h-48 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm"
          />
        </Card>

        <Card className="p-6">
          <label className="block text-sm font-semibold mb-2">Original Code</label>
          <textarea
            value={originalCode}
            onChange={(e) => setOriginalCode(e.target.value)}
            placeholder="Paste original source code here..."
            className="min-h-48 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm"
          />
        </Card>
      </div>

      <Card className="p-6">
        <label className="block text-sm font-semibold mb-2">Human-Written Documentation (Optional)</label>
        <textarea
          value={humanDoc}
          onChange={(e) => setHumanDoc(e.target.value)}
          placeholder="Paste human-written documentation for comparison..."
          className="min-h-32 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm"
        />
      </Card>

      <Card className="p-6">
        <Button onClick={handleEvaluate} disabled={isLoading} className="w-full">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Evaluating...
            </>
          ) : (
            "Run All Evaluations"
          )}
        </Button>
      </Card>

      {metrics && (
        <Card className="p-6">
          <h3 className="mb-6 text-lg font-semibold">Evaluation Results</h3>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted-foreground">BLEU Score</p>
              <p className="mt-2 text-2xl font-bold text-primary">{(metrics.bleu_score * 100).toFixed(1)}%</p>
              <p className="mt-1 text-xs text-muted-foreground">Text overlap with reference</p>
            </div>

            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted-foreground">ROUGE Score</p>
              <p className="mt-2 text-2xl font-bold text-primary">{(metrics.rouge_score * 100).toFixed(1)}%</p>
              <p className="mt-1 text-xs text-muted-foreground">Recall-oriented overlap</p>
            </div>

            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted-foreground">Alignment Score</p>
              <p className="mt-2 text-2xl font-bold text-primary">{(metrics.alignment_score * 100).toFixed(1)}%</p>
              <p className="mt-1 text-xs text-muted-foreground">Code-doc alignment</p>
            </div>

            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted-foreground">Clarity Score</p>
              <p className="mt-2 text-2xl font-bold text-primary">{metrics.clarity_score}/10</p>
              <p className="mt-1 text-xs text-muted-foreground">Overall clarity rating</p>
            </div>
          </div>

          {metrics.hallucinations && metrics.hallucinations.length > 0 && (
            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-900 dark:text-amber-100">Potential Hallucinations Detected</p>
                  <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">
                    {metrics.hallucination_count} variable(s) mentioned in documentation but not found in code:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {metrics.hallucinations.map((h: string, i: number) => (
                      <span
                        key={i}
                        className="inline-block rounded-full bg-amber-200 px-3 py-1 text-xs font-mono text-amber-900 dark:bg-amber-800 dark:text-amber-100"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
