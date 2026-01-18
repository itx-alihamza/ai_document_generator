import { type NextRequest, NextResponse } from "next/server"

interface EvaluationRequest {
  jobId: string
  originalCode: string
  generatedDoc: string
  humanDoc?: string
}

// Simple BLEU score calculation (0-1)
function calculateBLEUScore(generated: string, reference: string): number {
  const genWords = generated.toLowerCase().split(/\s+/)
  const refWords = reference.toLowerCase().split(/\s+/)

  let matches = 0
  for (const word of genWords) {
    if (refWords.includes(word)) {
      matches++
    }
  }

  return Math.min(matches / Math.max(genWords.length, 1), 1)
}

// Simple ROUGE score calculation (0-1)
function calculateROUGEScore(generated: string, reference: string): number {
  const genWords = new Set(generated.toLowerCase().split(/\s+/))
  const refWords = new Set(reference.toLowerCase().split(/\s+/))

  const intersection = new Set([...genWords].filter((x) => refWords.has(x)))
  const recall = intersection.size / Math.max(refWords.size, 1)
  const precision = intersection.size / Math.max(genWords.size, 1)

  if (recall + precision === 0) return 0
  return (2 * precision * recall) / (precision + recall)
}

// Check if documentation mentions variables from code
function calculateAlignmentScore(code: string, doc: string): number {
  const varRegex = /\b([a-zA-Z_]\w*)\s*=/g
  const variables = new Set<string>()

  let match
  while ((match = varRegex.exec(code)) !== null) {
    variables.add(match[1])
  }

  let mentionedCount = 0
  for (const variable of variables) {
    if (doc.toLowerCase().includes(variable.toLowerCase())) {
      mentionedCount++
    }
  }

  return Math.min(mentionedCount / Math.max(variables.size, 1), 1)
}

// Check for hallucinations (mentions of non-existent variables)
function detectHallucinations(code: string, doc: string): string[] {
  const codeVars = new Set<string>()
  const varRegex = /\b([a-zA-Z_]\w*)\b/g

  let match
  while ((match = varRegex.exec(code)) !== null) {
    codeVars.add(match[1])
  }

  const docVars = doc.match(/\b([a-zA-Z_]\w*)\b/g) || []
  const hallucinations: string[] = []

  for (const variable of docVars) {
    if (!codeVars.has(variable) && variable.length > 2) {
      hallucinations.push(variable)
    }
  }

  return [...new Set(hallucinations)].slice(0, 5) // Return top 5
}

export async function POST(request: NextRequest) {
  try {
    const { jobId, originalCode, generatedDoc, humanDoc }: EvaluationRequest = await request.json()

    if (!jobId || !originalCode || !generatedDoc) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Calculate metrics
    const bleuScore = humanDoc ? calculateBLEUScore(generatedDoc, humanDoc) : 0
    const rougeScore = humanDoc ? calculateROUGEScore(generatedDoc, humanDoc) : 0
    const alignmentScore = calculateAlignmentScore(originalCode, generatedDoc)
    const hallucinations = detectHallucinations(originalCode, generatedDoc)

    // Overall clarity score (1-10)
    const clarityScore = Math.round(((bleuScore + rougeScore + alignmentScore) / 3) * 10)

    return NextResponse.json({
      success: true,
      job_id: jobId,
      metrics: {
        bleu_score: Number.parseFloat(bleuScore.toFixed(3)),
        rouge_score: Number.parseFloat(rougeScore.toFixed(3)),
        alignment_score: Number.parseFloat(alignmentScore.toFixed(3)),
        clarity_score: clarityScore,
        hallucination_count: hallucinations.length,
        hallucinations: hallucinations,
      },
    })
  } catch (error) {
    console.error("[v0] Evaluation error:", error)
    return NextResponse.json({ error: "Failed to evaluate documentation" }, { status: 500 })
  }
}
