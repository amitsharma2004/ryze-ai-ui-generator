import express from 'express'
import { generateExplanation, mockGenerateExplanation, mockStreamExplanation } from '../agents/explainer.js'

const router = express.Router()

/**
 * POST /api/explainer/explain
 * Generate explanation for a UI plan and code
 */
router.post('/explain', async (req, res) => {
  try {
    const { plan, generatedCode, previousVersion, userIntent, useMock } = req.body

    if (!plan || !generatedCode || !userIntent) {
      return res.status(400).json({
        success: false,
        error: 'plan, generatedCode, and userIntent are required',
      })
    }

    let explanation

    if (useMock || !process.env.OPENAI_API_KEY) {
      // Use mock explainer
      explanation = mockGenerateExplanation({
        plan,
        generatedCode,
        previousVersion,
        userIntent,
      })
    } else {
      // Use real LLM
      explanation = await generateExplanation(
        {
          plan,
          generatedCode,
          previousVersion,
          userIntent,
        },
        {
          apiKey: process.env.OPENAI_API_KEY,
          model: process.env.LLM_MODEL || 'gpt-4',
        }
      )
    }

    res.json({
      success: true,
      data: explanation,
    })
  } catch (error) {
    console.error('Explainer error:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

/**
 * GET /api/explainer/stream
 * Stream explanation in real-time (SSE)
 */
router.get('/stream', async (req, res) => {
  try {
    const { plan, generatedCode, previousVersion, userIntent, useMock } = req.query

    if (!plan || !generatedCode || !userIntent) {
      return res.status(400).json({
        success: false,
        error: 'plan, generatedCode, and userIntent are required',
      })
    }

    // Parse JSON from query params
    const parsedPlan = JSON.parse(plan as string)
    const parsedPreviousVersion = previousVersion ? (previousVersion as string) : undefined

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    // Stream explanation
    const stream = useMock || !process.env.OPENAI_API_KEY
      ? mockStreamExplanation({
          plan: parsedPlan,
          generatedCode: generatedCode as string,
          previousVersion: parsedPreviousVersion,
          userIntent: userIntent as string,
        })
      : mockStreamExplanation({
          plan: parsedPlan,
          generatedCode: generatedCode as string,
          previousVersion: parsedPreviousVersion,
          userIntent: userIntent as string,
        })

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`)
    }

    res.end()
  } catch (error) {
    console.error('Stream error:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

export default router
