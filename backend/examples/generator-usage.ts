/**
 * Generator Agent Usage Examples
 */

import { generate, generateCompleteFile } from '../src/agents/generator.js'
import { PlannerOutput } from '../src/agents/planner.js'

// ============================================================================
// EXAMPLE 1: Generate Login Form
// ============================================================================

function example1_LoginForm() {
  console.log('=== Example 1: Login Form ===\n')

  const plan: PlannerOutput = {
    layout: 'single-column',
    components: [
      { type: 'Card', props: {}, position: 0 },
      { type: 'CardHeader', props: { title: 'Login' }, position: 1 },
      { type: 'CardContent', props: {}, position: 2 },
      { type: 'Input', props: { type: 'email', label: 'Email' }, position: 3 },
      { type: 'Input', props: { type: 'password', label: 'Password' }, position: 4 },
      { type: 'CardFooter', props: {}, position: 5 },
      { type: 'Button', props: { variant: 'primary', size: 'md' }, position: 6 },
    ],
    reasoning: 'Login form with email and password',
    requiresModification: false,
  }

  const result = generate({ plan })
  console.log('Generated Code:')
  console.log(result.code)
  console.log('\nUsed Components:', result.usedComponents)
  console.log('\n')
}

// ============================================================================
// EXAMPLE 2: Generate Dashboard
// ============================================================================

function example2_Dashboard() {
  console.log('=== Example 2: Dashboard ===\n')

  const plan: PlannerOutput = {
    layout: 'dashboard-grid',
    components: [
      {
        type: 'Navbar',
        props: {
          logo: 'Dashboard',
          links: [{ id: 'home', label: 'Home', active: true }],
          user: { name: 'Admin', avatar: 'A' },
        },
        position: 0,
      },
      { type: 'Card', props: {}, position: 1 },
      { type: 'CardHeader', props: { title: 'Sales' }, position: 2 },
      { type: 'CardContent', props: {}, position: 3 },
      { type: 'Chart', props: { type: 'bar', data: [] }, position: 4 },
    ],
    reasoning: 'Dashboard with chart',
    requiresModification: false,
  }

  const file = generateCompleteFile({ plan })
  console.log('Complete File:')
  console.log(file)
  console.log('\n')
}

// ============================================================================
// EXAMPLE 3: Generate with Sidebar
// ============================================================================

function example3_SidebarLayout() {
  console.log('=== Example 3: Sidebar Layout ===\n')

  const plan: PlannerOutput = {
    layout: 'sidebar-layout',
    components: [
      {
        type: 'Sidebar',
        props: {
          logo: 'MyApp',
          items: [
            { id: 'home', label: 'Home', icon: '🏠', active: true },
            { id: 'settings', label: 'Settings', icon: '⚙️', active: false },
          ],
        },
        position: 0,
      },
      { type: 'Card', props: {}, position: 1 },
      { type: 'CardHeader', props: { title: 'Content' }, position: 2 },
    ],
    reasoning: 'Sidebar navigation with content',
    requiresModification: false,
  }

  const result = generate({ plan })
  console.log('Layout:', plan.layout)
  console.log('Components:', result.usedComponents.join(', '))
  console.log('\n')
}

// ============================================================================
// RUN EXAMPLES
// ============================================================================

async function runExamples() {
  console.log('\n🚀 Generator Agent Examples\n')
  console.log('='.repeat(60))
  console.log('\n')

  example1_LoginForm()
  example2_Dashboard()
  example3_SidebarLayout()

  console.log('='.repeat(60))
  console.log('\n✅ Examples completed!\n')
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runExamples().catch(console.error)
}

export { example1_LoginForm, example2_Dashboard, example3_SidebarLayout }
