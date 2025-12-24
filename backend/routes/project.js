import express from 'express'
import { body, validationResult } from 'express-validator'
import { generateProject } from '../services/projectGenerator.js'
import archiver from 'archiver'

const router = express.Router()

// Validation middleware
const validateProjectRequest = [
  body('prompt')
    .trim()
    .notEmpty()
    .withMessage('Prompt is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Prompt must be between 10 and 2000 characters'),
  body('providerId')
    .optional()
    .isString()
    .withMessage('Provider ID must be a string')
]

// POST /api/project/generate - Generate project structure
router.post('/generate', validateProjectRequest, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { prompt, providerId = 'openai' } = req.body

    // Generate project structure
    const projectStructure = await generateProject(prompt, providerId)

    res.json({
      success: true,
      project: projectStructure
    })

  } catch (error) {
    console.error('Project generation error:', error)
    
    if (error.message.includes('not found')) {
      return res.status(404).json({ 
        error: 'AI provider not found',
        message: 'Please configure a provider first'
      })
    }

    if (error.message.includes('JSON')) {
      return res.status(500).json({ 
        error: 'Failed to parse AI response',
        message: 'The AI response was not in the expected format. Please try again with a more specific prompt.'
      })
    }

    res.status(500).json({ 
      error: 'Failed to generate project',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while generating the project'
    })
  }
})

// POST /api/project/download - Download project as ZIP
router.post('/download', [
  body('project')
    .notEmpty()
    .withMessage('Project data is required'),
  body('project.projectName')
    .notEmpty()
    .withMessage('Project name is required'),
  body('project.structure')
    .notEmpty()
    .withMessage('Project structure is required')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { project } = req.body
    const { projectName, structure } = project

    // Set headers for ZIP download
    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="${projectName}.zip"`)

    // Create ZIP archive
    const archive = archiver('zip', {
      zlib: { level: 9 } // Maximum compression
    })

    // Handle archive errors
    archive.on('error', (err) => {
      console.error('Archive error:', err)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to create ZIP archive' })
      }
    })

    // Pipe archive to response
    archive.pipe(res)

    // Add folders (create empty directories)
    if (structure.folders && Array.isArray(structure.folders)) {
      structure.folders.forEach(folder => {
        // Ensure folder path ends with /
        const folderPath = folder.endsWith('/') ? folder : `${folder}/`
        archive.append(null, { name: folderPath })
      })
    }

    // Add files with content
    if (structure.files && Array.isArray(structure.files)) {
      structure.files.forEach(file => {
        if (file.path && file.content !== undefined) {
          archive.append(Buffer.from(file.content), { name: file.path })
        }
      })
    }

    // Finalize the archive
    await archive.finalize()

  } catch (error) {
    console.error('ZIP generation error:', error)
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Failed to generate ZIP',
        message: error.message
      })
    }
  }
})

export { router as projectRouter }

