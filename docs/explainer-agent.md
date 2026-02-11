# Explainer Agent Documentation

## Overview

The Explainer Agent generates human-readable explanations of UI plans and generated code in plain English, without technical jargon. It helps users understand design decisions, component choices, and changes.

## Purpose

- Explain why specific components were chosen
- Clarify layout decisions
- Describe what each component does in simple terms
- For modifications: explain what changed and why
- Build user confidence in AI-generated designs

## Interfaces

### ExplainerInput
```typescript
interface ExplainerInput {
  plan: PlannerOutput          // The UI plan
  generatedCode: string        // Generated React code
  previousVersion?: string     // Previous code (for diffs)
  userIntent: string           // Original user request
}
```

### ExplainerOutput
```typescript
interface ExplainerOutput {
  summary: string                           // Brief overview (1-2 sentences)
  decisions: Decision[]                     // Design decisions
  changes?: Change[]                        // Changes (if modification)
  componentUsage: Record<string, string>    // Component descriptions
}

interface Decision {
  choice: string    // What was chosen
  reason: string    // Why it was chosen
}

interface Change {
  type: 'added' | 'removed' | 'modified'
  description: string    // Plain English description
}
```

## Features

### 1. Plain English Explanations

No technical jargon - explains concepts in terms anyone can understand:

❌ Technical: "Implemented a Card component with CardHeader subcomponent"  
✅ Plain English: "Used a Card to organize information in a clean, contained area"

### 2. Design Decision Rationale

Explains the "why" behind each choice:

```json
{
  "choice": "Used single-column layout",
  "reason": "Keeps the focus on one task without distractions"
}
```

### 3. Diff Analysis

For modifications, automatically detects and explains changes:

```json
{
  "type": "added",
  "description": "Added a red delete button that appears next to each row"
}
```

### 4. Component Usage Descriptions

Explains what each component does in context:

```json
{
  "Button": "Lets users take actions with a single click",
  "Input": "Lets users type in information",
  "Chart": "Displays data visually to spot trends easily"
}
```

### 5. Streaming Support

Real-time explanation delivery via Server-Sent Events (SSE):

```typescript
for await (const chunk of streamExplanation(input, config)) {
  if (chunk.type === 'summary') {
    console.log(chunk.content)
  }
}
```

## Usage

### Basic Explanation

```typescript
import { mockGenerateExplanation } from './agents/explainer'

const explanation = mockGenerateExplanation({
  plan,
  generatedCode,
  userIntent: 'Create a login page'
})

console.log(explanation.summary)
console.log(explanation.decisions)
```

### With LLM

```typescript
import { generateExplanation } from './agents/explainer'

const explanation = await generateExplanation(
  {
    plan,
    generatedCode,
    userIntent: 'Create a login page'
  },
  {
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4'
  }
)
```

### Modification Explanation

```typescript
const explanation = mockGenerateExplanation({
  plan,
  generatedCode: newCode,
  previousVersion: oldCode,
  userIntent: 'Add a delete button'
})

// explanation.changes will contain diff analysis
console.log(explanation.changes)
```

### Streaming

```typescript
for await (const chunk of mockStreamExplanation(input)) {
  switch (chunk.type) {
    case 'summary':
      displaySummary(chunk.content)
      break
    case 'decision':
      displayDecision(chunk.content)
      break
    case 'change':
      displayChange(chunk.content)
      break
    case 'usage':
      displayUsage(chunk.component, chunk.description)
      break
  }
}
```

## API Endpoints

### Generate Explanation
```bash
POST /api/explainer/explain
Content-Type: application/json

{
  "plan": { ... },
  "generatedCode": "...",
  "userIntent": "Create a login page",
  "useMock": true
}
```

Response:
```json
{
  "success": true,
  "data": {
    "summary": "Created a simple login form...",
    "decisions": [...],
    "componentUsage": {...}
  }
}
```

