import { Hono } from 'hono';
import { users } from '../store';
import { nanoid } from 'nanoid';
import type { User } from '../types/user';

const userRoutes = new Hono();

// GET /users
userRoutes.get('/users', (c) => {
  const safeUsers = users.map(({ password, ...rest }: User) => rest);
  return c.json(safeUsers);
});

// GET /users/:id
userRoutes.get('/users/:id', (c) => {
  const user = users.find((u: User) => u.id === c.req.param('id'));
  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }
  // Hide password
  const { password, ...rest } = user;
  return c.json(rest);
});

// POST /signup
userRoutes.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json();
  if (users.some((u: User) => u.email === email)) {
    return c.json({ error: 'Email already exists' }, 400);
  }
  const newUser: User = { id: nanoid(), name, email, password };
  users.push(newUser);
  const { password: _, ...userWithoutPassword } = newUser;
  return c.json(userWithoutPassword, 201);
});

// POST /signin
userRoutes.post('/signin', async (c) => {
  const { email, password } = await c.req.json();
  const user = users.find((u: User) => u.email === email);
  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }
  const { password: _, ...userWithoutPassword } = user;
  return c.json({ message: 'Signin successful', user: userWithoutPassword });
});

export default userRoutes;
