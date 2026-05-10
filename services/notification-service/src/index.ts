import dotenv from 'dotenv';
import { prisma } from './lib/prisma';
import { initRabbitMQ, consumeFromQueue } from '@shared/utils/rabbitmq';
import { RabbitMQEvents } from '@shared/types';

dotenv.config();

// start notification consumer function
async function startNotificationConsumer() {
  try {
    await initRabbitMQ(process.env.RABBITMQ_URL);
    
    console.log('Notification service waiting for messages...');
    
    await consumeFromQueue(RabbitMQEvents.IMAGE_PROCESSED, async (data) => {
      console.log('Received image.processed event:', data);
      const { imageId, userId } = data;

      // save notification with prisma
      await prisma.notification.create({
        data: {
          userId: String(userId),
          message: `Your image (ID: ${imageId}) has been processed successfully!`,
          type: 'image_processed',
        }
      });

      console.log(`Notification saved for user ${userId}`);
    });
  } catch (error) {
    console.error('Failed to start notification service consumer:', error);
    process.exit(1);
  }
}

startNotificationConsumer();
