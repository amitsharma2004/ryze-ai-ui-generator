/**
 * Planner Agent Usage Examples
 * 
 * This file demonstrates how to use the planner agent in various scenarios.
 */

import { generatePlan, mockGeneratePlan, validatePlan, planToJSON } from '../src/agents/planner.js'

// ============================================================================
// EXAMPLE 1: Basic Plan Generation (Mock Mode)
// ============================================================================

async function example1_BasicMockGeneration() {
  console.log('=== Example 1: Basic Mock Generation ===\n')

  const plan = mockGeneratePlan({
    userIntent: 'Create a login page',
  })

  console.log('Generated Plan:')
  console.log(JSON.stringify(plan, null, 2))
  console.log('\n')
}

// ============================================================================
// EXAMPLE 2: Dashboard Generation
// ============================================================================

async function example2_DashboardGeneration() {
  console.log('=== Example 2: Dashboard Generation ===\n')

  const plan = mockGeneratePlan({
    userIntent: 'Build a dashboard with sales chart and user table',
  })

  console.log('Layout:', plan.layout)
  console.log('Components:', plan.components.length)
  console.log('Reasoning:', plan.reasoning)
  console.log('\n')
}

// ============================================================================
// EXAMPLE 3: Iteration Mode (Modifying Existing UI)
// ============================================================================

async function example3_IterationMode() {
  console.log('=== Example 3: Iteration Mode ===\n')

  const currentUI = JSON.stringify({
    layout: 'single-column',
    components: [
      { type: 'Table', props: {}, position: 0 },
    ],
  })

  const plan = mockGeneratePlan({
    userIntent: 'Add a delete button to each row',
    currentUI,
    iterationMode: true,
  })

  console.log('Requires Modification:', plan.requiresModification)
  console.log('New Components:', plan.components.map(c => c.type))
  console.log('\n')
}

// ============================================================================
// EXAMPLE 4: Plan Validation
// ============================================================================

async function example4_PlanValidation() {
  console.log('=== Example 4: Plan Validation ===\n')

  // Valid plan
  const validPlan = {
    layout: 'single-column',
    components: [
      { type: 'Button', props: { variant: 'primary' }, position: 0 },
    ],
    reasoning: 'Simple button',
    requiresModification: false,
  }

  const validResult = validatePlan(validPlan)
  console.log('Valid Plan:', validResult.valid)

  // Invalid plan (bad component type)
  const invalidPlan = {
    layout: 'single-column',
    components: [
      { type: 'CustomButton', props: {}, position: 0 }, // Not in whitelist!
    ],
    reasoning: 'Test',
    requiresModification: false,
  }

  const invalidResult = validatePlan(invalidPlan)
  console.log('Invalid Plan:', invalidResult.valid)
  console.log('Errors:', invalidResult.errors)
  console.log('\n')
}

// ============================================================================
// EXAMPLE 5: JSON Parsing from LLM Response
// ============================================================================

async function example5_JSONParsing() {
  console.log('=== Example 5: JSON Parsing ===\n')

  // Simulate LLM response with markdown
  const llmResponse = `
Here's the plan for your login page:

\`\`\`json
{
  "layout": "single-column",
  "components": [
    {
      "type": "Card",
      "props": {},
      "position": 0
    },
    {
      "type": "Input",
      "props": {
        "type": "email",
        "label": "Email"
      },
      "position": 1
    }
  ],
  "reasoning": "Simple login form with card container",
  "requiresModification": false
}
\`\`\`

This should work well for your use case!
  `

  const plan = planToJSON(llmResponse)
  console.log('Parsed Layout:', plan.layout)
  console.log('Parsed Components:', plan.components.length)
  console.log('\n')
}

// ============================================================================
// EXAMPLE 6: Real LLM Integration (requires API key)
// ============================================================================

async function example6_RealLLMGeneration() {
  console.log('=== Example 6: Real LLM Generation ===\n')

  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    console.log('⚠️  OPENAI_API_KEY not set, skipping real LLM example')
    console.log('Set OPENAI_API_KEY in .env to test real LLM integration\n')
    return
  }

  try {
    const plan = await generatePlan(
      {
        userIntent: 'Create a user profile page with avatar, name, email, and edit button',
      },
      {
        apiKey,
        model: 'gpt-4',
        maxRetries: 3,
      }
    )

    console.log('✅ Successfully generated plan with real LLM')
    console.log('Layout:', plan.layout)
    console.log('Components:', plan.components.map(c => c.type).join(', '))
    console.log('Reasoning:', plan.reasoning)
  } catch (error) {
    console.error('❌ Error generating plan:', error)
  }

  console.log('\n')
}

// ============================================================================
// EXAMPLE 7: Component Ordering
// ============================================================================

async function example7_ComponentOrdering() {
  console.log('=== Example 7: Component Ordering ===\n')

  const plan = mockGeneratePlan({
    userIntent: 'Create a login page',
  })

  // Components should be ordered by position
  const sortedComponents = [...plan.components].sort((a, b) => a.position - b.position)

  console.log('Component Rendering Order:')
  sortedComponents.forEach((component, index) => {
    console.log(`${index}. ${component.type} (position: ${component.position})`)
  })

  console.log('\n')
}

// ============================================================================
// EXAMPLE 8: Error Handling
// ============================================================================

async function example8_ErrorHandling() {
  console.log('=== Example 8: Error Handling ===\n')

  try {
    // Try to parse invalid JSON
    const invalidJSON = '{ this is not valid json }'
    planToJSON(invalidJSON)
  } catch (error) {
    console.log('✅ Caught JSON parse error:', error instanceof Error ? error.message : error)
  }

  try {
    // Try to validate incomplete plan
    const incompletePlan = {
      layout: 'single-column',
      // Missing components, reasoning, requiresModification
    }
    const result = validatePlan(incompletePlan)
    if (!result.valid) {
      console.log('✅ Validation failed as expected')
      console.log('Errors:', result.errors.slice(0, 2).join(', '), '...')
    }
  } catch (error) {
    console.log('Error:', error)
  }

  console.log('\n')
}

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================

async function runAllExamples() {
  console.log('\n🚀 Planner Agent Usage Examples\n')
  console.log('=' .repeat(60))
  console.log('\n')

  await example1_BasicMockGeneration()
  await example2_DashboardGeneration()
  await example3_IterationMode()
  await example4_PlanValidation()
  await example5_JSONParsing()
  await example6_RealLLMGeneration()
  await example7_ComponentOrdering()
  await example8_ErrorHandling()

  console.log('=' .repeat(60))
  console.log('\n✅ All examples completed!\n')
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllExamples().catch(console.error)
}

export {
  example1_BasicMockGeneration,
  example2_DashboardGeneration,
  example3_IterationMode,
  example4_PlanValidation,
  example5_JSONParsing,
  example6_RealLLMGeneration,
  example7_ComponentOrdering,
  example8_ErrorHandling,
}
