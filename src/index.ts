import { Hono } from 'hono'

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

const excludePassword = (user: User) => {
  const { password, ...userWithoutPassword } = user
  return userWithoutPassword
}

app.get('/users', (c) => {
  const usersWithoutPasswords = users.map(excludePassword)
  return c.json(usersWithoutPasswords)

})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find(u => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json(excludePassword(user));
})

app.post('/signup', async (c) => {
  const body = await c.req.json()
  const { name, email, password } = body
  const existinguser = users.find(u => u.email=== email)
  if (existinguser) {
    return c.json({error: 'Email already exists!'}, 400)
  } 

  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password
  };
  users.push(newUser);
  
  const userWithoutPassword = excludePassword(newUser)

  return c.json(userWithoutPassword, 201)
})

 app.post('/signin', async (c) => {
  const body = await c.req.json()
  const { email, password } = body
  const user = users.find(u => u.email === email);

  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  const userWithoutPassword = excludePassword(user)

  return c.json({
    message: 'Login successful',
    user: userWithoutPassword
  })
})

export default app
