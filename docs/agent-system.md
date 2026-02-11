# Agent System Documentation

## Overview

The agent system is a two-stage pipeline that converts natural language user intents into safe, validated React code.

## Architecture

```
User Intent → Planner Agent → UI Plan → Generator Agent → React Code
```

### Stage 1: Planner Agent
Converts natural language to structured UI plans.

**Input:** User intent (e.g., "Create a login page")  
**Output:** Structured plan with layout and components  
**Technology:** LLM-powered (OpenAI GPT-4) with fallback to mock mode

### Stage 2: Generator Agent
Converts structured plans to React code.

**Input:** UI plan from planner  
**Output:** Safe, validated React component code  
**Technology:** Template-based generation with AST validation

## Components

### 1. Planner Agent (`/backend/src/agents/planner.ts`)

**Purpose:** Analyze user intent and generate component plans

**Key Features:**
- LLM integration with retry logic
- Component whitelist enforcement
- Few-shot prompt engineering
- JSON parsing with markdown extraction
- Plan validation

**Interfaces:**
```typescript
interface PlannerInput {
  userIntent: string
  currentUI?: string
  iterationMode?: boolean
}

interface PlannerOutput {
  layout: LayoutType
  components: ComponentPlan[]
  reasoning: string
  requiresModification: boolean
}
```

### 2. Generator Agent (`/backend/src/agents/generator.ts`)

**Purpose:** Generate safe React code from plans

**Key Features:**
- Template-based code generation
- Strict component validation
- Safety pattern detection
- Syntax validation
- State management injection

**Interfaces:**
```typescript
interface GeneratorInput {
  plan: PlannerOutput
  existingCode?: string
}

interface GeneratorOutput {
  code: string
  imports: string[]
  usedComponents: string[]
  isModification: boolean
}
```

## Workflow

### 1. Basic Generation Flow

```typescript
// Step 1: Generate plan
const plan = await generatePlan(
  { userIntent: 'Create a login page' },
  { apiKey: process.env.OPENAI_API_KEY }
)

// Step 2: Validate plan
const validation = validatePlan(plan)
if (!validation.valid) {
  throw new Error('Invalid plan')
}

// Step 3: Generate code
const result = generate({ plan })

// Step 4: Use generated code
console.log(result.code)
```

### 2. Iteration Flow (Modifications)

```typescript
// Step 1: Generate modification plan
const plan = await generatePlan(
  {
    userIntent: 'Add a delete button',
    currentUI: existingCode,
    iterationMode: true
  },
  { apiKey: process.env.OPENAI_API_KEY }
)

// Step 2: Generate modified code
const result = generate({
  plan,
  existingCode
})

// Result includes surgical modifications
console.log(result.isModification) // true
```

## API Endpoints

### Planner Endpoints

#### Generate Plan
```bash
POST /api/planner/generate
Content-Type: application/json

{
  "userIntent": "Create a dashboard with charts",
  "useMock": false
}
```

Response:
```json
{
  "success": true,
  "data": {
    "layout": "dashboard-grid",
    "components": [...],
    "reasoning": "...",
    "requiresModification": false
  }
}
```

#### Validate Plan
```bash
POST /api/planner/validate
Content-Type: application/json

{
  "layout": "single-column",
  "components": [...],
  "reasoning": "...",
  "requiresModification": false
}
```

### Generator Endpoints

#### Generate Code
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

#### Validate Code
```bash
POST /api/generator/validate-code
Content-Type: application/json

{
  "code": "..."
}
```

## Safety & Validation

### Component Whitelist
Only these components are allowed:
- Button, Card, CardHeader, CardContent, CardFooter
- Input, Table, TableHead, TableBody, TableRow, TableCell
- Modal, Sidebar, Navbar, Chart

### Dangerous Pattern Detection
Blocks:
- `eval()` and `Function()`
- Prototype manipulation
- String-based setTimeout/setInterval
- External imports (except React and UI components)

### Syntax Validation
- Balanced braces, parentheses, JSX tags
- Valid JavaScript syntax
- Proper component structure

## Testing

### Run All Tests
```bash
npm test
```

### Run Specific Agent Tests
```bash
npm test -- planner.test.ts
npm test -- generator.test.ts
```

### Test Coverage
- ✅ Plan generation and validation
- ✅ Code generation for all layouts
- ✅ Component validation
- ✅ Safety checks
- ✅ State management
- ✅ Error handling
- ✅ Integration flows

## Mock Mode

For development and testing without LLM API:

```typescript
import { mockGeneratePlan } from './agents/planner'

const plan = mockGeneratePlan({
  userIntent: 'Create a login page'
})
```

Mock mode uses rule-based generation:
- "login" → Login form
- "dashboard" → Dashboard layout
- Default → Empty plan

## Examples

### Example 1: Login Page
```typescript
const plan = await generatePlan(
  { userIntent: 'Create a login page with email and password' },
  { apiKey: process.env.OPENAI_API_KEY }
)

const result = generate({ plan })
// Generates complete login form component
```

### Example 2: Dashboard
```typescript
const plan = await generatePlan(
  { userIntent: 'Build a dashboard with sales chart and user table' },
  { apiKey: process.env.OPENAI_API_KEY }
)

const result = generate({ plan })
// Generates dashboard with navbar, chart, and table
```

### Example 3: Modification
```typescript
const plan = await generatePlan(
  {
    userIntent: 'Add a delete button to the table',
    currentUI: existingTableCode,
    iterationMode: true
  },
  { apiKey: process.env.OPENAI_API_KEY }
)

const result = generate({ plan, existingCode: existingTableCode })
// Performs surgical modification
```

## Configuration

### Environment Variables
```env
# LLM Configuration
OPENAI_API_KEY=your_key_here
LLM_MODEL=gpt-4
LLM_MAX_RETRIES=3
```

### Agent Configuration
```typescript
const config = {
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4',
  maxRetries: 3,
  temperature: 0.7
}
```

## Error Handling

### Common Errors

1. **Invalid Component**
   - Cause: Component not in whitelist
   - Solution: Use only whitelisted components

2. **Missing Required Prop**
   - Cause: Component missing required props
   - Solution: Check component interface

3. **Dangerous Code Pattern**
   - Cause: Unsafe code detected
   - Solution: Remove dangerous patterns

4. **LLM API Error**
   - Cause: API key invalid or rate limit
   - Solution: Check API key, use mock mode

## Best Practices

1. **Always validate plans** before code generation
2. **Use mock mode** for development
3. **Test generated code** before deployment
4. **Monitor LLM costs** in production
5. **Review modifications** carefully
6. **Log validation errors** for debugging

## Performance

### Planner Agent
- Average latency: 2-5 seconds (with LLM)
- Mock mode: <100ms
- Retry overhead: 1-3 seconds per retry

### Generator Agent
- Average latency: <100ms
- No external dependencies
- Deterministic output

## Future Enhancements

- [ ] AST-based code manipulation (Babel/recast)
- [ ] TypeScript code generation
- [ ] More sophisticated modification logic
- [ ] Component prop type validation
- [ ] Code formatting (Prettier)
- [ ] Multi-step planning for complex UIs
- [ ] Caching frequent intents
- [ ] A/B testing different prompts

## Documentation

- [Planner Agent](./planner-agent.md)
- [Generator Agent](./generator-agent.md)
- [Component Library](./component-library.md)
- [Architecture](./architecture.md)
