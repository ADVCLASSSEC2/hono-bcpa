import { Hono } from 'hono'

type User = {
  id: string
  name: string
  email: string
  password: string
}

const app = new Hono()

const users: User[] = []

app.get('/users', (c) => {
  return c.json(users)
})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find((user) => user.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json(user)
})

app.post('/signup', async (c) => {
  const body = await c.req.json().catch(() => null)
  const name = body?.name
  const email = body?.email
  const password = body?.password

  if (!name || !email || !password) {
    return c.json({ error: 'Missing required fields' }, 400)
  }

  const user: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
  }

  users.push(user)

  return c.json(user, 201)
})

app.post('/signin', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = body?.email
  const password = body?.password

  if (!email || !password) {
    return c.json({ error: 'Invalid credentials' }, 400)
  }

  const user = users.find(
    (user) => user.email === email && user.password === password
  )

  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  return c.json({ message: 'Signin successful', user })
})

export default app