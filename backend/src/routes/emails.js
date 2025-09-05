import express from 'express';
import { Low, JSONFile } from 'lowdb';
import { join } from 'path';
import { nanoid } from 'nanoid';
import { processEmailBatch } from '../services/processor.js';

const router = express.Router();
const file = join(process.cwd(), 'backend', 'src', 'db', 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter);

await db.read();
db.data = db.data || { emails: [] };

// GET all emails
router.get('/', async (req, res) => {
  await db.read();
  res.json((db.data.emails || []).sort((a,b)=> new Date(b.sent_date)-new Date(a.sent_date)));
});

// POST upload (array of emails) -> process & store
router.post('/upload', async (req, res) => {
  const { emails } = req.body;
  if (!Array.isArray(emails)) return res.status(400).json({ error: 'emails array required' });

  const processed = await processEmailBatch(emails);
  // assign ids and store
  const toStore = processed.map(e => ({ id: nanoid(), resolved: false, ...e }));
  db.data.emails.push(...toStore);
  await db.write();
  res.json({ inserted: toStore.length });
});

// POST generate reply for single email ID
router.post('/:id/generate', async (req, res) => {
  const id = req.params.id;
  await db.read();
  const email = (db.data.emails || []).find(e => e.id === id);
  if (!email) return res.status(404).json({ error: 'not found' });

  // re-run generation (processor includes AI draft)
  const processed = await processEmailBatch([email]);
  const newDraft = processed[0].ai_draft;
  email.ai_draft = newDraft;
  await db.write();
  res.json({ ai_draft: newDraft });
});

// PUT update email (e.g., edit draft or mark resolved)
router.put('/:id', async (req, res) => {
  const id = req.params.id;
  const updates = req.body;
  await db.read();
  const idx = (db.data.emails || []).findIndex(e => e.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  db.data.emails[idx] = { ...db.data.emails[idx], ...updates };
  await db.write();
  res.json(db.data.emails[idx]);
});

export default router;
