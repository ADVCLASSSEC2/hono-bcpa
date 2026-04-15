import { Hono } from 'hono'

type User = {
  id: string
  name: string
  email: string
  password: string
}

const app = new Hono()

// Simple in memory storage
// This means users disappear when the server restarts
const users: User[] = []

// Home route
app.get('/', (c) => {
  return c.text('Auth API is running')
})

// Get all users
app.get('/users', (c) => {
  // Hide password when sending users back
  const safeUsers = users.map(({ password, ...user }) => user)
  return c.json(safeUsers, 200)
})

// Get one user by id
app.get('/users/:id', (c) => {
  const userId = c.req.param('id')
  const foundUser = users.find((user) => user.id === userId)

  if (!foundUser) {
    return c.json({ message: 'User not found' }, 404)
  }

  const { password, ...safeUser } = foundUser
  return c.json(safeUser, 200)
})

// Create a new user
app.post('/signup', async (c) => {
  try {
    const body = await c.req.json()
    const { name, email, password } = body

    // Basic validation
    if (!name || !email || !password) {
      return c.json(
        { message: 'Name, email, and password are required' },
        400
      )
    }

    // Check duplicate email
    const existingUser = users.find((user) => user.email === email)

    if (existingUser) {
      return c.json({ message: 'Email already exists' }, 409)
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
    }

    users.push(newUser)

    const { password: removedPassword, ...safeUser } = newUser

    return c.json(
      {
        message: 'User created successfully',
        user: safeUser,
      },
      201
    )
  } catch (error) {
    return c.json({ message: 'Invalid request body' }, 400)
  }
})

// Login user
app.post('/signin', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password } = body

    if (!email || !password) {
      return c.json({ message: 'Email and password are required' }, 400)
    }

    const foundUser = users.find((user) => user.email === email)

    if (!foundUser || foundUser.password !== password) {
      return c.json({ message: 'Invalid email or password' }, 401)
    }

    const { password: removedPassword, ...safeUser } = foundUser

    return c.json(
      {
        message: 'Login successful',
        user: safeUser,
      },
      200
    )
  } catch (error) {
    return c.json({ message: 'Invalid request body' }, 400)
  }
})

export default app