### Stream Explanation (SSE)
```bash
GET /api/explainer/stream?plan=...&generatedCode=...&userIntent=...
```

Response (Server-Sent Events):
```
data: {"type":"summary","content":"Created a simple login form..."}

data: {"type":"decision","content":{"choice":"...","reason":"..."}}

data: {"type":"complete"}
```

## Prompt Engineering

### System Prompt

Instructs the LLM to:
- Use plain English, no jargon
- Be concise but informative
- Focus on "why" not "how"
- Explain benefits to users
- Use friendly, helpful tone

### Few-Shot Examples

Three examples demonstrating:
1. Login page explanation
2. Dashboard explanation
3. Modification explanation (iteration)

### Output Format

Enforces structured JSON output with:
- Summary
- Decisions array
- Changes array (optional)
- Component usage map

## Diff Analysis

Automatically detects changes between versions:

### Added Components
```typescript
{
  type: 'added',
  description: 'Added Button component to the page'
}
```

### Removed Components
```typescript
{
  type: 'removed',
  description: 'Removed Modal component from the page'
}
```

### Modified Components
```typescript
{
  type: 'modified',
  description: 'Updated the existing components with new content'
}
```

## Component Descriptions

Pre-defined plain English descriptions:

- **Button**: "Lets users take actions with a single click"
- **Card**: "Organizes content in a clean, contained area"
- **Input**: "Lets users type in information"
- **Table**: "Displays data in rows and columns for easy reading"
- **Modal**: "Shows important messages or forms on top of the page"
- **Sidebar**: "Provides navigation links on the side"
- **Navbar**: "Shows navigation and user info at the top"
- **Chart**: "Displays data visually to spot trends easily"

## Layout Rationales

Pre-defined reasons for each layout:

- **single-column**: "Keeps the focus on one task without distractions"
- **sidebar-layout**: "Provides easy navigation while showing content"
- **dashboard-grid**: "Organizes multiple pieces of information in a scannable way"
- **split-pane**: "Lets users compare or work with two things side by side"

## Testing

Run tests:
```bash
npm test -- explainer.test.ts
```

Test coverage:
- ✅ Basic explanation generation
- ✅ Iteration scenarios (add/remove/modify)
- ✅ Component usage descriptions
- ✅ Layout decisions
- ✅ Streaming support
- ✅ Summary generation
- ✅ Plain English validation

## Frontend Integration

### Using SSE (Server-Sent Events)

```javascript
const eventSource = new EventSource(
  `/api/explainer/stream?plan=${encodeURIComponent(JSON.stringify(plan))}&...`
)

eventSource.onmessage = (event) => {
  const chunk = JSON.parse(event.data)
  
  switch (chunk.type) {
    case 'summary':
      setSummary(chunk.content)
      break
    case 'decision':
      addDecision(chunk.content)
      break
    case 'complete':
      eventSource.close()
      break
  }
}
```

### Using WebSocket (Alternative)

```javascript
const ws = new WebSocket('ws://localhost:3000/explainer')

ws.onmessage = (event) => {
  const chunk = JSON.parse(event.data)
  handleChunk(chunk)
}

ws.send(JSON.stringify({ plan, generatedCode, userIntent }))
```

## Best Practices

1. **Always provide context**: Include user intent for better explanations
2. **Use streaming for UX**: Show explanations progressively
3. **Highlight changes**: Make modifications clear in iteration mode
4. **Keep it simple**: Avoid technical terms in descriptions
5. **Test with users**: Validate that explanations are understandable

## Examples

See `/backend/examples/explainer-usage.ts` for:
- Login page explanation
- Dashboard explanation
- Modification explanation
- Streaming example

## Future Enhancements

- [ ] Multi-language support
- [ ] Customizable explanation depth
- [ ] Visual diff highlighting
- [ ] Explanation history
- [ ] User feedback integration
- [ ] Accessibility explanations
- [ ] Performance impact notes
