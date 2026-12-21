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
import { openApiSpec, renderSwaggerHtml } from './swagger.js';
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
    latestVersion: process.env.APP_LATEST_VERSION || '1.5.0',
    versionCode: Number(process.env.APP_VERSION_CODE || 6),
    apkUrl:
      process.env.APP_APK_URL ||
      'https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk',
    releasePageUrl: 'https://github.com/mahir-dev007/Jotno/releases/latest',
    releaseNotesEn:
      'v1.5.0: Adds clinician-recommended 4-Consent Required Acknowledgements screen after account creation, removes all sample/demo dummy buttons and test data, stops bounced auth emails, and includes full PHQ-9 + Q1-Q30 screening & verbatim Privacy/User Policies.',
    releaseNotesBn:
      'v1.5.0: অ্যাকাউন্ট তৈরির পর চিকিৎসক-প্রস্তাবিত ৪টি প্রয়োজনীয় সম্মতি স্ক্রিন যুক্ত হয়েছে, সব ডামি/স্যাম্পল বাটন ও টেস্ট ডেটা সরানো হয়েছে এবং সম্পূর্ণ PHQ-9 + Q1-Q30 স্ক্রিনিং ও গোপনীয়তা/ব্যবহারকারী নীতিমালা রয়েছে।',
    updatedAt: '2026-12-21',
  });
});

app.get('/api/openapi.json', (req, res) => {
  const host = req.get('host');
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const currentServer = host ? `${proto}://${host}` : 'https://jotno-sigma.vercel.app';
  const servers = [
    { url: currentServer, description: 'Current Server' },
    ...openApiSpec.servers.filter((s) => s.url !== currentServer),
  ];
  res.json({ ...openApiSpec, servers });
});

app.get(['/api-docs', '/api-docs/', '/api/docs', '/api/docs/', '/swagger', '/swagger/'], (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderSwaggerHtml('/api/openapi.json'));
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
