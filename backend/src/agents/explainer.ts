/**
 * Explainer Agent - Generates human-readable explanations of UI plans and code
 * 
 * This agent explains design decisions, component choices, and changes
 * in plain English without technical jargon.
 */

import { PlannerOutput } from './planner.js'

// ============================================================================
// INTERFACES
// ============================================================================

export interface ExplainerInput {
  plan: PlannerOutput
  generatedCode: string
  previousVersion?: string
  userIntent: string
}

export interface Decision {
  choice: string
  reason: string
}

export interface Change {
  type: 'added' | 'removed' | 'modified'
  description: string
}

export interface ExplainerOutput {
  summary: string
  decisions: Decision[]
  changes?: Change[]
  componentUsage: Record<string, string>
}

// ============================================================================
// PROMPT TEMPLATES
// ============================================================================

const SYSTEM_PROMPT = `You are a UI design explainer that helps users understand design decisions.

Your job is to explain:
1. Why specific components were chosen
2. Why a particular layout was selected
3. What each component does in simple terms
4. If this is a modification, what changed and why

RULES:
- Use plain English, NO technical jargon
- Be concise but informative
- Focus on the "why" not the "how"
- Explain benefits to the user
- If comparing versions, clearly explain what changed

OUTPUT FORMAT:
Return ONLY valid JSON matching this structure:
{
  "summary": "Brief overview of the design in 1-2 sentences",
  "decisions": [
    {
      "choice": "What was chosen (e.g., 'Used a Card component')",
      "reason": "Why it was chosen (e.g., 'Cards help organize information clearly')"
    }
  ],
  "changes": [
    {
      "type": "added" | "removed" | "modified",
      "description": "What changed in plain English"
    }
  ],
  "componentUsage": {
    "ComponentName": "What this component does in this context"
  }
}

TONE: Friendly, helpful, educational - like explaining to a friend.`

const FEW_SHOT_EXAMPLES = `
EXAMPLE 1: Login Page
User Intent: "Create a login page"
Components: Card, CardHeader, Input (email), Input (password), Button

Output:
{
  "summary": "Created a simple login form with email and password fields, organized in a card for a clean look.",
  "decisions": [
    {
      "choice": "Used a Card component",
      "reason": "Cards help group related items together and make the form stand out from the background"
    },
    {
      "choice": "Added email and password inputs",
      "reason": "These are the standard fields users expect for logging in"
    },
    {
      "choice": "Placed a button at the bottom",
      "reason": "Users naturally look at the bottom of a form to submit it"
    },
    {
      "choice": "Used single-column layout",
      "reason": "Keeps the focus on one task - logging in - without distractions"
    }
  ],
  "componentUsage": {
    "Card": "Creates a container that makes the login form stand out",
    "CardHeader": "Shows the 'Login' title so users know what this form is for",
    "Input": "Lets users type in their email and password",
    "Button": "Submits the login information when clicked"
  }
}

EXAMPLE 2: Dashboard
User Intent: "Build a dashboard with sales chart"
Components: Navbar, Card, Chart

Output:
{
  "summary": "Built a dashboard with navigation at the top and a sales chart displayed in a card below.",
  "decisions": [
    {
      "choice": "Added a navigation bar at the top",
      "reason": "Helps users move between different sections of your app"
    },
    {
      "choice": "Used a grid layout",
      "reason": "Makes it easy to add more cards later and keeps everything organized"
    },
    {
      "choice": "Put the chart inside a card",
      "reason": "Cards make data easier to read by separating it from other content"
    },
    {
      "choice": "Used a bar chart",
      "reason": "Bar charts are great for comparing values like monthly sales"
    }
  ],
  "componentUsage": {
    "Navbar": "Provides navigation links and shows who's logged in",
    "Card": "Contains and organizes the sales chart",
    "Chart": "Displays sales data visually so trends are easy to spot"
  }
}

EXAMPLE 3: Adding Delete Button (Iteration)
User Intent: "Add a delete button to the table"
Previous: Table with user data
New: Table with user data + Delete button

Output:
{
  "summary": "Added a delete button to let you remove items from the table.",
  "decisions": [
    {
      "choice": "Used a danger-styled button",
      "reason": "Red color warns users that this action is permanent"
    },
    {
      "choice": "Made the button small",
      "reason": "Keeps it from overwhelming the table while still being clickable"
    }
  ],
  "changes": [
    {
      "type": "added",
      "description": "Added a red delete button that appears next to each row"
    }
  ],
  "componentUsage": {
    "Button": "Lets users delete items with a single click"
  }
}
`

