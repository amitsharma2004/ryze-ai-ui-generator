# Generator Agent Documentation

## Overview

The Generator Agent converts structured UI plans into safe, validated React code using template-based generation with strict safety checks.

## Architecture

```
Plan → Validation → Template Selection → Code Generation → Safety Checks → Output
```

## Interfaces

### GeneratorInput
```typescript
interface GeneratorInput {
  plan: PlannerOutput          // Structured UI plan
  existingCode?: string        // Optional existing code for modifications
}
```

### GeneratorOutput
```typescript
interface GeneratorOutput {
  code: string                 // Generated React component code
  imports: string[]            // Required import statements
  usedComponents: string[]     // List of components used
  isModification: boolean      // Whether this modifies existing code
}
```

## Features

### 1. Template-Based Generation

Uses predefined templates for:
- Layout structures (single-column, sidebar, dashboard, split-pane)
- Component patterns (Button, Card, Input, etc.)
- State management (useState hooks)
- Event handlers

### 2. Strict Validation

- Component whitelist enforcement
- Required props validation
- Syntax balance checking
- Dangerous pattern detection

### 3. Safety Checks

Blocks dangerous code patterns:
- `eval()`
- `Function()`
- `setTimeout/setInterval` with string arguments
- `__proto__` manipulation
- External imports (except React and UI components)

### 4. Surgical Modifications

When `existingCode` is provided:
- Performs targeted modifications
- Preserves existing structure
- Appends new components
- Maintains code integrity

## Usage

### Basic Generation

```typescript
import { generate } from './agents/generator'

const plan = {
  layout: 'single-column',
  components: [
    { type: 'Button', props: { variant: 'primary' }, position: 0 }
  ],
  reasoning: 'Simple button',
  requiresModification: false
}

const result = generate({ plan })
console.log(result.code)
```

### Complete File Generation

```typescript
import { generateCompleteFile } from './agents/generator'

const file = generateCompleteFile({ plan })
// Includes imports and export statement
```

### Code Modification

```typescript
const existingCode = `
export function MyComponent() {
  return <div>Existing content</div>
}
`

const result = generate({ 
  plan: modificationPlan,
  existingCode 
})
```

## API Endpoints

### Generate Code
```bash
POST /api/generator/generate
Content-Type: application/json

{
  "plan": { ... },
  "fullFile": true
}
```

Response:
```json
{
  "success": true,
  "data": {
    "code": "...",
    "imports": ["..."],
    "usedComponents": ["Button", "Card"],
    "isModification": false
  }
}
```

### Validate Code
```bash
POST /api/generator/validate-code
Content-Type: application/json

{
  "code": "..."
}
```

Response:
```json
{
  "success": true,
  "data": {
    "safe": true,
    "violations": [],
    "syntaxBalanced": true
  }
}
```

## Templates

### Layout Templates

Located in `/backend/src/templates/component-templates.ts`

1. **single-column**: Centered vertical layout
2. **sidebar-layout**: Sidebar + main content
3. **dashboard-grid**: Responsive grid layout
4. **split-pane**: Two-column layout

### Component Patterns

Each component has a template with:
- JSX structure
- Prop placeholders
- Event handler references

Example:
```typescript
Button: {
  template: '<Button variant="{variant}" size="{size}">{children}</Button>'
}
```

### State Templates

Predefined state management patterns:
- `inputState`: Value and onChange handler
- `modalState`: isOpen and close handler
- `sidebarState`: Items and click handler
- `navbarState`: Links, user, and handlers
- `chartState`: Data array

## Validation Rules

### Component Validation
1. Type must be in COMPONENT_WHITELIST
2. Required props must be present
3. Props must match component interface

### Code Safety
1. No dangerous functions (eval, Function)
2. No prototype manipulation
3. Only allowed imports
4. Balanced syntax (braces, parens, tags)

### Syntax Validation
- Balanced braces `{}`
- Balanced parentheses `()`
- Balanced JSX tags `<Component></Component>`

## Error Handling

### Common Errors

1. **Invalid Component**
   ```
   Error: Invalid component: CustomButton. Must be from whitelist
   ```

2. **Missing Required Prop**
   ```
   Error: Component CardHeader missing required prop: title
   ```

3. **Dangerous Code Pattern**
   ```
   Error: Dangerous code pattern detected: eval
   ```

4. **Syntax Error**
   ```
   Error: Unbalanced braces in generated code
   ```

## Testing

Run tests:
```bash
npm test -- generator.test.ts
```

Test coverage:
- ✅ Basic code generation
- ✅ All layout types
- ✅ Component validation
- ✅ Safety checks
- ✅ State management
- ✅ Component ordering
- ✅ Error handling

## Best Practices

1. **Always validate plans** before generation
2. **Use fullFile option** for complete components
3. **Test generated code** before deployment
4. **Review modifications** carefully
5. **Monitor for safety violations**

## Examples

See `/backend/examples/generator-usage.ts` for:
- Login form generation
- Dashboard generation
- Sidebar layout generation
- Error handling examples

## Future Enhancements

- [ ] AST-based code manipulation (Babel/recast)
- [ ] More sophisticated modification logic
- [ ] TypeScript code generation
- [ ] CSS-in-JS support
- [ ] Component prop type checking
- [ ] Code formatting (Prettier integration)
