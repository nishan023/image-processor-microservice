import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { prisma } from './lib/prisma';
import { consumeFromQueue, publishToQueue } from '../../../shared/utils/rabbitmq';
import { RabbitMQEvents } from '../../../shared/types';

// start image worker function
export async function startImageWorker() {
  console.log('Image processing worker started...');

  await consumeFromQueue(RabbitMQEvents.IMAGE_UPLOADED, async (data) => {
    const { imageId, path: imagePath, filename, userId } = data;
    console.log(`Processing image ${imageId}: ${filename}`);

    try {
      // update status to processing
      await prisma.image.update({
        where: { id: imageId },
        data: { status: 'processing' }
      });

      const processedFileName = `processed-${filename}`;
      const processedDir = path.join(__dirname, '../processed');
      const processedPath = path.join(processedDir, processedFileName);

      // ensure directory exists
      if (!fs.existsSync(processedDir)) {
        fs.mkdirSync(processedDir, { recursive: true });
      }

      // resize image using sharp
      await sharp(imagePath)
        .resize(800, 800, { fit: 'inside' })
        .toFile(processedPath);

      // update status to completed
      await prisma.image.update({
        where: { id: imageId },
        data: {
          status: 'completed',
          processedPath: `/processed/${processedFileName}`
        }
      });

      console.log(`Image ${imageId} processed successfully`);

      // publish image processed event for notifications
      await publishToQueue(RabbitMQEvents.IMAGE_PROCESSED, {
        imageId,
        userId: userId,
        status: 'completed',
      });
    } catch (error) {
      console.error(`Failed to process image ${imageId}:`, error);

      await prisma.image.update({
        where: { id: imageId },
        data: { status: 'failed' }
      });

      throw error;
    }
  });
}
