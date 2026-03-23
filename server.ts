import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import fs from 'fs/promises';

const DB_FILE = path.join(process.cwd(), 'database.json');

async function ensureDb() {
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify({ invoices: [] }, null, 2));
  }
}

async function readDb() {
  const data = await fs.readFile(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

async function writeDb(data: any) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  console.log('>>> SERVER INITIALIZING');
  console.log('NODE_ENV:', process.env.NODE_ENV);
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Health check for platform
  app.get('/api/health', (req, res) => {
    console.log('Health check hit');
    res.json({ status: 'ok' });
  });

  console.log('>>> INITIALIZING JSON DB');
  await ensureDb();
  console.log('>>> JSON DB READY');

  // API Routes
  const apiRouter = express.Router();

  apiRouter.get('/invoices', async (req, res) => {
    console.log('API: GET /invoices');
    try {
      const db = await readDb();
      res.json(db.invoices.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    } catch (error) {
      console.error('API Error (GET /invoices):', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  apiRouter.get('/invoices/:id', async (req, res) => {
    console.log(`API: GET /invoices/${req.params.id}`);
    try {
      const db = await readDb();
      const invoice = db.invoices.find((i: any) => i.id === parseInt(req.params.id));
      if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  apiRouter.post('/invoices', async (req, res) => {
    console.log('API: POST /invoices');
    try {
      const db = await readDb();
      const newInvoice = {
        ...req.body,
        id: db.invoices.length > 0 ? Math.max(...db.invoices.map((i: any) => i.id)) + 1 : 1,
        created_at: new Date().toISOString()
      };
      db.invoices.push(newInvoice);
      await writeDb(db);
      res.status(201).json({ id: newInvoice.id });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  apiRouter.put('/invoices/:id', async (req, res) => {
    console.log(`API: PUT /invoices/${req.params.id}`);
    try {
      const db = await readDb();
      const index = db.invoices.findIndex((i: any) => i.id === parseInt(req.params.id));
      if (index === -1) return res.status(404).json({ error: 'Invoice not found' });
      db.invoices[index] = { ...db.invoices[index], ...req.body, id: parseInt(req.params.id) };
      await writeDb(db);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  apiRouter.delete('/invoices/:id', async (req, res) => {
    console.log(`API: DELETE /invoices/${req.params.id}`);
    try {
      const db = await readDb();
      db.invoices = db.invoices.filter((i: any) => i.id !== parseInt(req.params.id));
      await writeDb(db);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.use('/api', apiRouter);

  if (process.env.NODE_ENV !== 'production') {
    console.log('>>> STARTING VITE');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('>>> VITE READY');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`>>> SERVER LISTENING ON PORT ${PORT}`);
  });
}

startServer().catch(err => console.error('>>> FATAL:', err));
