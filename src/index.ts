import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// User type
type User = {
  id: number
  name: string
  email: string
  password: string
}

// In-memory store
const users: User[] = []
let currentId = 1

// Get all users
app.get('/users', (c) => {
  return c.json(users)
})

// Get user by ID
app.get('/users/:id', (c) => {
  const id = Number(c.req.param('id'))
  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json({ message: 'User not found' }, 404)
  }

  return c.json(user)
})

// Signup
app.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json()

  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return c.json({ message: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: currentId++,
    name,
    email,
    password
  }

  users.push(newUser)

  return c.json(newUser, 201)
})

// Signin
app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  const user = users.find(
    (u) => u.email === email && u.password === password
  )

  if (!user) {
    return c.json({ message: 'Invalid credentials' }, 401)
  }

  return c.json({
    message: 'Signin successful',
    user
  })
})

export default app
