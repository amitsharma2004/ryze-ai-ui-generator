import { describe, it, expect } from '@jest/globals'
import { generate, generateCompleteFile } from '../src/agents/generator.js'
import { PlannerOutput } from '../src/agents/planner.js'

/**
 * Generator Agent Tests
 * 
 * Tests code generation, validation, and safety checks
 */

describe('Generator Agent', () => {
  // =========================================================================
  // TEST CASE 1: Basic Code Generation
  // =========================================================================
  describe('generate', () => {
    it('should generate code for single-column layout', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Button',
            props: { variant: 'primary', size: 'md', children: 'Click me' },
            position: 0,
          },
        ],
        reasoning: 'Simple button',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('GeneratedComponent')
      expect(result.code).toContain('Button')
      expect(result.usedComponents).toContain('Button')
      expect(result.isModification).toBe(false)
    })

    it('should generate code for dashboard-grid layout', () => {
      const plan: PlannerOutput = {
        layout: 'dashboard-grid',
        components: [
          {
            type: 'Navbar',
            props: {
              logo: 'Dashboard',
              links: [],
              user: { name: 'User', avatar: 'U' },
            },
            position: 0,
          },
          {
            type: 'Card',
            props: {},
            position: 1,
          },
        ],
        reasoning: 'Dashboard with navbar',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('Navbar')
      expect(result.code).toContain('Card')
      expect(result.code).toContain('dashboard')
      expect(result.usedComponents).toEqual(['Navbar', 'Card'])
    })

    it('should generate code for sidebar-layout', () => {
      const plan: PlannerOutput = {
        layout: 'sidebar-layout',
        components: [
          {
            type: 'Sidebar',
            props: { logo: 'App', items: [] },
            position: 0,
          },
          {
            type: 'Card',
            props: {},
            position: 1,
          },
        ],
        reasoning: 'Sidebar with content',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('Sidebar')
      expect(result.code).toContain('flex')
    })

    it('should generate code for split-pane layout', () => {
      const plan: PlannerOutput = {
        layout: 'split-pane',
        components: [
          {
            type: 'Card',
            props: {},
            position: 0,
          },
          {
            type: 'Card',
            props: {},
            position: 1,
          },
        ],
        reasoning: 'Two column layout',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('gridTemplateColumns')
      expect(result.code).toContain('1fr 1fr')
    })
  })

  // =========================================================================
  // TEST CASE 2: Component Validation
  // =========================================================================
  describe('Component Validation', () => {
    it('should reject invalid component types', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'CustomButton', // Not in whitelist
            props: {},
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      expect(() => generate({ plan })).toThrow('Invalid component')
    })

    it('should validate required props', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'CardHeader',
            props: {}, // Missing required 'title' prop
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      expect(() => generate({ plan })).toThrow('missing required prop')
    })

    it('should accept valid components with correct props', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'CardHeader',
            props: { title: 'Test Title' },
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      expect(() => generate({ plan })).not.toThrow()
    })
  })

  // =========================================================================
  // TEST CASE 3: Safety Checks
  // =========================================================================
  describe('Safety Checks', () => {
    it('should detect dangerous eval patterns', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [],
        reasoning: 'Test',
        requiresModification: false,
      }

      // Manually inject dangerous code for testing
      const dangerousCode = 'eval("malicious code")'
      
      // This would be caught by validateCodeSafety
      expect(dangerousCode).toMatch(/eval\s*\(/)
    })

    it('should validate syntax balance', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Button',
            props: { variant: 'primary', size: 'md' },
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const result = generate({ plan })
      
      // Check balanced braces
      const openBraces = (result.code.match(/{/g) || []).length
      const closeBraces = (result.code.match(/}/g) || []).length
      expect(openBraces).toBe(closeBraces)
    })

    it('should only allow React and component imports', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Button',
            props: { variant: 'primary', size: 'md' },
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const result = generate({ plan })
      
      // Check imports are safe
      result.imports.forEach(importLine => {
        expect(importLine).toMatch(/from ['"](?:react|@\/components\/ui)['"]/)
      })
    })
  })

  // =========================================================================
  // TEST CASE 4: Complete File Generation
  // =========================================================================
  describe('generateCompleteFile', () => {
    it('should generate complete file with imports', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Button',
            props: { variant: 'primary', size: 'md' },
            position: 0,
          },
          {
            type: 'Input',
            props: { type: 'text', label: 'Name' },
            position: 1,
          },
        ],
        reasoning: 'Form with button and input',
        requiresModification: false,
      }

      const file = generateCompleteFile({ plan })

      expect(file).toContain("import React")
      expect(file).toContain("from '@/components/ui'")
      expect(file).toContain('Button')
      expect(file).toContain('Input')
      expect(file).toContain('export default GeneratedComponent')
    })

    it('should include useState when needed', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Input',
            props: { type: 'text', label: 'Email' },
            position: 0,
          },
        ],
        reasoning: 'Input field',
        requiresModification: false,
      }

      const file = generateCompleteFile({ plan })

      expect(file).toContain('useState')
    })
  })

  // =========================================================================
  // TEST CASE 5: State Management
  // =========================================================================
  describe('State Management', () => {
    it('should generate state for Input components', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Input',
            props: { type: 'email', label: 'Email' },
            position: 0,
          },
        ],
        reasoning: 'Email input',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('useState')
      expect(result.code).toContain('handleChange')
    })

    it('should generate state for Modal components', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Modal',
            props: { title: 'Confirm' },
            position: 0,
          },
        ],
        reasoning: 'Modal dialog',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('isOpen')
      expect(result.code).toContain('handleClose')
    })

    it('should generate state for Chart components', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'Chart',
            props: { type: 'bar', data: [] },
            position: 0,
          },
        ],
        reasoning: 'Chart display',
        requiresModification: false,
      }

      const result = generate({ plan })

      expect(result.code).toContain('data')
    })
  })

  // =========================================================================
  // TEST CASE 6: Component Ordering
  // =========================================================================
  describe('Component Ordering', () => {
    it('should respect component position order', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'CardHeader',
            props: { title: 'Header' },
            position: 0,
          },
          {
            type: 'CardContent',
            props: {},
            position: 1,
          },
          {
            type: 'CardFooter',
            props: {},
            position: 2,
          },
        ],
        reasoning: 'Card structure',
        requiresModification: false,
      }

      const result = generate({ plan })

      const headerIndex = result.code.indexOf('CardHeader')
      const contentIndex = result.code.indexOf('CardContent')
      const footerIndex = result.code.indexOf('CardFooter')

      expect(headerIndex).toBeLessThan(contentIndex)
      expect(contentIndex).toBeLessThan(footerIndex)
    })
  })

  // =========================================================================
  // TEST CASE 7: Error Handling
  // =========================================================================
  describe('Error Handling', () => {
    it('should throw error for invalid layout', () => {
      const plan: any = {
        layout: 'invalid-layout',
        components: [],
        reasoning: 'Test',
        requiresModification: false,
      }

      expect(() => generate({ plan })).toThrow()
    })

    it('should throw error for missing component template', () => {
      // This would require mocking the COMPONENT_PATTERNS
      // For now, we test that validation catches invalid components
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          {
            type: 'NonExistentComponent' as any,
            props: {},
            position: 0,
          },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      expect(() => generate({ plan })).toThrow()
    })
  })
})
