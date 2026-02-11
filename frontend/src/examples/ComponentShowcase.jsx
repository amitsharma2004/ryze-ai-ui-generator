import { useState } from 'react'
import {
  Button,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Input,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Modal,
  Sidebar,
  Navbar,
  Chart,
} from '../components/ui'

/**
 * Component Showcase
 * Demonstrates all UI components with their variants
 */
export function ComponentShowcase() {
  const [email, setEmail] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div style={{ padding: '2rem' }}>
      <h1>UI Component Library Showcase</h1>

      {/* Buttons */}
      <section style={{ marginBottom: '2rem' }}>
        <h2>Buttons</h2>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <Button variant="primary" size="sm">
            Primary SM
          </Button>
          <Button variant="primary" size="md">
            Primary MD
          </Button>
          <Button variant="primary" size="lg">
            Primary LG
          </Button>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
      </section>

      {/* Card */}
      <section style={{ marginBottom: '2rem' }}>
        <h2>Card</h2>
        <Card>
          <CardHeader title="Card Title" />
          <CardContent>
            <p>This is the card content area.</p>
          </CardContent>
          <CardFooter>
            <Button variant="ghost">Cancel</Button>
            <Button variant="primary">Save</Button>
          </CardFooter>
        </Card>
      </section>

      {/* Input */}
      <section style={{ marginBottom: '2rem' }}>
        <h2>Input</h2>
        <div style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            type="text"
            label="Name"
            placeholder="Enter your name"
            value=""
            onChange={() => {}}
          />
          <Input
            type="email"
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            type="password"
            label="Password"
            placeholder="Enter password"
            value=""
            onChange={() => {}}
            error="Password is required"
          />
          <Input
            type="text"
            label="Disabled"
            value="Cannot edit"
            onChange={() => {}}
            disabled
          />
        </div>
      </section>

      {/* Table */}
      <section style={{ marginBottom: '2rem' }}>
        <h2>Table</h2>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>John Doe</TableCell>
              <TableCell>john@example.com</TableCell>
              <TableCell>Admin</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Jane Smith</TableCell>
              <TableCell>jane@example.com</TableCell>
              <TableCell>User</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>

      {/* Modal */}
      <section style={{ marginBottom: '2rem' }}>
        <h2>Modal</h2>
        <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Confirm Action"
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => setIsModalOpen(false)}>
                Confirm
              </Button>
            </>
          }
        >
          <p>Are you sure you want to perform this action?</p>
        </Modal>
      </section>

      {/* Chart */}
      <section style={{ marginBottom: '2rem' }}>
        <h2>Charts</h2>
        <div style={{ marginBottom: '2rem' }}>
          <Chart
            type="bar"
            data={[
              { label: 'Jan', value: 30 },
              { label: 'Feb', value: 45 },
              { label: 'Mar', value: 60 },
              { label: 'Apr', value: 40 },
              { label: 'May', value: 70 },
            ]}
            title="Monthly Sales (Bar)"
          />
        </div>
        <Chart
          type="line"
          data={[
            { label: 'Jan', value: 30 },
            { label: 'Feb', value: 45 },
            { label: 'Mar', value: 60 },
            { label: 'Apr', value: 40 },
            { label: 'May', value: 70 },
          ]}
          title="Monthly Sales (Line)"
        />
      </section>
    </div>
  )
}
