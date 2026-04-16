import { Hono } from 'hono'
import { v4 as uuidv4 } from 'uuid'



const app = new Hono()

type User = {
  id: string
  name: string
  email: string
  password: string
}
const users: User[] = []

app.get('/', (c) => {
  return c.text('Hello Hono!')
})
app.get('/users', (c) => {
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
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
  const { name, email, password } = await c.req.json()

  const newUser = {
    id: uuidv4(),
    name,
    email,
    password
  }
  if (!name || !email || !password) {
    return c.json(
      { success: false, message: "All fields are required" },
      400
    )
  }

  users.push(newUser)

  return c.json(newUser)
})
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
app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  const user = users.find((u) => u.email === email)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  if (user.password !== password) {
    return c.json({ error: 'Invalid password' }, 401)
  }

  return c.json({
    message: 'Login successful',
    user
  })
})




export default app
