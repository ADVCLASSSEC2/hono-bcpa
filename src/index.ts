import { password } from 'bun';
import { Hono } from 'hono'

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
}

const excludePassword = (user: User) => {
  const { password, ...userWithoutPassword } = user
  return userWithoutPassword
}

const users: User[] = [
  {
    id: "user-001",
    name: "Alice Johnson",
    email: "alice@example.com",
    password: "alice123"
  },
  {
    id: "user-002",
    name: "Bob Smith",
    email: "bob@example.com",
    password: "bob456"
  }
];

const app = new Hono();

app.get('/', (c) => {
  return c.text('page is running');
});

app.get('/users', (c) => {
  return c.json(users)
});

app.get('/users/:id', (c) => {
  const id = c.req.param('id');
  const user = users.find(u => u.id === id);

  if (!user){
    return c.json({ error: 'user not found' }, 404)
  }

  return c.json(user)
});

app.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json()

  if (!name || !email || !password) {
    return c.json({ error: 'all attributes are required' }, 400);
  }

  const existingUser = users.find(u => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already in use' }, 400)
  }

  const newUser: User = {
    id: crypto.randomUUID(), 
    name,
    email,
    password
  }
  users.push(newUser)

  return c.json(excludePassword(newUser),201)
})

app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  const user = users.find(u => u.email === email)

  if(!user||user.password !== password) {
    return c.json ({error: 'wrong password'}, 401)
  }

  return c.json ({message : 'login successful', user : excludePassword(user)})

})

export default app
