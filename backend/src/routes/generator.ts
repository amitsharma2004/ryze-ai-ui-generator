import express from 'express'
import { generate, generateCompleteFile } from '../agents/generator.js'
import { validatePlan } from '../agents/planner.js'

const router = express.Router()

/**
 * POST /api/generator/generate
 * Generate React code from plan
 */
router.post('/generate', async (req, res) => {
  try {
    const { plan, existingCode, fullFile } = req.body

    if (!plan) {
      return res.status(400).json({
        success: false,
        error: 'plan is required',
      })
    }

    // Validate plan first
    const validation = validatePlan(plan)
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Invalid plan',
        details: validation.errors,
      })
    }

    let result

    if (fullFile) {
      // Generate complete file with imports
      const code = generateCompleteFile({ plan, existingCode })
      result = {
        code,
        imports: [],
        usedComponents: [...new Set(plan.components.map((c: any) => c.type))],
        isModification: !!existingCode && plan.requiresModification,
      }
    } else {
      // Generate just the component code
      result = generate({ plan, existingCode })
    }

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Generator error:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

/**
 * POST /api/generator/validate-code
 * Validate generated code for safety
 */
router.post('/validate-code', (req, res) => {
  try {
    const { code } = req.body

    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'code is required',
      })
    }

    // Basic safety checks
    const dangerousPatterns = [
      { pattern: /eval\s*\(/, name: 'eval()' },
      { pattern: /Function\s*\(/, name: 'Function()' },
      { pattern: /__proto__/, name: '__proto__' },
    ]

    const violations = []
    for (const { pattern, name } of dangerousPatterns) {
      if (pattern.test(code)) {
        violations.push(name)
      }
    }

    // Check syntax balance
    const openBraces = (code.match(/{/g) || []).length
    const closeBraces = (code.match(/}/g) || []).length
    const balanced = openBraces === closeBraces

    res.json({
      success: true,
      data: {
        safe: violations.length === 0,
        violations,
        syntaxBalanced: balanced,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

export default router
