import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const distDir = path.resolve(__dirname, 'dist');
const indexFile = path.join(distDir, 'index.html');

if (!fs.existsSync(indexFile)) {
  throw new Error('Production frontend build not found. Run "npm run build" before starting the static server.');
}

const app = express();
app.disable('x-powered-by');

// This process serves only the compiled React application.
// Production API and media URLs must point directly to the Django backend.
app.use('/api', (_req, res) => res.status(404).json({ detail: 'Configure VITE_API_URL to point to Django.' }));
app.use('/media', (_req, res) => res.status(404).json({ detail: 'Configure media hosting on the Django backend.' }));
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(indexFile);
});

app.listen(PORT, HOST, () => {
  console.log(`Frontend static server listening on http://${HOST}:${PORT}`);
});
