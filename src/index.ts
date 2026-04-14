import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};


const users: User[] = [];
let currentId = 1;

// generating Id i could use UUID but let's just increment a num
const generateId = (): string => {
  return String(currentId++);
};


const createUser = (name: string, email: string, password: string): User => {
  return {
    id: generateId(),
    name,
    email,
    password,
  };
};

const addUser = (user: User) => {
  users.push(user);
};

const findUserById = (id: string) => {
  return users.find((u) => u.id === id);
};

const findUserByEmail = (email: string) => {
  return users.find((u) => u.email === email);
};

//the bonus part remove password from response
const safeUser = (user: User) => {
  const { password, ...rest } = user;
  return rest;
};


// the routes

app.get('/users', (c) => {
  return c.json(users.map(safeUser));
});


app.get('/user/:id', (c) => {
  const id = c.req.param('id');
  const user = findUserById(id);

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json(safeUser(user));
});


app.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json();

  if (!name || !email || !password) {
    return c.json({ error: 'All fields are required' }, 400);
  }

  // the bonus part prevent duplicate emails
  if (findUserByEmail(email)) {
    return c.json({ error: 'Email already in use' }, 400);
  }

  const user = createUser(name, email, password);
  addUser(user);

  return c.json(safeUser(user), 201);
});


app.post('/signin', async (c) => {
  const { email, password } = await c.req.json();

  if (!email || !password) {
    return c.json({ error: 'Email and password are required' }, 400);
  }

  const user = findUserByEmail(email);

  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  return c.json({
    message: 'Login successful',
    user: safeUser(user),
  });
});

export default app
