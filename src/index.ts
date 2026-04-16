import { Hono } from 'hono'

const app = new Hono()

const users = [
  {
    id: 1,
    name: "eyerus",
    email: "eyerustefera82@gmail.com",
    password: "hgu13"
  },
  {
    id: 2,
    name: "aryam",
    email: "aryam2@gmail.com",
    password: "qwe123"
  },
  {
    id: 3,
    name: "papa1",
    email: "papa1@gmail.com",
    password: "paputu123"
  },
  {
    id: 4,
    name: "hermi",
    email: "hermi123@gmail.com",
    password: "hermi4"
  },
]

// homepage
app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// get all users (password hidden)
app.get("/users", (c) => {
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
})

// get user by id (password hidden)
app.get("/users/:id", (c) => {
  const id = c.req.param("id")
  const user = users.find((user) => user.id === Number(id))

  if (!user) {
    return c.json({ message: "User not found" }, 404)
  }

  const { password, ...safeUser } = user
  return c.json(safeUser)
})

// signup
app.post("/signup", async (c) => {
  const body = await c.req.json()

  const exists = users.some(
    (user) => user.email.toLowerCase() === body.email.toLowerCase(),
  )

  if (exists) {
    return c.json(
      {
        message: "Email already registered",
      },
      422,
    )
  }

  const newUser = {
    id: users.length + 1,
    name: body.name,
    email: body.email,
    password: body.password
  }

  users.push(newUser)

  const { password, ...userWithoutPassword } = newUser

  return c.json(
    {
      message: "User created successfully",
      user: userWithoutPassword
    },
    201
  )
})

// signin
app.post("/signin", async (c) => {
  const body = await c.req.json()

  const user = users.find(
    (u) => u.email.toLowerCase() === body.email.toLowerCase()
  )

  if (!user) {
    return c.json(
      {
        message: "User does not exist"
      },
      401
    )
  }

  if (user.password !== body.password) {
    return c.json(
      {
        message: "Invalid password, please try again"
      },
      401
    )
  }

  const { password, ...userWithoutPassword } = user

  return c.json(
    {
      message: "Signin Successful",
      user: userWithoutPassword
    },
    200
  )
})

export default app
