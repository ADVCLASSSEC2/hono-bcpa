import { Hono } from 'hono'
import { serve } from '@hono/node-server'

const app = new Hono()

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

const users: User[] = [];

// GET all users
app.get('/users', (c) => {
  return c.json(users);
});

// GET user by id
app.get('/users/:id', (c) => {
  const id = c.req.param('id');
  const user = users.find(u => u.id === id);

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json(user);
});

// SIGNUP
app.post('/signup', async (c) => {
  const body = await c.req.json();
  const { name, email, password } = body;

  const newUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password
  };

  users.push(newUser);

  return c.json(newUser);
});

// SIGNIN
app.post('/signin', async (c) => {
  const body = await c.req.json();
  const { email, password } = body;

  const user = users.find(u => u.email === email);

  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  return c.json({ message: 'Login successful', user });
});

// START SERVER
serve({
  fetch: app.fetch,
  port: 3000
});