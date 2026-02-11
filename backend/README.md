# Backend - MERN Stack with Planner Agent

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key
```

## Development

```bash
# Start server
npm run dev

# Run tests
npm test

# Type check
npm run type-check

# Build TypeScript
npm run build
```

## Environment Variables

```env
MONGODB_URI=mongodb://localhost:27017/mern-app
PORT=3000
NODE_ENV=development

# LLM Configuration
OPENAI_API_KEY=your_key_here
LLM_MODEL=gpt-4
LLM_MAX_RETRIES=3
```

## API Endpoints

### Health Check
```
GET /api/health
```

### Planner Agent
```
POST /api/planner/generate
Body: {
  "userIntent": "Create a login page",
  "useMock": true
}
```

```
POST /api/planner/validate
Body: {
  "layout": "single-column",
  "components": [...],
  "reasoning": "...",
  "requiresModification": false
}
```

### Generator Agent
```
POST /api/generator/generate
Body: {
  "plan": { ... },
  "fullFile": true
}
```

```
POST /api/generator/validate-code
Body: {
  "code": "..."
}
```

### Explainer Agent
```
POST /api/explainer/explain
Body: {
  "plan": { ... },
  "generatedCode": "...",
  "userIntent": "...",
  "useMock": true
}
```

```
GET /api/explainer/stream?plan=...&generatedCode=...&userIntent=...
```

### Users
```
GET /api/users
POST /api/users
```

## Testing

Run the test suite:
```bash
npm test
```

Test coverage includes:
- Plan validation
- JSON parsing
- Mock generation
- Component whitelist enforcement
- Integration flows

## Architecture

```
/backend
  /src
    /agents
      planner.ts      - Planner agent logic
      types.ts        - Shared agent types
    /routes
      planner.ts      - Planner API routes
  /models
    User.js           - Mongoose user model
  /routes
    users.js          - User API routes
  /tests
    planner.test.ts   - Planner tests
  server.js           - Express server
```

## Mock Mode

If `OPENAI_API_KEY` is not set, the planner automatically uses mock mode for testing.

You can also force mock mode by setting `useMock: true` in the request body.
