import { COMPONENT_WHITELIST } from '../../../shared/components.js'

/**
 * Planner Agent - Converts user intent to UI component plans
 * 
 * This agent analyzes user requirements and generates structured plans
 * for UI layouts using only whitelisted components.
 */

// ============================================================================
// INTERFACES
// ============================================================================

export interface PlannerInput {
  userIntent: string
  currentUI?: string
  iterationMode?: boolean
}

export interface ComponentPlan {
  type: string
  props: Record<string, any>
  position: number
}

export type LayoutType = 'single-column' | 'sidebar-layout' | 'dashboard-grid' | 'split-pane'

export interface PlannerOutput {
  layout: LayoutType
  components: ComponentPlan[]
  reasoning: string
  requiresModification: boolean
}

// ============================================================================
// PROMPT TEMPLATES
// ============================================================================

const SYSTEM_PROMPT = `You are a UI planning agent for a MERN stack application with a FIXED component library.

COMPONENT WHITELIST (ONLY these components are allowed):
- Button (variants: primary, secondary, ghost, danger; sizes: sm, md, lg)
- Card (with CardHeader, CardContent, CardFooter subcomponents)
- Input (types: text, email, password, number; states: default, error, disabled)
- Table (with TableHead, TableBody, TableRow, TableCell)
- Modal (with open/close, header, footer actions)
- Sidebar (collapsible, with navigation items)
- Navbar (with logo, links, user menu)
- Chart (bar/line types)

LAYOUT OPTIONS:
- single-column: Simple vertical stack of components
- sidebar-layout: Sidebar navigation + main content area
- dashboard-grid: Grid layout for multiple cards/charts
- split-pane: Two-column layout with different content

RULES:
1. ONLY use components from the whitelist
2. Props must match the component's fixed interface
3. No inline styles or custom components
4. Position numbers determine rendering order (0-indexed)
5. Reasoning must explain layout and component choices

OUTPUT FORMAT:
Return ONLY valid JSON matching this structure:
{
  "layout": "single-column" | "sidebar-layout" | "dashboard-grid" | "split-pane",
  "components": [
    {
      "type": "ComponentName",
      "props": { /* component-specific props */ },
      "position": 0
    }
  ],
  "reasoning": "Explanation of design decisions",
  "requiresModification": false
}

If iterationMode is true and currentUI is provided, analyze the existing UI and suggest modifications.
Set requiresModification to true if changes are needed.`

const FEW_SHOT_EXAMPLES = `
EXAMPLE 1:
User Intent: "Create a login page"
Output:
{
  "layout": "single-column",
  "components": [
    {
      "type": "Card",
      "props": {},
      "position": 0
    },
    {
      "type": "CardHeader",
      "props": { "title": "Login" },
      "position": 1
    },
    {
      "type": "CardContent",
      "props": {},
      "position": 2
    },
    {
      "type": "Input",
      "props": {
        "type": "email",
        "label": "Email",
        "placeholder": "Enter your email"
      },
      "position": 3
    },
    {
      "type": "Input",
      "props": {
        "type": "password",
        "label": "Password",
        "placeholder": "Enter your password"
      },
      "position": 4
    },
    {
      "type": "CardFooter",
      "props": {},
      "position": 5
    },
    {
      "type": "Button",
      "props": {
        "variant": "primary",
        "size": "md"
      },
      "position": 6
    }
  ],
  "reasoning": "Single-column layout with a Card component for the login form. Includes email and password inputs with a primary button for submission.",
  "requiresModification": false
}

EXAMPLE 2:
User Intent: "Build a dashboard with sales chart and user table"
Output:
{
  "layout": "dashboard-grid",
  "components": [
    {
      "type": "Navbar",
      "props": {
        "logo": "Dashboard",
        "links": [
          { "id": "home", "label": "Home", "active": true },
          { "id": "analytics", "label": "Analytics", "active": false }
        ],
        "user": { "name": "Admin", "avatar": "AD" }
      },
      "position": 0
    },
    {
      "type": "Card",
      "props": {},
      "position": 1
    },
    {
      "type": "CardHeader",
      "props": { "title": "Sales Overview" },
      "position": 2
    },
    {
      "type": "CardContent",
      "props": {},
      "position": 3
    },
    {
      "type": "Chart",
      "props": {
        "type": "bar",
        "data": [],
        "title": "Monthly Sales"
      },
      "position": 4
    },
    {
      "type": "Card",
      "props": {},
      "position": 5
    },
    {
      "type": "CardHeader",
      "props": { "title": "Recent Users" },
      "position": 6
    },
    {
      "type": "CardContent",
      "props": {},
      "position": 7
    },
    {
      "type": "Table",
      "props": {},
      "position": 8
    }
  ],
  "reasoning": "Dashboard grid layout with navbar at top. Two cards: one for sales chart and one for user table. Grid layout allows flexible arrangement of dashboard widgets.",
  "requiresModification": false
}

EXAMPLE 3:
User Intent: "Add a delete button to the user table"
Current UI: "{ layout: 'single-column', components: [Table with user data] }"
Iteration Mode: true
Output:
{
  "layout": "single-column",
  "components": [
    {
      "type": "Table",
      "props": {},
      "position": 0
    },
    {
      "type": "Button",
      "props": {
        "variant": "danger",
        "size": "sm"
      },
      "position": 1
    }
  ],
  "reasoning": "Added a danger variant button for delete action. Small size appropriate for table row actions. Positioned after table.",
  "requiresModification": true
}
`

