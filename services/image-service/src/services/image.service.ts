import { prisma } from '../lib/prisma';
import { publishToQueue } from '@shared/utils/rabbitmq';
import { RabbitMQEvents } from '@shared/types';

export class ImageService {
  // process uploaded image metadata and publish event
  static async processUpload(userId: string, file: Express.Multer.File, transformations: string[] = []) {
    if (!file) {
      throw new Error('No image file provided');
    }

    // save image metadata with prisma
    const imageJob = await prisma.image.create({
      data: {
        userId,
        originalName: file.originalname,
        fileName: file.filename,
        path: file.path,
        status: 'pending',
        transformations: transformations,
      }
    });

    // publish image uploaded event
    await publishToQueue(RabbitMQEvents.IMAGE_UPLOADED, {
      imageId: imageJob.id,
      userId: imageJob.userId,
      path: file.path,
      filename: file.filename,
      transformations: transformations,
    });

    return imageJob;
  }

  // get user images history
  static async getUserHistory(userId: string) {
    const images = await prisma.image.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    return images;
  }

  // delete image and its files
  static async deleteImage(userId: string, imageId: string) {
    const image = await prisma.image.findFirst({
      where: { id: imageId, userId }
    });

    if (!image) {
      throw new Error('Image not found');
    }

    // Delete files from disk
    const fs = require('fs');
    const path = require('path');

    try {
      // Delete original file
      if (image.path && fs.existsSync(image.path)) {
        fs.unlinkSync(image.path);
      }

      // Delete processed file if exists
      if (image.processedPath && fs.existsSync(image.processedPath)) {
        fs.unlinkSync(image.processedPath);
      }
    } catch (err) {
      console.error('Error deleting files from disk:', err);
      // We continue with DB deletion even if files fail
    }

    // Delete record from DB
    return await prisma.image.delete({
      where: { id: imageId }
    });
  }
}
