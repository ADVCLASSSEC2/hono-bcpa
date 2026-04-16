import { Hono } from 'hono'
const app = new Hono()

// Simple in-memory user store
const users = []

app.get('/', (c) => {
  return c.text("Hello World.")
})

app.get('/users', (c) => {
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
})

// Get user by ID
app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find(u => u.id === id)

  if (!user) {
    return c.json({ message: "User not found" }, 404)
  }

  const { password, ...userWithoutPassword } = user
  return c.json(userWithoutPassword)
})

// Signup
app.post('/signup', async (c) => {
  const body = await c.req.json()
  const { name, email, password } = body

  if (!name || !email || !password) {
    return c.json({ message: 'All fields are required' }, 400)
  }

  const existingUser = users.find(u => u.email === email)
  if (existingUser) {
    return c.json({ message: 'User already exists' }, 409)
  }

  const newUser = {
    id: (users.length + 1).toString(),
    name,
    email,
    password
  }

  users.push(newUser)

  const { password: _, ...userWithoutPassword } = newUser

  return c.json(userWithoutPassword, 201)
})

// Signin
app.post('/signin', async (c) => {
  const body = await c.req.json()
  const { email, password } = body

  if (!email || !password) {
    return c.json({ message: 'Email and password are required' }, 400)
  }

  const user = users.find(u => u.email === email)

  if (!user) {
    return c.json({ message: 'User not found' }, 401)
  }

  if (user.password !== password) {
    return c.json({ message: 'Invalid password' }, 401)
  }

  const { password: _, ...userWithoutPassword } = user

  return c.json({
    message: 'Login successful',
    user: userWithoutPassword
  })
})

export default app
