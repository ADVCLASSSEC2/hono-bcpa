import { Hono } from 'hono'

const app = new Hono()

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
}

const users: User[] = []

app.get('/users', (c) => {
  return c.json(users)
})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find(u => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json(user)
})

app.post('/signup', async (c) => {
  const body = await c.req.json()

  const newUser: User = {
    id: crypto.randomUUID(),
    name: body.name,
    email: body.email,
    password: body.password
  }

  const duplicate = users.find(u => u.email === newUser.email)

  if (!duplicate) {
    users.push(newUser)

    return c.json(newUser, 201)
  }

  return c.json({ error: "Email already exists" }, 409)
  
})

app.post('/signin', async (c) => {
  const body = await c.req.json()

  const user = users.find(u => u.email === body.email && u.password === body.password)


  if (!user) {
    return c.json({ error: 'Invalid Credentials' }, 401)
  }
  const { password, ...userSafe } = user;

  return c.json({ message: 'Login Successful', userSafe })
})

export default app