// ============================================================================
// LLM INTEGRATION
// ============================================================================

interface LLMConfig {
  apiKey: string
  model?: string
  maxRetries?: number
}

/**
 * Call LLM API to generate UI plan
 */
async function callLLM(
  input: PlannerInput,
  config: LLMConfig
): Promise<string> {
  const { apiKey, model = 'gpt-4', maxRetries = 3 } = config

  const userPrompt = `
User Intent: "${input.userIntent}"
${input.currentUI ? `Current UI: ${input.currentUI}` : ''}
${input.iterationMode ? 'Iteration Mode: true' : ''}

Generate a UI plan following the rules and format specified.
`

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + '\n\n' + FEW_SHOT_EXAMPLES },
    { role: 'user', content: userPrompt },
  ]

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 2000,
        }),
      })

      if (!response.ok) {
        throw new Error(`LLM API error: ${response.statusText}`)
      }

      const data = await response.json() as any
      return data.choices[0].message.content as string
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error
      }
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)))
    }
  }

  throw new Error('Failed to get response from LLM')
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate component type against whitelist
 */
function isValidComponent(type: string): boolean {
  return COMPONENT_WHITELIST.includes(type as any)
}

/**
 * Validate plan structure and components
 */
export function validatePlan(plan: any): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  // Check required fields
  if (!plan.layout) {
    errors.push('Missing required field: layout')
  }

  if (!Array.isArray(plan.components)) {
    errors.push('components must be an array')
  }

  if (!plan.reasoning) {
    errors.push('Missing required field: reasoning')
  }

  if (typeof plan.requiresModification !== 'boolean') {
    errors.push('requiresModification must be a boolean')
  }

  // Validate layout type
  const validLayouts: LayoutType[] = [
    'single-column',
    'sidebar-layout',
    'dashboard-grid',
    'split-pane',
  ]
  if (plan.layout && !validLayouts.includes(plan.layout)) {
    errors.push(`Invalid layout: ${plan.layout}`)
  }

  // Validate components
  if (Array.isArray(plan.components)) {
    plan.components.forEach((component: any, index: number) => {
      if (!component.type) {
        errors.push(`Component at index ${index} missing type`)
      } else if (!isValidComponent(component.type)) {
        errors.push(
          `Component at index ${index} uses invalid type: ${component.type}. Must be from whitelist.`
        )
      }

      if (typeof component.position !== 'number') {
        errors.push(`Component at index ${index} missing or invalid position`)
      }

      if (!component.props || typeof component.props !== 'object') {
        errors.push(`Component at index ${index} missing or invalid props`)
      }
    })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Parse JSON with retry logic for malformed responses
 */
export function planToJSON(response: string): PlannerOutput {
  // Try to extract JSON from markdown code blocks
  let jsonStr = response.trim()

  // Remove markdown code blocks if present
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1]
  }

  try {
    const parsed = JSON.parse(jsonStr)
    return parsed as PlannerOutput
  } catch (error) {
    throw new Error(`Failed to parse JSON: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// ============================================================================
// MAIN PLANNER FUNCTION
// ============================================================================

/**
 * Generate UI plan from user intent
 */
export async function generatePlan(
  input: PlannerInput,
  config: LLMConfig
): Promise<PlannerOutput> {
  // Call LLM
  const response = await callLLM(input, config)

  // Parse JSON
  const plan = planToJSON(response)

  // Validate plan
  const validation = validatePlan(plan)
  if (!validation.valid) {
    throw new Error(`Invalid plan: ${validation.errors.join(', ')}`)
  }

  return plan
}

/**
 * Mock planner for testing without LLM API
 */
export function mockGeneratePlan(input: PlannerInput): PlannerOutput {
  // Simple rule-based mock for testing
  if (input.userIntent.toLowerCase().includes('login')) {
    return {
      layout: 'single-column',
      components: [
        { type: 'Card', props: {}, position: 0 },
        { type: 'CardHeader', props: { title: 'Login' }, position: 1 },
        { type: 'CardContent', props: {}, position: 2 },
        { type: 'Input', props: { type: 'email', label: 'Email' }, position: 3 },
        { type: 'Input', props: { type: 'password', label: 'Password' }, position: 4 },
        { type: 'Button', props: { variant: 'primary', size: 'md' }, position: 5 },
      ],
      reasoning: 'Login form with email and password inputs',
      requiresModification: false,
    }
  }

  if (input.userIntent.toLowerCase().includes('dashboard')) {
    return {
      layout: 'dashboard-grid',
      components: [
        { type: 'Navbar', props: { logo: 'Dashboard', links: [], user: { name: 'User', avatar: 'U' } }, position: 0 },
        { type: 'Card', props: {}, position: 1 },
        { type: 'Chart', props: { type: 'bar', data: [] }, position: 2 },
      ],
      reasoning: 'Dashboard with navbar and chart',
      requiresModification: false,
    }
  }

  return {
    layout: 'single-column',
    components: [],
    reasoning: 'Default empty plan',
    requiresModification: false,
  }
}
