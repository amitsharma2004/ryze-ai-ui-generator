# Quick Start Guide

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn
- OpenAI API key (optional, can use mock mode)

## Installation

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
```

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/mern-app
PORT=3000
NODE_ENV=development

# Optional: For real LLM integration
OPENAI_API_KEY=your_openai_api_key_here
LLM_MODEL=gpt-4
LLM_MAX_RETRIES=3
```

### 3. Start MongoDB

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

## Running the Application

### Backend (Terminal 1)

```bash
cd backend
npm run dev
```

Server runs on http://localhost:3000

### Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Frontend runs on http://localhost:5173

## Testing

### Run All Tests

```bash
cd backend
npm test
```

Expected output:
```
Test Suites: 2 passed, 2 total
Tests:       35 passed, 35 total
```

### Run Specific Tests

```bash
# Planner tests only
npm test -- planner.test.ts

# Generator tests only
npm test -- generator.test.ts
```

## Using the Agent System

### 1. Generate a UI Plan

```bash
curl -X POST http://localhost:3000/api/planner/generate \
  -H "Content-Type: application/json" \
  -d '{
    "userIntent": "Create a login page with email and password",
    "useMock": true
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "layout": "single-column",
    "components": [
      { "type": "Card", "props": {}, "position": 0 },
      { "type": "Input", "props": { "type": "email" }, "position": 1 }
    ],
    "reasoning": "Login form with email and password inputs",
    "requiresModification": false
  }
}
```

### 2. Generate React Code

```bash
curl -X POST http://localhost:3000/api/generator/generate \
  -H "Content-Type: application/json" \
  -d '{
    "plan": {
      "layout": "single-column",
      "components": [
        { "type": "Button", "props": { "variant": "primary", "size": "md" }, "position": 0 }
      ],
      "reasoning": "Simple button",
      "requiresModification": false
    },
    "fullFile": true
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "code": "import React from 'react'\nimport { Button } from '@/components/ui'\n\nexport function GeneratedComponent() {\n  return (\n    <div>\n      <Button variant=\"primary\" size=\"md\">Click me</Button>\n    </div>\n  )\n}\n\nexport default GeneratedComponent",
    "imports": ["..."],
    "usedComponents": ["Button"],
    "isModification": false
  }
}
```

## Using Mock Mode

If you don't have an OpenAI API key, the system automatically uses mock mode:

```javascript
// Mock mode is used when:
// 1. OPENAI_API_KEY is not set in .env
// 2. useMock: true is passed in the request

const plan = mockGeneratePlan({
  userIntent: 'Create a login page'
})
```

Mock mode supports:
- "login" → Login form
- "dashboard" → Dashboard layout
- Default → Empty plan

## Component Library

### View Component Showcase

```bash
cd frontend
npm run dev
```

Navigate to the ComponentShowcase example to see all components.

### Available Components

1. **Button** - `variant: primary|secondary|ghost|danger`, `size: sm|md|lg`
2. **Card** - Container with CardHeader, CardContent, CardFooter
3. **Input** - `type: text|email|password|number`
4. **Table** - With TableHead, TableBody, TableRow, TableCell
5. **Modal** - Dialog with header and footer
6. **Sidebar** - Collapsible navigation
7. **Navbar** - Top navigation with user menu
8. **Chart** - Bar and line charts

### Example Usage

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

## API Endpoints

### Health Check
```bash
GET http://localhost:3000/api/health
```

### Planner
```bash
POST http://localhost:3000/api/planner/generate
POST http://localhost:3000/api/planner/validate
```

### Generator
```bash
POST http://localhost:3000/api/generator/generate
POST http://localhost:3000/api/generator/validate-code
```

### Users (Example)
```bash
GET http://localhost:3000/api/users
POST http://localhost:3000/api/users
```

## Examples

### Example 1: Login Page

```bash
# Generate plan
curl -X POST http://localhost:3000/api/planner/generate \
  -H "Content-Type: application/json" \
  -d '{"userIntent": "Create a login page", "useMock": true}'

# Generate code from plan
curl -X POST http://localhost:3000/api/generator/generate \
  -H "Content-Type: application/json" \
  -d '{"plan": {...}, "fullFile": true}'
```

### Example 2: Dashboard

```bash
curl -X POST http://localhost:3000/api/planner/generate \
  -H "Content-Type: application/json" \
  -d '{"userIntent": "Build a dashboard with sales chart", "useMock": true}'
```

### Example 3: Modification

```bash
curl -X POST http://localhost:3000/api/planner/generate \
  -H "Content-Type: application/json" \
  -d '{
    "userIntent": "Add a delete button",
    "currentUI": "...",
    "iterationMode": true,
    "useMock": true
  }'
```

## Troubleshooting

### MongoDB Connection Error
```
Error: MongoDB connection error
```
**Solution:** Ensure MongoDB is running or check your connection string in `.env`

### LLM API Error
```
Error: LLM API error: Unauthorized
```
**Solution:** Check your `OPENAI_API_KEY` in `.env` or use mock mode with `useMock: true`

### Test Failures
```
Test Suites: X failed
```
**Solution:** Run `npm install` in backend directory and ensure all dependencies are installed

### Port Already in Use
```
Error: Port 3000 is already in use
```
**Solution:** Change `PORT` in `.env` or kill the process using port 3000

## Development Workflow

1. **Start MongoDB**
2. **Start Backend** (`npm run dev` in backend/)
3. **Start Frontend** (`npm run dev` in frontend/)
4. **Run Tests** (`npm test` in backend/)
5. **Make Changes**
6. **Test Changes**
7. **Commit** (`git commit -m "feat: your feature"`)

## Production Deployment

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ folder with your preferred static server
```

## Documentation

- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md)
- [Agent System](./docs/agent-system.md)
- [Planner Agent](./docs/planner-agent.md)
- [Generator Agent](./docs/generator-agent.md)
- [Component Library](./frontend/src/components/ui/README.md)
- [Constraints](./frontend/src/components/ui/CONSTRAINTS.md)

## Support

For issues or questions:
1. Check the documentation in `/docs`
2. Review test files for usage examples
3. Check example files in `/backend/examples`
4. Review the component showcase in `/frontend/src/examples`

## Next Steps

1. Explore the component library
2. Try generating different UI layouts
3. Test the agent system with various intents
4. Review the generated code
5. Customize templates in `/backend/src/templates`
6. Add your own components (update whitelist)
7. Extend the agent system

Happy coding! 🚀
