import { Hono } from 'hono'

const app = new Hono()

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}
const users: User[] = []
let idCounter = 0
function generateId(): string {
  idCounter++
  return idCounter.toString()
}

app.get('/users', (c) => {
  return c.json(users)
})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json(user)
})

app.post('/signup', async (c) => {
  const body = await c.req.json()
  const { name, email, password } = body

  const existing = users.find((u) => u.email === email)
  if (existing) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: generateId(),
    name,
    email,
    password,
  }

  users.push(newUser)

  const { password: _, ...userWithoutPassword } = newUser
  return c.json(userWithoutPassword, 201)
})

app.post('/signin', async (c) => {
  const body = await c.req.json()
  const { email, password } = body

  const user = users.find((u) => u.email === email)
  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  if (user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const { password: _, ...userWithoutPassword } = user
  return c.json({ message: 'Login successful', user: userWithoutPassword })
})

export default app
