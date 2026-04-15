import { Hono } from 'hono'

const app = new Hono()

type User = {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []


app.get('/', (c) => {
  return c.text('Auth API Running')
})


app.get('/users', (c) => {
  return c.json(users.map(({ password, ...user }) => user))
})


app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  const { password, ...safeUser } = user
  return c.json(safeUser)
})

app.post('/signup', async (c) => {
  const body = await c.req.json()

  // prevent duplicate email
  const exists = users.find((u) => u.email === body.email)
  if (exists) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    name: body.name,
    email: body.email,
    password: body.password
  }

  users.push(newUser)

  const { password, ...safeUser } = newUser

  return c.json({
    message: 'User created successfully',
    user: safeUser
  })
})

app.post('/signin', async (c) => {
  const body = await c.req.json()

  const user = users.find((u) => u.email === body.email)

  if (!user || user.password !== body.password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const { password, ...safeUser } = user

  return c.json({
    message: 'Login successful',
    user: safeUser
  })
})

export default app
