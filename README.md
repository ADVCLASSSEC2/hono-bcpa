# Simple Auth API (Hono + JavaScript)

This project is a simple authentication API built with Hono using an in-memory user store.

## Install

```sh
bun install
```

## Run

```sh
bun run dev
```

Server URL:

`http://localhost:3000`

## API Endpoints

### `GET /users`

Returns all users.

### `GET /users/:id`

Returns one user by id.

If user is not found, returns:

```json
{ "error": "User not found" }
```

### `POST /signup`

Creates a new user.

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
```

### `POST /signin`

Logs in a user with email and password.

Request body:

```json
{
  "email": "john@example.com",
  "password": "123456"
}
```
