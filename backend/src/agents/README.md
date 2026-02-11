# Agent System

## Overview

The agent system converts user intents into structured UI plans using LLM-powered planning.

## Planner Agent

Located in `/backend/src/agents/planner.ts`

### Purpose
Converts natural language user intents into structured component plans that respect the component whitelist.

### Interfaces

#### PlannerInput
```typescript
{
  userIntent: string        // User's natural language request
  currentUI?: string        // Optional current UI state for iterations
  iterationMode?: boolean   // Whether to modify existing UI
}
```

#### PlannerOutput
```typescript
{
  layout: 'single-column' | 'sidebar-layout' | 'dashboard-grid' | 'split-pane'
  components: Array<{
    type: string              // Component name from whitelist
    props: Record<string, any> // Component props
    position: number          // Rendering order
  }>
  reasoning: string           // Explanation of design decisions
  requiresModification: boolean // Whether existing UI needs changes
}
```

### Usage

```typescript
import { generatePlan, mockGeneratePlan } from './agents/planner'

// With LLM API
const plan = await generatePlan(
  { userIntent: 'Create a login page' },
  { apiKey: process.env.OPENAI_API_KEY }
)

// Mock for testing
const mockPlan = mockGeneratePlan({ userIntent: 'Create a login page' })
```

### Validation

```typescript
import { validatePlan } from './agents/planner'

const validation = validatePlan(plan)
if (!validation.valid) {
  console.error('Validation errors:', validation.errors)
}
```

### Testing

Run tests with:
```bash
npm test
```

See `/backend/tests/planner.test.ts` for test cases.
