# AI Documentation Generator

An intelligent documentation generator for Python code using AI-powered analysis. Upload your code, and get automatic, high-quality documentation in multiple formats.

## Features

- **Code Upload**: Drag & drop or select Python files for documentation
- **Multiple Doc Types**: Generate docstrings, comments, or README files
- **Code Structure Analysis**: Automatic parsing of functions, classes, and imports
- **AI-Powered Generation**: Uses OpenAI's GPT-4 mini via Vercel AI Gateway for intelligent documentation
- **Evaluation**: Compare generated documentation against human-written docs with multiple metrics
- **No API Keys Required**: Uses Vercel AI Gateway - no credentials to manage

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

1. **Upload Code**: Upload a Python file containing the code you want documented
2. **Parse Structure**: The system automatically parses functions, classes, and imports
3. **Generate Documentation**: Choose your preferred format:
   - **Docstrings**: Python docstrings with args, returns, and exceptions
   - **Comments**: Inline comments explaining the logic and purpose
   - **README**: A comprehensive README file for your project
4. **Evaluate**: Optionally compare against human-written documentation

## Project Structure

```
├── app/
│   ├── page.tsx              # Main UI
│   ├── layout.tsx            # Root layout
│   ├── api/
│   │   ├── upload/route.ts   # File upload handler
│   │   ├── parse/route.ts    # Code parsing
│   │   ├── generate/route.ts # Documentation generation
│   │   └── evaluate/route.ts # Evaluation metrics
│   └── globals.css           # Global styles
├── components/
│   ├── file-uploader.tsx     # File upload UI
│   ├── documentation-generator.tsx  # Generation controls
│   ├── evaluation-panel.tsx   # Evaluation display
│   └── ui/                   # shadcn UI components
└── package.json
```

## API Routes

### POST /api/upload
Upload a Python file for processing.

### POST /api/parse
Parse Python code structure (functions, classes, imports).

### POST /api/generate
Generate documentation using AI.

**Request body:**
```json
{
  "jobId": "string",
  "fileContent": "string",
  "docType": "docstring | comments | readme",
  "parsedData": { ... }
}
```

### POST /api/evaluate
Evaluate generated documentation against original code and optional human docs.

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI Components**: shadcn/ui with Radix
- **Styling**: Tailwind CSS v4
- **AI**: Vercel AI Gateway with OpenAI GPT-4 mini
- **Code Analysis**: Custom Python parser
- **Metrics**: BLEU, ROUGE, alignment, and hallucination detection

## License

MIT
