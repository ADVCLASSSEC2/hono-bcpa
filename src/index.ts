import { Hono } from 'hono'

const app = new Hono()

type User = {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []

// GET all users
app.get('/users', (c) => {
  return c.json(users)
})

// GET user by id
app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find(u => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json(user)
})

// SIGNUP
app.post('/signup', async (c) => {
  const body = await c.req.json()
  const { name, email, password } = body

  if (!name || !email || !password) {
    return c.json({ error: 'All fields are required' }, 400)
  }

  // prevent duplicate emails
  const existingUser = users.find(u => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password
  }

  users.push(newUser)

  // exclude password in response
  const { password: _, ...safeUser } = newUser

  return c.json(safeUser, 201)
})

// SIGNIN
app.post('/signin', async (c) => {
  const body = await c.req.json()
  const { email, password } = body

  if (!email || !password) {
    return c.json({ error: 'Email and password required' }, 400)
  }

  const user = users.find(u => u.email === email)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  if (user.password !== password) {
    return c.json({ error: 'Invalid password' }, 401)
  }

  // exclude password
  const { password: _, ...safeUser } = user

  return c.json({ message: 'Login successful', user: safeUser })
})

export default app