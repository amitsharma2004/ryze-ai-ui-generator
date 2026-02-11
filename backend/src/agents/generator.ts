/**
 * Generator Agent - Converts UI plans to React code
 * 
 * This agent generates safe, validated React code from structured plans.
 * Uses template-based generation with strict safety checks.
 */

import { PlannerOutput, ComponentPlan } from './planner.js'
import { COMPONENT_WHITELIST } from '../../../shared/components.js'
import {
  LAYOUT_TEMPLATES,
  COMPONENT_PATTERNS,
  STATE_TEMPLATES,
  generateImports,
  getRequiredState,
} from '../templates/component-templates.js'

// ============================================================================
// INTERFACES
// ============================================================================

export interface GeneratorInput {
  plan: PlannerOutput
  existingCode?: string
}

export interface GeneratorOutput {
  code: string
  imports: string[]
  usedComponents: string[]
  isModification: boolean
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate component against whitelist
 */
function validateComponent(componentType: string): void {
  if (!COMPONENT_WHITELIST.includes(componentType as any)) {
    throw new Error(
      `Invalid component: ${componentType}. Must be from whitelist: ${COMPONENT_WHITELIST.join(', ')}`
    )
  }
}

/**
 * Validate props against component interface
 */
function validateProps(componentType: string, props: Record<string, any>): void {
  // Basic prop validation - can be extended with more specific rules
  const requiredProps: Record<string, string[]> = {
    CardHeader: ['title'],
    Input: [],
    Button: [],
    Chart: ['type', 'data'],
    Sidebar: ['logo', 'items'],
    Navbar: ['logo', 'links', 'user'],
  }

  const required = requiredProps[componentType] || []
  
  for (const prop of required) {
    if (!(prop in props)) {
      throw new Error(`Component ${componentType} missing required prop: ${prop}`)
    }
  }
}

/**
 * Check for dangerous code patterns
 */
function validateCodeSafety(code: string): void {
  const dangerousPatterns = [
    /eval\s*\(/,
    /Function\s*\(/,
    /setTimeout\s*\(\s*["'`]/,
    /setInterval\s*\(\s*["'`]/,
    /__proto__/,
    /constructor\s*\[/,
    /import\s+.*\s+from\s+['"](?!react|@\/components\/ui)/,
  ]

  for (const pattern of dangerousPatterns) {
    if (pattern.test(code)) {
      throw new Error(`Dangerous code pattern detected: ${pattern.source}`)
    }
  }
}

/**
 * Basic syntax validation
 */
function validateSyntax(code: string): void {
  // Check for balanced braces
  const openBraces = (code.match(/{/g) || []).length
  const closeBraces = (code.match(/}/g) || []).length
  
  if (openBraces !== closeBraces) {
    throw new Error('Unbalanced braces in generated code')
  }

  // Check for balanced parentheses
  const openParens = (code.match(/\(/g) || []).length
  const closeParens = (code.match(/\)/g) || []).length
  
  if (openParens !== closeParens) {
    throw new Error('Unbalanced parentheses in generated code')
  }

  // Check for JSX tag balance
  const openTags = (code.match(/<[A-Z][a-zA-Z]*[^/>]*>/g) || []).length
  const closeTags = (code.match(/<\/[A-Z][a-zA-Z]*>/g) || []).length
  const selfClosing = (code.match(/<[A-Z][a-zA-Z]*[^>]*\/>/g) || []).length
  
  if (openTags !== closeTags + selfClosing) {
    throw new Error('Unbalanced JSX tags in generated code')
  }
}

// ============================================================================
// CODE GENERATION
// ============================================================================

/**
 * Generate JSX for a single component
 */
function generateComponentJSX(component: ComponentPlan, indent: string = '      '): string {
  validateComponent(component.type)
  validateProps(component.type, component.props)

  const pattern = COMPONENT_PATTERNS[component.type]
  if (!pattern) {
    throw new Error(`No template found for component: ${component.type}`)
  }

  let jsx = pattern.template

  // Replace prop placeholders
  for (const [key, value] of Object.entries(component.props)) {
    const placeholder = `{${key}}`
    if (typeof value === 'string') {
      jsx = jsx.replace(placeholder, value)
    }
  }

  // Handle children placeholder
  if (jsx.includes('{children}')) {
    const childContent = component.props.children || ''
    jsx = jsx.replace('{children}', childContent)
  }

  // Add indentation
  const lines = jsx.split('\n')
  return lines.map(line => indent + line).join('\n')
}

/**
 * Group components by their container relationships
 */
function groupComponents(components: ComponentPlan[]): {
  navbar?: ComponentPlan[]
  sidebar?: ComponentPlan[]
  main: ComponentPlan[]
  leftPane?: ComponentPlan[]
  rightPane?: ComponentPlan[]
} {
  const sorted = [...components].sort((a, b) => a.position - b.position)
  
  const groups = {
    navbar: [] as ComponentPlan[],
    sidebar: [] as ComponentPlan[],
    main: [] as ComponentPlan[],
    leftPane: [] as ComponentPlan[],
    rightPane: [] as ComponentPlan[],
  }

  for (const component of sorted) {
    if (component.type === 'Navbar') {
      groups.navbar.push(component)
    } else if (component.type === 'Sidebar') {
      groups.sidebar.push(component)
    } else {
      groups.main.push(component)
    }
  }

  return groups
}

/**
 * Generate state declarations
 */
function generateStateDeclarations(components: ComponentPlan[]): string {
  const stateNeeded = new Set<string>()

  for (const component of components) {
    const requiredState = getRequiredState(component.type)
    requiredState.forEach(state => stateNeeded.add(state))
  }

  if (stateNeeded.size === 0) {
    return ''
  }

  const stateCode = Array.from(stateNeeded)
    .map(stateName => STATE_TEMPLATES[stateName as keyof typeof STATE_TEMPLATES])
    .filter(Boolean)
    .join('\n\n  ')

  return `  ${stateCode}\n`
}

/**
 * Generate complete component code
 */
export function generateCode(plan: PlannerOutput): string {
  // Validate all components first
  for (const component of plan.components) {
    validateComponent(component.type)
    validateProps(component.type, component.props)
  }

  // Get base template
  let template = LAYOUT_TEMPLATES[plan.layout]
  if (!template) {
    throw new Error(`No template found for layout: ${plan.layout}`)
  }

  // Group components
  const groups = groupComponents(plan.components)

  // Generate component JSX
  const mainComponents = groups.main
    .map(c => generateComponentJSX(c))
    .join('\n')

  // Replace placeholders based on layout
  if (plan.layout === 'sidebar-layout' && groups.sidebar.length > 0) {
    const sidebarJSX = groups.sidebar.map(c => generateComponentJSX(c, '      ')).join('\n')
    template = template.replace('      {/* SIDEBAR_PLACEHOLDER */}', sidebarJSX)
  }

  if (plan.layout === 'dashboard-grid' && groups.navbar.length > 0) {
    const navbarJSX = groups.navbar.map(c => generateComponentJSX(c, '      ')).join('\n')
    template = template.replace('      {/* NAVBAR_PLACEHOLDER */}', navbarJSX)
  }

  if (plan.layout === 'split-pane') {
    const half = Math.ceil(groups.main.length / 2)
    const leftComponents = groups.main.slice(0, half)
    const rightComponents = groups.main.slice(half)

    const leftJSX = leftComponents.map(c => generateComponentJSX(c, '        ')).join('\n')
    const rightJSX = rightComponents.map(c => generateComponentJSX(c, '        ')).join('\n')

    template = template.replace('        {/* LEFT_PANE_PLACEHOLDER */}', leftJSX)
    template = template.replace('        {/* RIGHT_PANE_PLACEHOLDER */}', rightJSX)
  } else {
    template = template.replace('      {/* COMPONENTS_PLACEHOLDER */}', mainComponents)
  }

  // Generate state declarations
  const stateCode = generateStateDeclarations(plan.components)

  // Insert state into component
  const functionStart = template.indexOf('{')
  const beforeState = template.slice(0, functionStart + 1)
  const afterState = template.slice(functionStart + 1)

  const finalCode = beforeState + '\n' + stateCode + afterState

  return finalCode
}

/**
 * Perform surgical modification of existing code
 */
function modifyExistingCode(existingCode: string, plan: PlannerOutput): string {
  // For modifications, we append new components to the existing structure
  // This is a simplified approach - a full implementation would use AST manipulation

  if (!existingCode.includes('return')) {
    throw new Error('Invalid existing code: no return statement found')
  }

  // Find the main return statement
  const returnIndex = existingCode.lastIndexOf('return')
  const closingBraceIndex = existingCode.lastIndexOf('}')

  // Generate new component JSX
  const newComponents = plan.components
    .map(c => generateComponentJSX(c))
    .join('\n')

  // Insert before the closing of the return statement
  const beforeReturn = existingCode.slice(0, closingBraceIndex - 1)
  const afterReturn = existingCode.slice(closingBraceIndex - 1)

  return beforeReturn + '\n' + newComponents + '\n' + afterReturn
}

// ============================================================================
// MAIN GENERATOR FUNCTION
// ============================================================================

/**
 * Generate React code from plan
 */
export function generate(input: GeneratorInput): GeneratorOutput {
  const { plan, existingCode } = input

  let code: string
  let isModification = false

  try {
    if (existingCode && plan.requiresModification) {
      // Surgical modification
      code = modifyExistingCode(existingCode, plan)
      isModification = true
    } else {
      // Full generation
      code = generateCode(plan)
      isModification = false
    }

    // Validate safety
    validateCodeSafety(code)
    validateSyntax(code)

    // Extract used components
    const usedComponents = [...new Set(plan.components.map(c => c.type))]

    // Generate imports
    const imports = [generateImports(usedComponents)]

    return {
      code,
      imports,
      usedComponents,
      isModification,
    }
  } catch (error) {
    throw new Error(
      `Code generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

/**
 * Generate complete file with imports
 */
export function generateCompleteFile(input: GeneratorInput): string {
  const output = generate(input)
  
  return `${output.imports.join('\n')}

${output.code}

export default GeneratedComponent
`
}
