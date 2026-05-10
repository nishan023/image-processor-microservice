import app from './app';
import { initRabbitMQ } from '@shared/utils/rabbitmq';

const PORT = process.env.PORT || 4001;

// Start server function
async function startServer() {
  try {
    // Initialize RabbitMQ connection
    await initRabbitMQ(process.env.RABBITMQ_URL);
    
    app.listen(PORT, () => {
      console.log(`Auth service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start auth service:', error);
    process.exit(1);
  }
}

startServer();
