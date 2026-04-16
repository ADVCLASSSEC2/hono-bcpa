import { Hono } from 'hono'



const app = new Hono()


app.get('/', (c) => {
  return c.text('API is working')
})



type User = {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []

const generateId = () => crypto.randomUUID()


app.get('/users', (c) => {
  return c.json(users)
})


// 2. Get User by ID
// GET /users/:id
// -----------------------------
app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json({ message: 'User not found' }, 404)
  }

  return c.json(user)
})


app.post('/signup', async (c) => {
  const body = await c.req.json()

  const { name, email, password } = body

  
  if (!name || !email || !password) {
    return c.json({ message: 'All fields are required' }, 400)
  }

 
  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return c.json({ message: 'Email already exists' }, 400)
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

  if (!email || !password) {
    return c.json({ message: 'Email and password are required' }, 400)
  }

  const user = users.find((u) => u.email === email)

  if (!user) {
    return c.json({ message: 'Invalid credentials' }, 401)
  }

  if (user.password !== password) {
    return c.json({ message: 'Invalid credentials' }, 401)
  }

  
  const { password: _, ...userWithoutPassword } = user

  return c.json({
    message: 'Login successful',
    user: userWithoutPassword,
  })
})


export default app