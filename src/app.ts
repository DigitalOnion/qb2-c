import express, { Request, Response } from 'express';
import { requireLogin, login } from './middleware/auth';

const app = express();

app.use(express.json());

app.get('/hello', (req: Request, res: Response) => {
  res.type('text/plain').send('Hello World');
});

app.post('/login', login);

app.get('/me', requireLogin, (req: Request, res: Response) => {
  res.json({ user: res.locals.user });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found' });
});

export default app;
