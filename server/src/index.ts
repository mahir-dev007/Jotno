import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { getDbMode, initDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import motherRoutes from './routes/mother.js';
import fatherRoutes from './routes/father.js';
import doctorRoutes from './routes/doctor.js';
import adminRoutes from './routes/admin.js';
import communityRoutes from './routes/community.js';
import chatRoutes from './routes/chat.js';
import gamesRoutes from './routes/games.js';
import { getAIStatus } from './services/ai.js';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '6mb' }));

app.get('/api/health', async (_req, res) => {
  const ai = await getAIStatus();
  res.json({
    status: 'ok',
    app: 'Matri-Jotno',
    bengaliName: 'মাতৃ যত্ন',
    dbMode: getDbMode(),
    ai,
  });
});

app.get('/api/app/version', (_req, res) => {
  res.json({
    latestVersion: process.env.APP_LATEST_VERSION || '1.2.0',
    versionCode: Number(process.env.APP_VERSION_CODE || 3),
    apkUrl:
      process.env.APP_APK_URL ||
      'https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk',
    releasePageUrl: 'https://github.com/mahir-dev007/Jotno/releases/latest',
    releaseNotesEn:
      'Includes Solo Mini-Games & live Husband-Wife Multiplayer, Midnight Lavender Light & Dark Mode, curated PPD Videos (EN & বাংলা), Profile Photo upload, Supabase PostgreSQL persistence, and live Gemini AI.',
    releaseNotesBn:
      'যুক্ত হয়েছে সোলো মিনি গেমস ও স্বামী-স্ত্রী মাল্টিপ্লেয়ার, লাইট ও ডার্ক মোড, পিপিডি ভিডিও ট্যাব, প্রোফাইল ছবি আপলোড, সুপাবেস ডেটা সিঙ্ক এবং লাইভ জেমিনি AI।',
    updatedAt: '2026-12-18',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/mother', motherRoutes);
app.use('/api/father', fatherRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/games', gamesRoutes);

// Serve built client SPA in production if available
const clientDist = path.resolve(process.cwd(), '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Matri-Jotno API Error]', err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Matri-Jotno API running on http://localhost:${PORT}`);
  });
}

export default app;
