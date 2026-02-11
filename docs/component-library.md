# Component Library Documentation

## Overview

This MERN stack project includes a **fixed, locked-down component library** with strict constraints to ensure consistency and maintainability.

## Location

All UI components are located in:
```
/frontend/src/components/ui/
```

## Components

### 1. Button
**Variants:** `primary`, `secondary`, `ghost`, `danger`  
**Sizes:** `sm`, `md`, `lg`

```jsx
import { Button } from '@/components/ui'

<Button variant="primary" size="md" onClick={handleClick}>
  Click Me
</Button>
```

### 2. Card
Container component with optional header and footer.

```jsx
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui'

<Card>
  <CardHeader title="User Profile" />
  <CardContent>
    <p>User information</p>
  </CardContent>
  <CardFooter>
    <Button>Save</Button>
  </CardFooter>
</Card>
```

### 3. Input
**Types:** `text`, `email`, `password`, `number`  
**States:** `default`, `error`, `disabled`

```jsx
import { Input } from '@/components/ui'

<Input
  type="email"
  label="Email Address"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error="Invalid email"
/>
```

### 4. Table
Data table with header and body sections.

```jsx
import { Table, TableHead, TableBody, TableRow, TableCell } from '@/components/ui'

<Table>
  <TableHead>
    <TableRow>
      <TableCell>Name</TableCell>
      <TableCell>Email</TableCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### 5. Modal
Dialog with header, content, and footer.

```jsx
import { Modal, Button } from '@/components/ui'

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm Action"
  footer={
    <>
      <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
      <Button variant="danger" onClick={handleDelete}>Delete</Button>
    </>
  }
>
  <p>Are you sure?</p>
</Modal>
```

### 6. Sidebar
Collapsible navigation sidebar.

```jsx
import { Sidebar } from '@/components/ui'

<Sidebar
  logo="MyApp"
  items={[
    { id: 'dashboard', label: 'Dashboard', icon: '📊', active: true },
    { id: 'users', label: 'Users', icon: '👥', active: false },
  ]}
  onItemClick={(id) => navigate(id)}
/>
```

### 7. Navbar
Top navigation bar with user menu.

```jsx
import { Navbar } from '@/components/ui'

<Navbar
  logo="MyApp"
  links={[
    { id: 'home', label: 'Home', active: true },
    { id: 'about', label: 'About', active: false },
  ]}
  user={{ name: 'John Doe', avatar: 'JD' }}
  onLinkClick={(id) => navigate(id)}
  onUserMenuClick={(action) => handleUserAction(action)}
/>
```

### 8. Chart
Bar and line charts using SVG.

```jsx
import { Chart } from '@/components/ui'

<Chart
  type="bar"
  data={[
    { label: 'Jan', value: 30 },
    { label: 'Feb', value: 45 },
    { label: 'Mar', value: 60 },
  ]}
  title="Monthly Sales"
/>
```

## Design Tokens

All styling values are defined in `/shared/components.ts`:

```typescript
export const DESIGN_TOKENS = {
  colors: {
    primary: '#3b82f6',
    secondary: '#6b7280',
    danger: '#ef4444',
    // ...
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  // ...
}
```

## Component Whitelist

Only these components are allowed (see `/shared/components.ts`):

```typescript
export const COMPONENT_WHITELIST = [
  'Button',
  'Card',
  'CardHeader',
  'CardContent',
  'CardFooter',
  'Input',
  'Table',
  'TableHead',
  'TableBody',
  'TableRow',
  'TableCell',
  'Modal',
  'Sidebar',
  'Navbar',
  'Chart',
] as const
```

## Constraints

### ❌ FORBIDDEN
- Inline styles
- Arbitrary Tailwind classes
- External UI libraries (shadcn, Material-UI, etc.)
- Prop spreading or extensions
- Modifying CSS Module files
- Adding new components without whitelist update

### ✅ ALLOWED
- Only whitelisted components
- Only predefined variants and sizes
- Only CSS Module styles
- Only design token values
- Strict TypeScript interfaces

## Example Usage

See `/frontend/src/examples/ComponentShowcase.jsx` for a complete demonstration of all components.

## TypeScript Support

All components have TypeScript interfaces in `/frontend/src/components/ui/types.ts`.

## Testing

Components are designed to be deterministic:
- Same props = same output
- No side effects
- Predictable rendering

## Further Reading

- `/frontend/src/components/ui/README.md` - Component usage guide
- `/frontend/src/components/ui/CONSTRAINTS.md` - Detailed constraint documentation
- `/shared/components.ts` - Component whitelist and design tokens
- `/frontend/src/components/ui/types.ts` - TypeScript interfaces
