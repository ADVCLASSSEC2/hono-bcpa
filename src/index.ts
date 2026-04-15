import { Hono } from 'hono'

const app = new Hono()

// ── Types ──────────────────────────────────────────────────────────────────
type User = {
  id: string
  name: string
  email: string
  password: string
}

// ── 1. In-Memory User Store ────────────────────────────────────────────────
const users: User[] = []

// Helper: generate a simple unique id
function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

// ── 2. Get All Users ───────────────────────────────────────────────────────
app.get('/users', (c) => {
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
})

// ── 3. Get User by ID ──────────────────────────────────────────────────────
app.get('/users/:id', (c) => {
  const user = users.find((u) => u.id === c.req.param('id'))
  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }
  const { password, ...safeUser } = user
  return c.json(safeUser)
})

// ── 4. Signup ──────────────────────────────────────────────────────────────
app.post('/signup', async (c) => {
  const body = await c.req.json<{ name: string; email: string; password: string }>()

  if (!body.name || !body.email || !body.password) {
    return c.json({ error: 'name, email and password are required' }, 400)
  }

  // Bonus: prevent duplicate emails
  if (users.find((u) => u.email === body.email)) {
    return c.json({ error: 'Email already in use' }, 409)
  }

  const newUser: User = {
    id: generateId(),
    name: body.name,
    email: body.email,
    password: body.password,
  }

  users.push(newUser)

  // Bonus: return user without password
  const { password, ...safeUser } = newUser
  return c.json(safeUser, 201)
})

// ── 5. Signin ──────────────────────────────────────────────────────────────
app.post('/signin', async (c) => {
  const body = await c.req.json<{ email: string; password: string }>()

  if (!body.email || !body.password) {
    return c.json({ error: 'email and password are required' }, 400)
  }

  const user = users.find((u) => u.email === body.email)
  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  if (user.password !== body.password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const { password, ...safeUser } = user
  return c.json({ message: 'Signin successful', user: safeUser })
})

export default app