// ============================================================================
// DIFF ANALYSIS
// ============================================================================

/**
 * Analyze differences between previous and current code
 */
function analyzeDiff(previousCode: string, currentCode: string): Change[] {
  const changes: Change[] = []

  // Simple component detection
  const componentPattern = /<([A-Z][a-zA-Z]*)/g
  
  const prevComponents = new Set<string>()
  const currComponents = new Set<string>()

  let match
  while ((match = componentPattern.exec(previousCode)) !== null) {
    prevComponents.add(match[1])
  }

  componentPattern.lastIndex = 0
  while ((match = componentPattern.exec(currentCode)) !== null) {
    currComponents.add(match[1])
  }

  // Find added components
  for (const component of currComponents) {
    if (!prevComponents.has(component)) {
      changes.push({
        type: 'added',
        description: `Added ${component} component to the page`,
      })
    }
  }

  // Find removed components
  for (const component of prevComponents) {
    if (!currComponents.has(component)) {
      changes.push({
        type: 'removed',
        description: `Removed ${component} component from the page`,
      })
    }
  }

  // Detect modifications (simplified)
  if (previousCode.length !== currentCode.length && changes.length === 0) {
    changes.push({
      type: 'modified',
      description: 'Updated the existing components with new content',
    })
  }

  return changes
}

// ============================================================================
// LLM INTEGRATION
// ============================================================================

interface LLMConfig {
  apiKey: string
  model?: string
}

/**
 * Call LLM to generate explanation
 */
async function callLLM(input: ExplainerInput, config: LLMConfig): Promise<string> {
  const { apiKey, model = 'gpt-4' } = config

  const hasChanges = !!input.previousVersion
  const changes = hasChanges && input.previousVersion
    ? analyzeDiff(input.previousVersion, input.generatedCode)
    : []

  const userPrompt = `
User Intent: "${input.userIntent}"
Layout: ${input.plan.layout}
Components Used: ${input.plan.components.map(c => c.type).join(', ')}
${hasChanges ? `\nThis is a modification. Changes detected: ${changes.length}` : ''}

Generate a friendly explanation of this design.
`

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + '\n\n' + FEW_SHOT_EXAMPLES },
    { role: 'user', content: userPrompt },
  ]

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
      max_tokens: 1500,
    }),
  })

  if (!response.ok) {
    throw new Error(`LLM API error: ${response.statusText}`)
  }

  const data = await response.json() as any
  return data.choices[0].message.content as string
}

// ============================================================================
// EXPLANATION GENERATION
// ============================================================================

/**
 * Parse JSON response from LLM
 */
