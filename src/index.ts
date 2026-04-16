import { Hono } from 'hono'
import { v4 as uuidv4 } from 'uuid'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

interface User {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []

// 1. Get all users
app.get('/users', (c) => {
  return c.json(users.map(({ password, ...rest }) => rest))
})

// 2. Get user by ID
app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find(u => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  const { password, ...userWithoutPassword } = user
  return c.json(userWithoutPassword)
})

// 3. Signup
app.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json()

  // Check duplicate email
  const existingUser = users.find(u => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: uuidv4(),
    name,
    email,
    password
  }

  users.push(newUser)

  const { password: _, ...userWithoutPassword } = newUser
  return c.json(userWithoutPassword, 201)
})

// 4. Signin
app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  const user = users.find(u => u.email === email)

  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const { password: _, ...userWithoutPassword } = user
  return c.json({ message: 'Login successful', user: userWithoutPassword })
})

export default app
