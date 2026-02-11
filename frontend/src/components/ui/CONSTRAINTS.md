# UI Component Library - Constraints & Rules

## CRITICAL CONSTRAINTS

This component library is **LOCKED DOWN** with strict constraints to ensure consistency, predictability, and maintainability.

### 1. NO INLINE STYLES
❌ **FORBIDDEN:**
```jsx
<Button style={{ color: 'red' }}>Click</Button>
<div style={{ padding: '10px' }}>Content</div>
```

✅ **ALLOWED:**
```jsx
<Button variant="danger">Click</Button>
```

### 2. NO ARBITRARY TAILWIND CLASSES
❌ **FORBIDDEN:**
```jsx
<Button className="bg-blue-500 hover:bg-blue-700">Click</Button>
```

✅ **ALLOWED:**
Only predefined CSS Module classes from component stylesheets.

### 3. NO EXTERNAL UI LIBRARIES
❌ **FORBIDDEN:**
- shadcn/ui
- Material-UI
- Ant Design
- Chakra UI
- Any other component library

✅ **ALLOWED:**
Only components from this library (`/frontend/src/components/ui/`)

### 4. NO PROP EXTENSIONS
❌ **FORBIDDEN:**
```jsx
<Button {...otherProps} customProp="value">Click</Button>
```

✅ **ALLOWED:**
```jsx
<Button variant="primary" size="md" onClick={handler}>Click</Button>
```

### 5. FIXED PROP INTERFACES
Each component has a LOCKED prop interface. You cannot:
- Add new props
- Extend existing props
- Use prop spreading
- Pass arbitrary attributes

### 6. COMPONENT WHITELIST
Only these components are allowed (see `/shared/components.ts`):
- Button
- Card (with CardHeader, CardContent, CardFooter)
- Input
- Table (with TableHead, TableBody, TableRow, TableCell)
- Modal
- Sidebar
- Navbar
- Chart

**No new components can be added without updating the whitelist.**

### 7. LOCKED STYLES
All CSS Module files are marked with:
```css
/* LOCKED STYLES - DO NOT MODIFY */
```

These styles cannot be changed. If you need different styling, you must:
1. Use a different variant/size prop
2. Request a new variant be added to the whitelist

### 8. DETERMINISTIC RENDERING
Same props MUST produce the same output every time:
```jsx
// These two renders MUST be identical
<Button variant="primary" size="md">Click</Button>
<Button variant="primary" size="md">Click</Button>
```

### 9. DESIGN TOKENS ONLY
All styling values come from `/shared/components.ts` DESIGN_TOKENS:
- Colors
- Spacing
- Font sizes
- Border radius
- Shadows

**No magic numbers or arbitrary values.**

### 10. STRICT TYPESCRIPT
All components have TypeScript interfaces in `/frontend/src/components/ui/types.ts`.

These interfaces are LOCKED and cannot be modified.

## ENFORCEMENT

### Code Review Checklist
- [ ] No inline styles used
- [ ] No Tailwind classes used
- [ ] No external UI libraries imported
- [ ] Only whitelisted components used
- [ ] No prop spreading or extensions
- [ ] All props match TypeScript interfaces
- [ ] No CSS Module modifications
- [ ] Design tokens used for all values

### Automated Checks
Consider adding ESLint rules to enforce:
```js
// .eslintrc.js
rules: {
  'react/forbid-component-props': ['error', { forbid: ['style'] }],
  'react/forbid-dom-props': ['error', { forbid: ['style'] }],
}
```

## RATIONALE

These constraints exist to:
1. **Ensure consistency** across the entire application
2. **Prevent style drift** and one-off customizations
3. **Make components predictable** and testable
4. **Reduce bundle size** by avoiding multiple UI libraries
5. **Simplify maintenance** with a single source of truth
6. **Enable design system governance** through the whitelist

## EXCEPTIONS

There are **NO EXCEPTIONS** to these rules. If you need functionality not provided by the current components:

1. Propose a new component or variant
2. Update the COMPONENT_WHITELIST
3. Add proper TypeScript interfaces
4. Create locked CSS Module styles
5. Document in this file

## VIOLATIONS

Violations of these constraints will result in:
- ❌ Failed code review
- ❌ Build failures (if automated checks are enabled)
- ❌ Rejected pull requests

## QUESTIONS?

If you're unsure whether something violates these constraints, ask yourself:
1. Is it in the COMPONENT_WHITELIST?
2. Does it use only predefined props?
3. Does it use only CSS Module styles?
4. Does it use only DESIGN_TOKENS values?

If the answer to any question is "no", it's a violation.
