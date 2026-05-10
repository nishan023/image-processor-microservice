import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import imageRoutes from './routes/image.routes';
import path from 'path';
import { globalErrorHandler } from '@shared/middlewares/errorHandler';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// static folder for processed images
app.use('/processed', express.static(path.join(__dirname, '../processed')));

// image routes
app.use('/api/images', imageRoutes);

// Global error handler
app.use(globalErrorHandler as any);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Image service is healthy' });
});

export default app;
