# MERN Stack Project

A modern full-stack application using MongoDB, Express, React, and Node.js with a fixed component library.

## Project Structure

```
/frontend
  /src
    /components/ui  - Fixed UI component library (LOCKED)
    /examples       - Component usage examples
  /public
/backend
  /models           - Mongoose schemas
  /routes           - Express route handlers
/shared
  components.ts     - Component whitelist & design tokens
  constants.js      - Shared constants
  types.ts          - Shared TypeScript types
/docs
  architecture.md         - System architecture
  component-library.md    - Component documentation
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Development

- Frontend runs on http://localhost:5173
- Backend runs on http://localhost:3000
- MongoDB connection required (default: mongodb://localhost:27017/mern-app)

## Environment Variables

Create a `.env` file in the backend directory:
```
MONGODB_URI=mongodb://localhost:27017/mern-app
PORT=3000
NODE_ENV=development
```

## Component Library

This project includes a **fixed, locked-down component library** with strict constraints:

- ❌ No inline styles
- ❌ No arbitrary Tailwind classes
- ❌ No external UI libraries
- ❌ No prop extensions
- ✅ Only whitelisted components
- ✅ CSS Modules with locked styles
- ✅ Strict TypeScript interfaces

See `/docs/component-library.md` for full documentation.

### Available Components
- Button (variants: primary, secondary, ghost, danger)
- Card (with Header, Content, Footer)
- Input (types: text, email, password, number)
- Table (with Head, Body, Row, Cell)
- Modal (with header and footer)
- Sidebar (collapsible navigation)
- Navbar (with user menu)
- Chart (bar and line charts)

### Example Usage
```jsx
import { Button, Card, CardHeader, CardContent } from '@/components/ui'

<Card>
  <CardHeader title="Welcome" />
  <CardContent>
    <Button variant="primary" size="md" onClick={handleClick}>
      Get Started
    </Button>
  </CardContent>
</Card>
```
