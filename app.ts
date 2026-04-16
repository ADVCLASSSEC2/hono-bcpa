import { Hono } from 'hono';
import { serve } from '@hono/node-server'; // <-- important line
import userRoutes from './routes/userRoutes';

const app = new Hono();

app.route('/', userRoutes);

// Use serve() instead of app.listen()
serve({
  fetch: app.fetch,
  port: 3000,
});

console.log('Server running on http://localhost:3000');
app.get('/', c => c.text('Server is running!'));