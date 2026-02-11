import { describe, it, expect } from '@jest/globals'
import {
  validatePlan,
  planToJSON,
  mockGeneratePlan,
  PlannerInput,
  PlannerOutput,
} from '../src/agents/planner'

/**
 * Planner Agent Tests
 * 
 * Tests validation, JSON parsing, and plan generation
 */

describe('Planner Agent', () => {
  // =========================================================================
  // TEST CASE 1: Validate Plan Structure
  // =========================================================================
  describe('validatePlan', () => {
    it('should validate a correct plan', () => {
      const validPlan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Button',
            props: { variant: 'primary', size: 'md' },
            position: 0,
          },
        ],
        reasoning: 'Simple button layout',
        requiresModification: false,
      }

      const result = validatePlan(validPlan)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject plan with invalid component type', () => {
      const invalidPlan = {
        layout: 'single-column',
        components: [
          {
            type: 'CustomButton', // Not in whitelist
            props: {},
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const result = validatePlan(invalidPlan)
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors[0]).toContain('invalid type')
    })

    it('should reject plan with missing required fields', () => {
      const incompletePlan = {
        layout: 'single-column',
        components: [],
        // Missing reasoning and requiresModification
      }

      const result = validatePlan(incompletePlan)
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should reject plan with invalid layout type', () => {
      const invalidLayoutPlan = {
        layout: 'custom-layout', // Not a valid layout type
        components: [],
        reasoning: 'Test',
        requiresModification: false,
      }

      const result = validatePlan(invalidLayoutPlan)
      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('Invalid layout'))).toBe(true)
    })

    it('should reject components with missing position', () => {
      const noPosisionPlan = {
        layout: 'single-column',
        components: [
          {
            type: 'Button',
            props: { variant: 'primary' },
            // Missing position
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const result = validatePlan(noPosisionPlan)
      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('position'))).toBe(true)
    })
  })

  // =========================================================================
  // TEST CASE 2: JSON Parsing with Retry Logic
  // =========================================================================
  describe('planToJSON', () => {
    it('should parse valid JSON string', () => {
      const jsonString = JSON.stringify({
        layout: 'single-column',
        components: [
          { type: 'Button', props: {}, position: 0 },
        ],
        reasoning: 'Test',
        requiresModification: false,
      })

      const result = planToJSON(jsonString)
      expect(result.layout).toBe('single-column')
      expect(result.components).toHaveLength(1)
    })

    it('should extract JSON from markdown code blocks', () => {
      const markdownResponse = `
Here's the plan:

\`\`\`json
{
  "layout": "single-column",
  "components": [
    { "type": "Card", "props": {}, "position": 0 }
  ],
  "reasoning": "Simple card layout",
  "requiresModification": false
}
\`\`\`

This should work!
      `

      const result = planToJSON(markdownResponse)
      expect(result.layout).toBe('single-column')
      expect(result.components).toHaveLength(1)
      expect(result.components[0].type).toBe('Card')
    })

    it('should handle JSON without markdown wrapper', () => {
      const plainJSON = `{
        "layout": "dashboard-grid",
        "components": [],
        "reasoning": "Empty dashboard",
        "requiresModification": false
      }`

      const result = planToJSON(plainJSON)
      expect(result.layout).toBe('dashboard-grid')
    })

    it('should throw error for malformed JSON', () => {
      const malformedJSON = '{ layout: single-column, invalid json }'

      expect(() => planToJSON(malformedJSON)).toThrow('Failed to parse JSON')
    })

    it('should handle code blocks without json language tag', () => {
      const codeBlock = `
\`\`\`
{
  "layout": "split-pane",
  "components": [],
  "reasoning": "Test",
  "requiresModification": true
}
\`\`\`
      `

      const result = planToJSON(codeBlock)
      expect(result.layout).toBe('split-pane')
      expect(result.requiresModification).toBe(true)
    })
  })

  // =========================================================================
  // TEST CASE 3: Mock Plan Generation
  // =========================================================================
  describe('mockGeneratePlan', () => {
    it('should generate login page plan', () => {
      const input: PlannerInput = {
        userIntent: 'Create a login page',
      }

      const result = mockGeneratePlan(input)

      expect(result.layout).toBe('single-column')
      expect(result.components.length).toBeGreaterThan(0)
      expect(result.components.some(c => c.type === 'Input')).toBe(true)
      expect(result.components.some(c => c.type === 'Button')).toBe(true)
      expect(result.reasoning).toBeTruthy()
      expect(result.requiresModification).toBe(false)
    })

    it('should generate dashboard plan', () => {
      const input: PlannerInput = {
        userIntent: 'Build a dashboard with charts',
      }

      const result = mockGeneratePlan(input)

      expect(result.layout).toBe('dashboard-grid')
      expect(result.components.some(c => c.type === 'Navbar')).toBe(true)
      expect(result.components.some(c => c.type === 'Chart')).toBe(true)
    })

    it('should handle iteration mode', () => {
      const input: PlannerInput = {
        userIntent: 'Add a delete button',
        currentUI: '{ layout: "single-column", components: [] }',
        iterationMode: true,
      }

      const result = mockGeneratePlan(input)

      expect(result).toBeDefined()
      expect(result.layout).toBeTruthy()
      expect(Array.isArray(result.components)).toBe(true)
    })

    it('should return default plan for unknown intent', () => {
      const input: PlannerInput = {
        userIntent: 'Something completely random',
      }

      const result = mockGeneratePlan(input)

      expect(result.layout).toBe('single-column')
      expect(result.components).toHaveLength(0)
      expect(result.reasoning).toBe('Default empty plan')
    })

    it('should validate generated plans', () => {
      const input: PlannerInput = {
        userIntent: 'Create a login page',
      }

      const plan = mockGeneratePlan(input)
      const validation = validatePlan(plan)

      expect(validation.valid).toBe(true)
      expect(validation.errors).toHaveLength(0)
    })

    it('should use only whitelisted components', () => {
      const input: PlannerInput = {
        userIntent: 'Create a complex dashboard',
      }

      const plan = mockGeneratePlan(input)
      const validation = validatePlan(plan)

      // All components should pass validation (meaning they're whitelisted)
      expect(validation.valid).toBe(true)
    })
  })

  // =========================================================================
  // INTEGRATION TEST: Full Flow
  // =========================================================================
  describe('Integration', () => {
    it('should complete full plan generation and validation flow', () => {
      // 1. Generate plan
      const input: PlannerInput = {
        userIntent: 'Create a user management page with table',
      }

      const plan = mockGeneratePlan(input)

      // 2. Validate structure
      expect(plan).toHaveProperty('layout')
      expect(plan).toHaveProperty('components')
      expect(plan).toHaveProperty('reasoning')
      expect(plan).toHaveProperty('requiresModification')

      // 3. Validate against rules
      const validation = validatePlan(plan)
      expect(validation.valid).toBe(true)

      // 4. Ensure components are ordered
      const positions = plan.components.map(c => c.position)
      const sortedPositions = [...positions].sort((a, b) => a - b)
      expect(positions).toEqual(sortedPositions)
    })
  })
})
