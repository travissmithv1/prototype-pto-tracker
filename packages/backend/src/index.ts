import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './database';
import { setupDemoUser } from './setup';
import authRouter from './routes/auth';
import ptoRouter from './routes/pto';
import timeOffRouter from './routes/timeOff';
import projectionRouter from './routes/projection';
import alertRouter from './routes/alerts';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { auditMiddleware } from './middleware/audit';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(auditMiddleware);

app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/pto', authMiddleware, ptoRouter);
app.use('/api/time-off', authMiddleware, timeOffRouter);
app.use('/api/projections', authMiddleware, projectionRouter);
app.use('/api/alerts', authMiddleware, alertRouter);

app.use(errorHandler);

async function startServer() {
  try {
    await pool.query('SELECT NOW()');
    await setupDemoUser();
    app.listen(PORT);
  } catch (error) {
    process.exit(1);
  }
}

startServer();