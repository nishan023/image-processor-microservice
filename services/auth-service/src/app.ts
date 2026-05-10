import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import { globalErrorHandler } from '@shared/middlewares/errorHandler';

// Initialize environment variables
dotenv.config();

const app = express();

// Standard middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Global error handler
app.use(globalErrorHandler as any);

// Basic health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Auth service is healthy' });
});

export default app;
