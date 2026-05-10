import app from './app';
import { initRabbitMQ } from '@shared/utils/rabbitmq';
import { startImageWorker } from './worker';
import fs from 'fs';
import path from 'path';

const PORT = process.env.PORT || 4002;

// ensure upload and processed directories exist
const uploadDir = path.join(__dirname, '../uploads');
const processedDir = path.join(__dirname, '../processed');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(processedDir)) fs.mkdirSync(processedDir);

async function startServer() {
  try {
    // initialize RabbitMQ
    await initRabbitMQ(process.env.RABBITMQ_URL);
    
    // start background worker
    startImageWorker();
    
    app.listen(PORT, () => {
      console.log(`Image service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start image service:', error);
    process.exit(1);
  }
}

startServer();
