/**
 * Explainer Agent Usage Examples
 */

import { mockGenerateExplanation, mockStreamExplanation } from '../src/agents/explainer.js'
import { PlannerOutput } from '../src/agents/planner.js'

// ============================================================================
// EXAMPLE 1: Explain Login Page
// ============================================================================

function example1_LoginPageExplanation() {
  console.log('=== Example 1: Login Page Explanation ===\n')

  const plan: PlannerOutput = {
    layout: 'single-column',
    components: [
      { type: 'Card', props: {}, position: 0 },
      { type: 'CardHeader', props: { title: 'Login' }, position: 1 },
      { type: 'Input', props: { type: 'email', label: 'Email' }, position: 2 },
      { type: 'Input', props: { type: 'password', label: 'Password' }, position: 3 },
      { type: 'Button', props: { variant: 'primary' }, position: 4 },
    ],
    reasoning: 'Login form',
    requiresModification: false,
  }

  const explanation = mockGenerateExplanation({
    plan,
    generatedCode: '<Card><Input /><Input /><Button /></Card>',
    userIntent: 'Create a login page',
  })

  console.log('Summary:', explanation.summary)
  console.log('\nDesign Decisions:')
  explanation.decisions.forEach((d, i) => {
    console.log(`${i + 1}. ${d.choice}`)
    console.log(`   → ${d.reason}`)
  })

  console.log('\nComponent Usage:')
  Object.entries(explanation.componentUsage).forEach(([comp, desc]) => {
    console.log(`- ${comp}: ${desc}`)
  })
  console.log('\n')
}

// ============================================================================
// EXAMPLE 2: Explain Dashboard
// ============================================================================

function example2_DashboardExplanation() {
  console.log('=== Example 2: Dashboard Explanation ===\n')

  const plan: PlannerOutput = {
    layout: 'dashboard-grid',
    components: [
      { type: 'Navbar', props: { logo: 'Dashboard' }, position: 0 },
      { type: 'Card', props: {}, position: 1 },
      { type: 'Chart', props: { type: 'bar' }, position: 2 },
    ],
    reasoning: 'Dashboard',
    requiresModification: false,
  }

  const explanation = mockGenerateExplanation({
    plan,
    generatedCode: '<Navbar /><Card><Chart /></Card>',
    userIntent: 'Build a dashboard with sales chart',
  })

  console.log('Summary:', explanation.summary)
  console.log('\nKey Decisions:')
  explanation.decisions.slice(0, 3).forEach(d => {
    console.log(`✓ ${d.choice}: ${d.reason}`)
  })
  console.log('\n')
}

// ============================================================================
// EXAMPLE 3: Explain Modification (Iteration)
// ============================================================================

function example3_ModificationExplanation() {
  console.log('=== Example 3: Modification Explanation ===\n')

  const plan: PlannerOutput = {
    layout: 'single-column',
    components: [
      { type: 'Table', props: {}, position: 0 },
      { type: 'Button', props: { variant: 'danger', size: 'sm' }, position: 1 },
    ],
    reasoning: 'Add delete button',
    requiresModification: true,
  }

  const previousCode = '<Table><TableRow><TableCell>User Data</TableCell></TableRow></Table>'
  const currentCode = '<Table><TableRow><TableCell>User Data</TableCell></TableRow></Table><Button variant="danger">Delete</Button>'

  const explanation = mockGenerateExplanation({
    plan,
    generatedCode: currentCode,
    previousVersion: previousCode,
    userIntent: 'Add a delete button to the table',
  })

  console.log('Summary:', explanation.summary)
  
  if (explanation.changes) {
    console.log('\nWhat Changed:')
    explanation.changes.forEach(change => {
      const icon = change.type === 'added' ? '➕' : change.type === 'removed' ? '➖' : '✏️'
      console.log(`${icon} ${change.description}`)
    })
  }

  console.log('\nWhy These Changes:')
  explanation.decisions.forEach(d => {
    console.log(`- ${d.reason}`)
  })
  console.log('\n')
}

// ============================================================================
// EXAMPLE 4: Streaming Explanation
// ============================================================================

async function example4_StreamingExplanation() {
  console.log('=== Example 4: Streaming Explanation ===\n')

  const plan: PlannerOutput = {
    layout: 'single-column',
    components: [
      { type: 'Card', props: {}, position: 0 },
      { type: 'Input', props: {}, position: 1 },
      { type: 'Button', props: {}, position: 2 },
    ],
    reasoning: 'Form',
    requiresModification: false,
  }

  console.log('Streaming explanation...\n')

  for await (const chunk of mockStreamExplanation({
    plan,
    generatedCode: '<Card><Input /><Button /></Card>',
    userIntent: 'Create a contact form',
  })) {
    if (chunk.type === 'summary') {
      console.log(`📝 ${chunk.content}`)
    } else if (chunk.type === 'decision') {
      console.log(`\n💡 ${chunk.content.choice}`)
      console.log(`   ${chunk.content.reason}`)
    } else if (chunk.type === 'usage') {
      console.log(`\n🔧 ${chunk.component}: ${chunk.description}`)
    } else if (chunk.type === 'complete') {
      console.log('\n✅ Explanation complete!')
    }
  }
  console.log('\n')
}

// ============================================================================
// RUN EXAMPLES
// ============================================================================

async function runExamples() {
  console.log('\n🚀 Explainer Agent Examples\n')
  console.log('='.repeat(60))
  console.log('\n')

  example1_LoginPageExplanation()
  example2_DashboardExplanation()
  example3_ModificationExplanation()
  await example4_StreamingExplanation()

  console.log('='.repeat(60))
  console.log('\n✅ Examples completed!\n')
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runExamples().catch(console.error)
}

export {
  example1_LoginPageExplanation,
  example2_DashboardExplanation,
  example3_ModificationExplanation,
  example4_StreamingExplanation,
}
