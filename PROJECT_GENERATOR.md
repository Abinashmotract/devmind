# AI Project Generator Feature

## Overview

The AI Project Generator is a powerful feature that allows developers to create complete project structures from a single natural language prompt. It uses AI to generate folder structures, boilerplate code, configuration files, and documentation.

## Features

- **Natural Language Input**: Describe your project in plain English
- **Multi-Stack Support**: Supports React, Next.js, Express, Node.js, Python, TypeScript, Vue, and more
- **Complete Structure**: Generates folders, files, and boilerplate code
- **Tree View**: Visual representation of the generated project structure
- **File Preview**: Click on any file to preview its content
- **ZIP Download**: Download the entire project as a ZIP file
- **Multi-Provider Support**: Works with OpenAI, Claude, DeepSeek, and local LLMs

## Usage

### Frontend

1. Navigate to the **Project Generator** tab in DevMind
2. Select an AI provider (OpenAI, Claude, DeepSeek, etc.)
3. Enter a detailed project description in the text area
4. Click **"Generate Project"**
5. Review the generated structure in the tree view
6. Click on files to preview their content
7. Click **"Download ZIP"** to download the complete project

### Example Prompts

- `"Create a Next.js 14 app with TypeScript, Tailwind CSS, authentication, and a dashboard page. Include API routes and database setup."`
- `"Express.js REST API with MongoDB and JWT authentication"`
- `"React component library with Storybook setup"`
- `"Python CLI tool with Click framework"`
- `"Node.js microservice with Docker configuration"`

## Backend API

### POST /api/project/generate

Generates a project structure from a developer prompt.

**Request Body:**
```json
{
  "prompt": "Create a Next.js 14 app with TypeScript",
  "providerId": "openai"
}
```

**Response:**
```json
{
  "success": true,
  "project": {
    "projectName": "nextjs-app",
    "description": "Create a Next.js 14 app with TypeScript",
    "structure": {
      "folders": ["src", "src/components", "public"],
      "files": [
        {
          "path": "package.json",
          "content": "{...}",
          "type": "json"
        },
        {
          "path": "src/index.tsx",
          "content": "...",
          "type": "typescript"
        }
      ]
    }
  }
}
```

### POST /api/project/download

Downloads the project as a ZIP file.

**Request Body:**
```json
{
  "project": {
    "projectName": "nextjs-app",
    "structure": {
      "folders": [...],
      "files": [...]
    }
  }
}
```

**Response:** ZIP file (binary)

## Architecture

### Backend Components

1. **projectGenerator.js** (`backend/services/projectGenerator.js`)
   - Main service for project generation
   - Uses AI orchestrator to call AI providers
   - Normalizes and validates project structures
   - Handles JSON parsing and error recovery

2. **project.js** (`backend/routes/project.js`)
   - Express routes for project generation and download
   - Validation middleware
   - ZIP generation using `archiver` package

### Frontend Components

1. **ProjectGeneratorTab.tsx** (`frontend/app/components/tabs/ProjectGeneratorTab.tsx`)
   - Main UI component
   - Handles user input and provider selection
   - Displays tree view of project structure
   - File preview functionality
   - ZIP download trigger

## AI System Prompt

The system prompt instructs the AI to:
- Generate clean, minimal, production-ready code
- Include essential configuration files
- Add helpful comments and TODOs
- Support multiple tech stacks
- Return valid JSON in a specific format

## Security

- **No API Keys in Frontend**: All AI calls go through the backend
- **Input Validation**: Prompts are validated (10-2000 characters)
- **Safe Output**: Project names and paths are sanitized
- **Error Handling**: Comprehensive error handling for malformed AI responses

## Dependencies

### Backend
- `archiver`: For ZIP file generation
- `express-validator`: For input validation
- AI providers (via AIOrchestrator)

### Frontend
- React hooks for state management
- Next.js for routing and UI

## Example Generated Project Structure

For prompt: `"Next.js 14 app with TypeScript"`

```
nextjs-app/
├── package.json
├── tsconfig.json
├── next.config.js
├── .gitignore
├── README.md
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   └── components/
│       └── Button.tsx
└── public/
    └── favicon.ico
```

## Troubleshooting

### "AI response was not in valid JSON format"
- Try a more specific prompt
- Ensure the selected AI provider is working
- Check backend logs for detailed errors

### "Provider not found"
- Configure at least one AI provider in the Models tab
- Ensure API keys are set in backend `.env`

### ZIP download fails
- Check backend logs
- Ensure project structure is valid
- Verify network connection

## Future Enhancements

- [ ] Support for more tech stacks (Go, Rust, etc.)
- [ ] Template library for common project types
- [ ] Project customization options
- [ ] Integration with Git/GitHub
- [ ] Project preview before download
- [ ] Code syntax highlighting in preview
- [ ] Export to different formats (tar.gz, etc.)

