# UI Component Library

## Overview

This is a FIXED component library with LOCKED styling and strict prop interfaces. No modifications, extensions, or new components are allowed without updating the COMPONENT_WHITELIST.

## Design Principles

1. **Fixed Styles**: All styles are defined in CSS Modules and cannot be modified
2. **No Inline Styles**: Inline styles are strictly prohibited
3. **Locked Props**: Component prop interfaces are fixed and cannot be extended
4. **Deterministic**: Same props always produce the same output
5. **No External Libraries**: Built from scratch without UI framework dependencies

## Components

### Button
Variants: `primary`, `secondary`, `ghost`, `danger`
Sizes: `sm`, `md`, `lg`

```jsx
<Button variant="primary" size="md" onClick={handleClick}>
  Click me
</Button>
```

### Card
Container with optional header and footer

```jsx
<Card>
  <CardHeader title="Title" />
  <CardContent>Content here</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>
```

### Input
Types: `text`, `email`, `password`, `number`
States: `default`, `error`, `disabled`

```jsx
<Input
  type="email"
  label="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error="Invalid email"
/>
```

### Table
Data table with header and body

```jsx
<Table>
  <TableHead>
    <TableRow>
      <TableCell>Header</TableCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>Data</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Modal
Dialog with header, content, and footer

```jsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Modal Title"
  footer={<Button>Action</Button>}
>
  Modal content
</Modal>
```

### Sidebar
Collapsible navigation sidebar

```jsx
<Sidebar
  logo="MyApp"
  items={[
    { id: 'home', label: 'Home', icon: '🏠', active: true }
  ]}
  onItemClick={(id) => console.log(id)}
/>
```

### Navbar
Top navigation bar with user menu

```jsx
<Navbar
  logo="MyApp"
  links={[{ id: 'home', label: 'Home', active: true }]}
  user={{ name: 'John', avatar: 'JD' }}
  onLinkClick={(id) => console.log(id)}
  onUserMenuClick={(action) => console.log(action)}
/>
```

### Chart
Bar and line charts with SVG

```jsx
<Chart
  type="bar"
  data={[
    { label: 'Jan', value: 30 },
    { label: 'Feb', value: 45 }
  ]}
  title="Sales"
/>
```

## Import

All components must be imported from the index:

```jsx
import { Button, Card, Input } from '@/components/ui'
```

## Constraints

- ❌ No inline styles
- ❌ No arbitrary Tailwind classes
- ❌ No external UI libraries
- ❌ No prop spreading or extension
- ❌ No new components without whitelist update
- ✅ Only predefined variants and sizes
- ✅ Only CSS Modules for styling
- ✅ Strict TypeScript interfaces
