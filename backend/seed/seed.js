import fs from 'fs';
import { join } from 'path';
import csv from 'csvtojson';

const csvPath = '/mnt/data/68b1acd44f393_Sample_Support_Emails_Dataset.csv';
const outPath = join(process.cwd(), 'src', 'db', 'db.json');

async function seed() {
  try {
    if (!fs.existsSync(csvPath)) {
      // fallback sample
      const sample = { emails: [ { sender: "eve@startup.io", subject: "Help required with account verification", body: "Do you support integration with third-party APIs?", sent_date: "2025-08-19 00:58:09" } ] };
      fs.writeFileSync(outPath, JSON.stringify(sample, null, 2));
      console.log('Seeded sample data (CSV not found).');
      return;
    }
    const jsonArr = await csv().fromFile(csvPath);
    const emails = jsonArr.map(r => ({ sender: r.sender || '', subject: r.subject || '', body: r.body || '', sent_date: r.sent_date || new Date().toISOString() }));
    fs.writeFileSync(outPath, JSON.stringify({ emails }, null, 2));
    console.log('Seeded db from CSV with', emails.length, 'emails.');
  } catch (err) {
    console.error('Seed error', err);
  }
}

seed();
