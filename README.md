# MERN Stack with AI Agent System

A modern full-stack application using MongoDB, Express, React, and Node.js with an AI-powered agent system for generating UI components.

## Features

### 🎨 Fixed Component Library
- 8 locked UI components (Button, Card, Input, Table, Modal, Sidebar, Navbar, Chart)
- CSS Modules with strict styling constraints
- TypeScript interfaces for all components
- No inline styles or arbitrary customization allowed

### 🤖 AI Agent System
- **Planner Agent**: Converts natural language to structured UI plans
- **Generator Agent**: Generates safe React code from plans
- LLM-powered with OpenAI GPT-4 (fallback to mock mode)
- Strict component whitelist enforcement
- Safety validation and dangerous pattern detection

### 🔒 Security & Validation
- Component whitelist enforcement
- Props validation against interfaces
- Dangerous code pattern detection (eval, Function, etc.)
- Syntax validation (balanced braces, tags, etc.)
- No external imports except React and UI components

## Project Structure

```
/frontend
  /src
    /components/ui     - Fixed UI component library (LOCKED)
    /examples          - Component usage examples
/backend
  /src
    /agents            - AI agent system (Planner + Generator)
    /routes            - API routes
    /templates         - Code generation templates
  /models              - Mongoose schemas
  /routes              - Express routes
  /tests               - Jest test suites
  /examples            - Usage examples
/shared
  components.ts        - Component whitelist & design tokens
  constants.js         - Shared constants
  types.ts             - Shared TypeScript types
/docs
  agent-system.md      - Agent system documentation
  planner-agent.md     - Planner agent details
  generator-agent.md   - Generator agent details
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- OpenAI API key (optional, falls back to mock mode)

## Getting Started

### 1. Clone and Install

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend configuration
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key
```

Required environment variables:
```env
MONGODB_URI=mongodb://localhost:27017/mern-app
PORT=3000
OPENAI_API_KEY=your_openai_api_key_here  # Optional
LLM_MODEL=gpt-4
LLM_MAX_RETRIES=3
```

### 3. Start Development Servers

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Agent System Usage

### Planner Agent

Generate UI plans from natural language:

```bash
POST http://localhost:3000/api/planner/generate
Content-Type: application/json

{
  "userIntent": "Create a login page with email and password",
  "useMock": false
}
```

Response:
```json
{
  "success": true,
  "data": {
    "layout": "single-column",
    "components": [
      { "type": "Card", "props": {}, "position": 0 },
      { "type": "Input", "props": { "type": "email" }, "position": 1 },
      { "type": "Button", "props": { "variant": "primary" }, "position": 2 }
    ],
    "reasoning": "Login form with email input and submit button",
    "requiresModification": false
  }
}
```

### Generator Agent

Generate React code from plans:

```bash
POST http://localhost:3000/api/generator/generate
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
    "code": "export function GeneratedComponent() { ... }",
    "imports": ["import React from 'react'", "..."],
    "usedComponents": ["Card", "Input", "Button"],
    "isModification": false
  }
}
```

## Component Library

### Available Components

1. **Button** - Variants: primary, secondary, ghost, danger; Sizes: sm, md, lg
2. **Card** - Container with Header, Content, Footer subcomponents
3. **Input** - Types: text, email, password, number; States: default, error, disabled
4. **Table** - Data table with Head, Body, Row, Cell subcomponents
5. **Modal** - Dialog with header, content, and footer
6. **Sidebar** - Collapsible navigation sidebar
7. **Navbar** - Top navigation with logo, links, user menu
8. **Chart** - Bar and line charts using SVG

### Usage Example

```jsx
import { Button, Card, CardHeader, CardContent } from '@/components/ui'

function MyComponent() {
  return (
    <Card>
      <CardHeader title="Welcome" />
      <CardContent>
        <Button variant="primary" size="md" onClick={handleClick}>
          Get Started
        </Button>
      </CardContent>
    </Card>
  )
}
```

### Constraints

❌ **FORBIDDEN:**
- Inline styles
- Arbitrary Tailwind classes
- External UI libraries (shadcn, Material-UI, etc.)
- Prop spreading or extensions
- Modifying CSS Module files

✅ **ALLOWED:**
- Only whitelisted components
- Only predefined variants and sizes
- Only CSS Module styles
- Only design token values

## Testing

### Run All Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Test Coverage

Backend:
- ✅ Planner agent (plan generation, validation, JSON parsing)
- ✅ Generator agent (code generation, safety checks, state management)
- ✅ Component validation
- ✅ Integration flows

Frontend:
- ✅ Component rendering
- ✅ Props validation
- ✅ User interactions

## API Endpoints

### Health Check
```
GET /api/health
```

### Planner Agent
```
POST /api/planner/generate      - Generate UI plan
POST /api/planner/validate      - Validate plan structure
```

### Generator Agent
```
POST /api/generator/generate    - Generate React code
POST /api/generator/validate-code - Validate code safety
```

### Users (Example)
```
GET /api/users                  - Get all users
POST /api/users                 - Create user
```

## Mock Mode

For development without OpenAI API:

```bash
# Set useMock: true in request
POST /api/planner/generate
{
  "userIntent": "Create a login page",
  "useMock": true
}
```

Mock mode uses rule-based generation:
- "login" → Login form
- "dashboard" → Dashboard layout
- Default → Empty plan

## Documentation

- [Agent System](./docs/agent-system.md) - Complete agent system overview
- [Planner Agent](./docs/planner-agent.md) - Planner agent details
- [Generator Agent](./docs/generator-agent.md) - Generator agent details
- [Component Library](./frontend/src/components/ui/README.md) - Component usage
- [Constraints](./frontend/src/components/ui/CONSTRAINTS.md) - Design constraints

## Examples

### Example 1: Login Page

```typescript
// Generate plan
const plan = await generatePlan(
  { userIntent: 'Create a login page' },
  { apiKey: process.env.OPENAI_API_KEY }
)

// Generate code
const result = generate({ plan })
console.log(result.code)
```

### Example 2: Dashboard

```typescript
const plan = await generatePlan(
  { userIntent: 'Build a dashboard with sales chart and user table' },
  { apiKey: process.env.OPENAI_API_KEY }
)

const result = generate({ plan })
```

### Example 3: Modification

```typescript
const plan = await generatePlan(
  {
    userIntent: 'Add a delete button',
    currentUI: existingCode,
    iterationMode: true
  },
  { apiKey: process.env.OPENAI_API_KEY }
)

const result = generate({ plan, existingCode })
```

## Architecture

```
User Intent
    ↓
Planner Agent (LLM)
    ↓
Structured Plan
    ↓
Validation
    ↓
Generator Agent (Templates)
    ↓
Safe React Code
    ↓
UI Rendering
```

## Technology Stack

### Frontend
- React 18
- Vite
- TypeScript
- CSS Modules
- ESLint + Prettier

### Backend
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- Jest (testing)
- OpenAI API

### Agent System
- LLM: OpenAI GPT-4
- Prompt Engineering: Few-shot learning
- Code Generation: Template-based
- Validation: AST + Pattern matching

## Best Practices

1. **Always validate plans** before code generation
2. **Use mock mode** for development
3. **Test generated code** before deployment
4. **Monitor LLM costs** in production
5. **Review modifications** carefully
6. **Log validation errors** for debugging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

## License

MIT

## Support

For issues and questions:
- Check documentation in `/docs`
- Review examples in `/backend/examples` and `/frontend/src/examples`
- Open an issue on GitHub
