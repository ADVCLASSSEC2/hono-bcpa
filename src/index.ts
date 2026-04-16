import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

const users = [
  {
    id: 1,
    name: "gelila",
    email: "gelilafassil659@gmail.com",
    password: "abc123",
  },
  {
    id: 2,
    name: "abel",
    email: "abel123@gmail.com",
    password: "qwe123",
  },
  {
    id: 3,
    name: "rodas",
    email: "rodas12@gmail.com",
    password: "rodas123",
  },
  {
    id: 4,
    name: "abebe",
    email: "abebe23@gmail.com",
    password: "abe134",
  },
];
users;
app.get("/users", (c) => {
  return c.json(users);
});

app.get("users/:id", (c) => {
  const id = c.req.param("id");
  const user = users.find((user) => user.id === Number(id));

  if (!user) {
    return c.json({ message: "User not found" }, 404);
  }
  return c.json(user);
});

app.post("/signup", async (c) => {
  const body = await c.req.json();
  const exists = users.some(
    (user) => user.email.toLowerCase() === body.email.toLowerCase(),
  );

  if (exists) {
    return c.json(
      {
        message: "Email already registered",
      },
      422,
    );
  }
  const newUser = {
    id: users.length + 1,
    name: body.name,
    email: body.email,
    password: body.password,
  };

  users.push(newUser);
  const { password, ...userWithoutPassword } = newUser;
  return c.json(
    {
      message: "User created successfully",
      user: userWithoutPassword,
    },
    201,
  );
});

app.post("/signin", async (c) => {
  const body = await c.req.json();

  const user = users.find(
    (u) => u.email.toLowerCase() === body.email.toLowerCase(),
  );
  if (!user) {
    return c.json(
      {
        message: "User does not exist",
      },
      401,
    );
  }

  if (user.password !== body.password) {
    return c.json(
      {
        message: " Invalid password , Please try again",
      },
      401,
    );
  }

  const { password, ...userWithoutPassword } = user;

  return c.json(
    {
      message: "Signin Successful",
      user: userWithoutPassword,
    },
    200,
  );
});

export default app;
