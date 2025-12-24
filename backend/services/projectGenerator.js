/**
 * AI Project Generator Service
 * Generates complete project structures from developer prompts
 */
import { aiOrchestrator } from './ai/AIOrchestrator.js'

const SYSTEM_PROMPT = `You are an AI project architect. Generate clean, minimal, production-ready folder structures and boilerplate code based on the user's description.

Your response MUST be valid JSON in this exact format:
{
  "projectName": "project-name",
  "description": "Brief project description",
  "structure": {
    "folders": ["src", "src/components", "public"],
    "files": [
      {
        "path": "package.json",
        "content": "file content here",
        "type": "json"
      },
      {
        "path": "src/index.js",
        "content": "file content here",
        "type": "javascript"
      }
    ]
  }
}

Guidelines:
- Generate complete, runnable project structures
- Include essential configuration files (package.json, .gitignore, README.md)
- Add minimal but functional boilerplate code
- Include helpful comments and TODOs
- Support: React, Next.js, Express, Node.js, Python, TypeScript, Vue, etc.
- Keep code minimal but production-ready
- Always include a README with setup instructions

Return ONLY valid JSON, no markdown, no explanations.`

/**
 * Generate project structure from developer prompt
 * @param {string} prompt - Developer's project description
 * @param {string} providerId - AI provider to use
 * @returns {Promise<Object>} Generated project structure
 */
export async function generateProject(prompt, providerId = 'openai') {
  if (!prompt || prompt.trim().length < 10) {
    throw new Error('Prompt must be at least 10 characters long')
  }

  if (prompt.length > 2000) {
    throw new Error('Prompt must be less than 2000 characters')
  }

  const userPrompt = `Generate a complete project structure for: ${prompt}

Please provide the project structure in the required JSON format. Include:
1. All necessary folders
2. All files with their content
3. Configuration files (package.json, tsconfig.json, etc.)
4. A README.md with setup instructions
5. Minimal but functional boilerplate code`

  try {
    const response = await aiOrchestrator.chat({
      providerId,
      model: undefined, // Use provider default
      messages: [
        { role: 'user', content: userPrompt }
      ],
      systemPrompt: SYSTEM_PROMPT,
      options: {
        temperature: 0.7,
        max_tokens: 8000 // More tokens for complete projects
      }
    })

    // Parse the JSON response
    let projectData
    try {
      // Try to extract JSON from markdown code blocks if present
      const content = response.content.trim()
      const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/) || 
                       content.match(/(\{[\s\S]*\})/)
      
      if (jsonMatch) {
        projectData = JSON.parse(jsonMatch[1])
      } else {
        projectData = JSON.parse(content)
      }
    } catch (parseError) {
      // If JSON parsing fails, try to construct a basic structure
      console.error('Failed to parse AI response as JSON:', parseError)
      throw new Error('AI response was not in valid JSON format. Please try again with a more specific prompt.')
    }

    // Validate and normalize the structure
    return normalizeProjectStructure(projectData, prompt)

  } catch (error) {
    if (error.message.includes('not found')) {
      throw new Error('AI provider not available. Please configure a provider first.')
    }
    throw error
  }
}

/**
 * Normalize and validate project structure
 * @param {Object} data - Raw project data from AI
 * @param {string} originalPrompt - Original user prompt
 * @returns {Object} Normalized project structure
 */
function normalizeProjectStructure(data, originalPrompt) {
  // Ensure required fields exist
  const projectName = data.projectName || 
                     generateProjectName(originalPrompt) || 
                     'generated-project'
  
  const structure = data.structure || { folders: [], files: [] }
  
  // Ensure folders array exists
  if (!Array.isArray(structure.folders)) {
    structure.folders = []
  }
  
  // Ensure files array exists and has required fields
  if (!Array.isArray(structure.files)) {
    structure.files = []
  }

  // Normalize file paths and ensure content exists
  structure.files = structure.files.map(file => ({
    path: file.path || 'untitled',
    content: file.content || '',
    type: file.type || detectFileType(file.path || '')
  }))

  // Add default files if missing
  const hasPackageJson = structure.files.some(f => f.path.includes('package.json'))
  const hasReadme = structure.files.some(f => f.path.toLowerCase().includes('readme'))
  const hasGitignore = structure.files.some(f => f.path.includes('.gitignore'))

  if (!hasPackageJson) {
    structure.files.push({
      path: 'package.json',
      content: JSON.stringify({
        name: projectName,
        version: '1.0.0',
        description: data.description || originalPrompt,
        main: 'index.js',
        scripts: {},
        keywords: [],
        author: '',
        license: 'ISC'
      }, null, 2),
      type: 'json'
    })
  }

  if (!hasReadme) {
    structure.files.push({
      path: 'README.md',
      content: `# ${projectName}\n\n${data.description || originalPrompt}\n\n## Setup\n\n\`\`\`bash\nnpm install\n\`\`\`\n\n## Usage\n\n\`\`\`bash\nnpm start\n\`\`\``,
      type: 'markdown'
    })
  }

  if (!hasGitignore) {
    structure.files.push({
      path: '.gitignore',
      content: 'node_modules/\n.env\n.DS_Store\n*.log\ndist/\nbuild/',
      type: 'text'
    })
  }

  return {
    projectName: sanitizeProjectName(projectName),
    description: data.description || originalPrompt,
    structure: {
      folders: structure.folders,
      files: structure.files
    }
  }
}

/**
 * Generate a project name from prompt
 */
function generateProjectName(prompt) {
  const words = prompt.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2)
    .slice(0, 3)
  
  return words.join('-') || 'generated-project'
}

/**
 * Sanitize project name
 */
function sanitizeProjectName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 50) || 'generated-project'
}

/**
 * Detect file type from path
 */
function detectFileType(path) {
  const ext = path.split('.').pop()?.toLowerCase() || ''
  const typeMap = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'json': 'json',
    'md': 'markdown',
    'py': 'python',
    'html': 'html',
    'css': 'css',
    'scss': 'scss',
    'sass': 'sass',
    'yml': 'yaml',
    'yaml': 'yaml',
    'xml': 'xml',
    'sh': 'shell',
    'bash': 'shell',
    'txt': 'text'
  }
  return typeMap[ext] || 'text'
}