function parseExplanation(response: string): ExplainerOutput {
  // Remove markdown code blocks if present
  let jsonStr = response.trim()
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1]
  }

  try {
    return JSON.parse(jsonStr) as ExplainerOutput
  } catch (error) {
    throw new Error(`Failed to parse explanation: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Generate explanation using LLM
 */
export async function generateExplanation(
  input: ExplainerInput,
  config: LLMConfig
): Promise<ExplainerOutput> {
  const response = await callLLM(input, config)
  const explanation = parseExplanation(response)

  // Add diff analysis if this is a modification
  if (input.previousVersion) {
    const changes = analyzeDiff(input.previousVersion, input.generatedCode)
    explanation.changes = changes
  }

  return explanation
}

/**
 * Mock explanation generator for testing
 */
export function mockGenerateExplanation(input: ExplainerInput): ExplainerOutput {
  const componentTypes = [...new Set(input.plan.components.map(c => c.type))]
  const hasChanges = !!input.previousVersion

  // Generate component usage descriptions
  const componentUsage: Record<string, string> = {}
  const usageDescriptions: Record<string, string> = {
    Button: 'Lets users take actions with a single click',
    Card: 'Organizes content in a clean, contained area',
    CardHeader: 'Shows the title of the section',
    CardContent: 'Contains the main information',
    CardFooter: 'Holds action buttons at the bottom',
    Input: 'Lets users type in information',
    Table: 'Displays data in rows and columns for easy reading',
    Modal: 'Shows important messages or forms on top of the page',
    Sidebar: 'Provides navigation links on the side',
    Navbar: 'Shows navigation and user info at the top',
    Chart: 'Displays data visually to spot trends easily',
  }

  for (const type of componentTypes) {
    componentUsage[type] = usageDescriptions[type] || 'Helps organize the page'
  }

  // Generate decisions
  const decisions: Decision[] = []

  // Layout decision
  const layoutReasons: Record<string, string> = {
    'single-column': 'Keeps the focus on one task without distractions',
    'sidebar-layout': 'Provides easy navigation while showing content',
    'dashboard-grid': 'Organizes multiple pieces of information in a scannable way',
    'split-pane': 'Lets users compare or work with two things side by side',
  }

  decisions.push({
    choice: `Used ${input.plan.layout.replace('-', ' ')} layout`,
    reason: layoutReasons[input.plan.layout] || 'Best fits the content structure',
  })

  // Component decisions
  if (componentTypes.includes('Card')) {
    decisions.push({
      choice: 'Used Card components',
      reason: 'Cards help group related information and make it easier to scan',
    })
  }

  if (componentTypes.includes('Input')) {
    decisions.push({
      choice: 'Added input fields',
      reason: 'Lets users enter the information you need',
    })
  }

  if (componentTypes.includes('Button')) {
    decisions.push({
      choice: 'Included action buttons',
      reason: 'Gives users a clear way to submit or take action',
    })
  }

  // Generate summary
  let summary = ''
  if (hasChanges) {
    summary = `Updated the page based on your request: ${input.userIntent.toLowerCase()}`
  } else {
    summary = `Created a ${input.plan.layout.replace('-', ' ')} with ${componentTypes.length} component${componentTypes.length > 1 ? 's' : ''} to ${input.userIntent.toLowerCase()}`
  }

  // Generate changes if this is a modification
  let changes: Change[] | undefined
  if (hasChanges && input.previousVersion) {
    changes = analyzeDiff(input.previousVersion, input.generatedCode)
  }

  return {
    summary,
    decisions,
    changes,
    componentUsage,
  }
}

// ============================================================================
// STREAMING SUPPORT
// ============================================================================

export type ExplanationChunk = 
  | { type: 'summary', content: string }
  | { type: 'decision', content: Decision }
  | { type: 'change', content: Change }
  | { type: 'usage', component: string, description: string }
  | { type: 'complete' }

/**
 * Stream explanation in chunks for real-time display
 */
export async function* streamExplanation(
  input: ExplainerInput,
  config: LLMConfig
): AsyncGenerator<ExplanationChunk> {
  // For now, generate full explanation and yield in chunks
  // In production, this would use streaming API
  const explanation = await generateExplanation(input, config)

  // Yield summary
  yield { type: 'summary', content: explanation.summary }

  // Yield decisions one by one
  for (const decision of explanation.decisions) {
    yield { type: 'decision', content: decision }
    await new Promise(resolve => setTimeout(resolve, 100)) // Simulate streaming
  }

  // Yield changes if present
  if (explanation.changes) {
    for (const change of explanation.changes) {
      yield { type: 'change', content: change }
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  // Yield component usage
  for (const [component, description] of Object.entries(explanation.componentUsage)) {
    yield { type: 'usage', component, description }
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  // Signal completion
  yield { type: 'complete' }
}

/**
 * Mock streaming for testing
 */
export async function* mockStreamExplanation(
  input: ExplainerInput
): AsyncGenerator<ExplanationChunk> {
  const explanation = mockGenerateExplanation(input)

  yield { type: 'summary', content: explanation.summary }

  for (const decision of explanation.decisions) {
    yield { type: 'decision', content: decision }
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  if (explanation.changes) {
    for (const change of explanation.changes) {
      yield { type: 'change', content: change }
      await new Promise(resolve => setTimeout(resolve, 50))
    }
  }

  for (const [component, description] of Object.entries(explanation.componentUsage)) {
    yield { type: 'usage', component, description }
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  yield { type: 'complete' }
}
