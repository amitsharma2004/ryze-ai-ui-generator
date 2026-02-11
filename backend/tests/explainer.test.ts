import { describe, it, expect } from '@jest/globals'
import {
  mockGenerateExplanation,
  mockStreamExplanation,
  type ExplainerInput,
  type ExplainerOutput,
} from '../src/agents/explainer.js'
import { PlannerOutput } from '../src/agents/planner.js'

/**
 * Explainer Agent Tests
 * 
 * Tests explanation generation, diff analysis, and streaming
 */

describe('Explainer Agent', () => {
  // =========================================================================
  // TEST CASE 1: Basic Explanation Generation
  // =========================================================================
  describe('mockGenerateExplanation', () => {
    it('should generate explanation for login page', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Card', props: {}, position: 0 },
          { type: 'CardHeader', props: { title: 'Login' }, position: 1 },
          { type: 'Input', props: { type: 'email' }, position: 2 },
          { type: 'Input', props: { type: 'password' }, position: 3 },
          { type: 'Button', props: { variant: 'primary' }, position: 4 },
        ],
        reasoning: 'Login form',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Card><Input /></Card>',
        userIntent: 'Create a login page',
      }

      const result = mockGenerateExplanation(input)

      expect(result.summary).toBeTruthy()
      expect(result.decisions.length).toBeGreaterThan(0)
      expect(result.componentUsage).toHaveProperty('Card')
      expect(result.componentUsage).toHaveProperty('Input')
      expect(result.componentUsage).toHaveProperty('Button')
      expect(result.changes).toBeUndefined()
    })

    it('should generate explanation for dashboard', () => {
      const plan: PlannerOutput = {
        layout: 'dashboard-grid',
        components: [
          { type: 'Navbar', props: { logo: 'Dashboard' }, position: 0 },
          { type: 'Card', props: {}, position: 1 },
          { type: 'Chart', props: { type: 'bar' }, position: 2 },
        ],
        reasoning: 'Dashboard with chart',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Navbar /><Card><Chart /></Card>',
        userIntent: 'Build a dashboard with sales chart',
      }

      const result = mockGenerateExplanation(input)

      expect(result.summary).toContain('dashboard')
      expect(result.decisions.some(d => d.choice.includes('layout'))).toBe(true)
      expect(result.componentUsage).toHaveProperty('Navbar')
      expect(result.componentUsage).toHaveProperty('Chart')
    })
  })

  // =========================================================================
  // TEST CASE 2: Iteration Scenario (Modifications)
  // =========================================================================
  describe('Iteration Scenario', () => {
    it('should detect and explain added components', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Table', props: {}, position: 0 },
          { type: 'Button', props: { variant: 'danger' }, position: 1 },
        ],
        reasoning: 'Add delete button',
        requiresModification: true,
      }

      const previousCode = '<Table><TableRow><TableCell>Data</TableCell></TableRow></Table>'
      const currentCode = '<Table><TableRow><TableCell>Data</TableCell></TableRow></Table><Button variant="danger">Delete</Button>'

      const input: ExplainerInput = {
        plan,
        generatedCode: currentCode,
        previousVersion: previousCode,
        userIntent: 'Add a delete button to the table',
      }

      const result = mockGenerateExplanation(input)

      expect(result.summary).toContain('Updated')
      expect(result.changes).toBeDefined()
      expect(result.changes!.length).toBeGreaterThan(0)
      expect(result.changes!.some(c => c.type === 'added')).toBe(true)
      expect(result.changes!.some(c => c.description.includes('Button'))).toBe(true)
    })

    it('should detect removed components', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Card', props: {}, position: 0 },
        ],
        reasoning: 'Remove modal',
        requiresModification: true,
      }

      const previousCode = '<Card /><Modal />'
      const currentCode = '<Card />'

      const input: ExplainerInput = {
        plan,
        generatedCode: currentCode,
        previousVersion: previousCode,
        userIntent: 'Remove the modal',
      }

      const result = mockGenerateExplanation(input)

      expect(result.changes).toBeDefined()
      expect(result.changes!.some(c => c.type === 'removed')).toBe(true)
      expect(result.changes!.some(c => c.description.includes('Modal'))).toBe(true)
    })

    it('should detect modified components', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Input', props: { type: 'email' }, position: 0 },
        ],
        reasoning: 'Update input',
        requiresModification: true,
      }

      const previousCode = '<Input type="text" />'
      const currentCode = '<Input type="email" placeholder="Enter email" />'

      const input: ExplainerInput = {
        plan,
        generatedCode: currentCode,
        previousVersion: previousCode,
        userIntent: 'Change input to email type',
      }

      const result = mockGenerateExplanation(input)

      expect(result.changes).toBeDefined()
      // Should detect modification (length changed but no components added/removed)
      expect(result.changes!.length).toBeGreaterThan(0)
    })
  })

  // =========================================================================
  // TEST CASE 3: Component Usage Descriptions
  // =========================================================================
  describe('Component Usage', () => {
    it('should provide plain English descriptions', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Button', props: {}, position: 0 },
          { type: 'Input', props: {}, position: 1 },
          { type: 'Modal', props: {}, position: 2 },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Button /><Input /><Modal />',
        userIntent: 'Test components',
      }

      const result = mockGenerateExplanation(input)

      // Check that descriptions are plain English (no technical jargon)
      for (const description of Object.values(result.componentUsage)) {
        expect(description).toBeTruthy()
        expect(description.length).toBeGreaterThan(10)
        // Should not contain technical terms
        expect(description.toLowerCase()).not.toContain('jsx')
        expect(description.toLowerCase()).not.toContain('props')
        expect(description.toLowerCase()).not.toContain('component')
      }
    })

    it('should describe all used components', () => {
      const plan: PlannerOutput = {
        layout: 'sidebar-layout',
        components: [
          { type: 'Sidebar', props: {}, position: 0 },
          { type: 'Card', props: {}, position: 1 },
          { type: 'Table', props: {}, position: 2 },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Sidebar /><Card><Table /></Card>',
        userIntent: 'Create data view',
      }

      const result = mockGenerateExplanation(input)

      expect(result.componentUsage).toHaveProperty('Sidebar')
      expect(result.componentUsage).toHaveProperty('Card')
      expect(result.componentUsage).toHaveProperty('Table')
      expect(Object.keys(result.componentUsage).length).toBe(3)
    })
  })

  // =========================================================================
  // TEST CASE 4: Layout Decisions
  // =========================================================================
  describe('Layout Decisions', () => {
    it('should explain single-column layout choice', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [{ type: 'Card', props: {}, position: 0 }],
        reasoning: 'Simple form',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Card />',
        userIntent: 'Create a form',
      }

      const result = mockGenerateExplanation(input)

      const layoutDecision = result.decisions.find(d => 
        d.choice.toLowerCase().includes('single')
      )
      expect(layoutDecision).toBeDefined()
      expect(layoutDecision!.reason).toBeTruthy()
    })

    it('should explain dashboard-grid layout choice', () => {
      const plan: PlannerOutput = {
        layout: 'dashboard-grid',
        components: [{ type: 'Card', props: {}, position: 0 }],
        reasoning: 'Dashboard',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Card />',
        userIntent: 'Create a dashboard',
      }

      const result = mockGenerateExplanation(input)

      const layoutDecision = result.decisions.find(d => 
        d.choice.toLowerCase().includes('grid')
      )
      expect(layoutDecision).toBeDefined()
    })
  })

  // =========================================================================
  // TEST CASE 5: Streaming Support
  // =========================================================================
  describe('Streaming', () => {
    it('should stream explanation in chunks', async () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Button', props: {}, position: 0 },
          { type: 'Input', props: {}, position: 1 },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Button /><Input />',
        userIntent: 'Test streaming',
      }

      const chunks = []
      for await (const chunk of mockStreamExplanation(input)) {
        chunks.push(chunk)
      }

      // Should have summary, decisions, usage, and complete
      expect(chunks.length).toBeGreaterThan(4)
      expect(chunks[0].type).toBe('summary')
      expect(chunks.some(c => c.type === 'decision')).toBe(true)
      expect(chunks.some(c => c.type === 'usage')).toBe(true)
      expect(chunks[chunks.length - 1].type).toBe('complete')
    })

    it('should include changes in stream for modifications', async () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Button', props: {}, position: 0 },
        ],
        reasoning: 'Add button',
        requiresModification: true,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Card /><Button />',
        previousVersion: '<Card />',
        userIntent: 'Add a button',
      }

      const chunks = []
      for await (const chunk of mockStreamExplanation(input)) {
        chunks.push(chunk)
      }

      expect(chunks.some(c => c.type === 'change')).toBe(true)
    })
  })

  // =========================================================================
  // TEST CASE 6: Summary Generation
  // =========================================================================
  describe('Summary', () => {
    it('should generate concise summary for new UI', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [
          { type: 'Card', props: {}, position: 0 },
          { type: 'Button', props: {}, position: 1 },
        ],
        reasoning: 'Test',
        requiresModification: false,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Card><Button /></Card>',
        userIntent: 'Create a simple card',
      }

      const result = mockGenerateExplanation(input)

      expect(result.summary.length).toBeLessThan(200)
      expect(result.summary.toLowerCase()).toContain('create')
    })

    it('should generate update-focused summary for modifications', () => {
      const plan: PlannerOutput = {
        layout: 'single-column',
        components: [{ type: 'Button', props: {}, position: 0 }],
        reasoning: 'Add button',
        requiresModification: true,
      }

      const input: ExplainerInput = {
        plan,
        generatedCode: '<Card /><Button />',
        previousVersion: '<Card />',
        userIntent: 'Add a submit button',
      }

      const result = mockGenerateExplanation(input)

      expect(result.summary.toLowerCase()).toContain('update')
    })
  })
})
