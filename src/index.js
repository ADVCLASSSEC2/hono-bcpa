import { Hono } from "hono";

const app = new Hono();
const users = [];

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/users", (c) => {
  return c.json(users);
});

app.get("/users/:id", (c) => {
  const id = c.req.param("id");
  const user = users.find((u) => u.id === id);

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json(user);
});

app.post("/signup", async (c) => {
  const body = await c.req.json();
  const { name, email, password } = body;

  if (!name || !email || !password) {
    return c.json({ error: "name, email and password are required" }, 400);
  }

  const emailExists = users.some((u) => u.email === email);
  if (emailExists) {
    return c.json({ error: "Email already exists" }, 409);
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
  };

  users.push(user);

  return c.json(user, 201);
});

app.post("/signin", async (c) => {
  const body = await c.req.json();
  const { email, password } = body;

  if (!email || !password) {
    return c.json({ error: "email and password are required" }, 400);
  }

  const user = users.find((u) => u.email === email);

  if (!user || user.password !== password) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  return c.json({
    message: "Signin successful",
    user,
  });
});

export default app;
