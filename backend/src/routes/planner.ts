import express from 'express'
import { generatePlan, mockGeneratePlan, validatePlan } from '../agents/planner.js'

const router = express.Router()

/**
 * POST /api/planner/generate
 * Generate UI plan from user intent
 */
router.post('/generate', async (req, res) => {
  try {
    const { userIntent, currentUI, iterationMode, useMock } = req.body

    if (!userIntent) {
      return res.status(400).json({
        success: false,
        error: 'userIntent is required',
      })
    }

    let plan

    if (useMock || !process.env.OPENAI_API_KEY) {
      // Use mock planner for testing
      plan = mockGeneratePlan({ userIntent, currentUI, iterationMode })
    } else {
      // Use real LLM
      plan = await generatePlan(
        { userIntent, currentUI, iterationMode },
        {
          apiKey: process.env.OPENAI_API_KEY,
          model: process.env.LLM_MODEL || 'gpt-4',
          maxRetries: parseInt(process.env.LLM_MAX_RETRIES || '3'),
        }
      )
    }

    // Validate plan
    const validation = validatePlan(plan)
    if (!validation.valid) {
      return res.status(500).json({
        success: false,
        error: 'Generated plan failed validation',
        details: validation.errors,
      })
    }

    res.json({
      success: true,
      data: plan,
    })
  } catch (error) {
    console.error('Planner error:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

/**
 * POST /api/planner/validate
 * Validate a plan structure
 */
router.post('/validate', (req, res) => {
  try {
    const plan = req.body

    const validation = validatePlan(plan)

    res.json({
      success: true,
      data: validation,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

export default router
