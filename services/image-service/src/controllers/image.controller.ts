import { Response } from 'express';
import { AuthRequest } from '@shared/middlewares/auth';
import { ImageService } from '../services/image.service';

// upload image function
export const uploadImage = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const file = req.file;
    let transformations: string[] = [];

    if (req.body.transformations) {
      try {
        transformations = typeof req.body.transformations === 'string' 
          ? JSON.parse(req.body.transformations) 
          : req.body.transformations;
      } catch (e) {
        console.error('Failed to parse transformations:', e);
      }
    }

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    if (!file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const imageJob = await ImageService.processUpload(userId, file, transformations);

    res.status(202).json({
      message: 'Image uploaded and queued for processing',
      image: imageJob,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading image', error: error.message });
  }
};

// get user images history function
export const getUserImages = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const images = await ImageService.getUserHistory(userId);

    res.status(200).json({ images });
  } catch (error: any) {
    console.error('History error:', error);
    res.status(500).json({ message: 'Error fetching history', error: error.message });
  }
};

// delete image function
export const deleteImage = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    await ImageService.deleteImage(userId, id);

    res.status(200).json({ message: 'Image deleted successfully' });
  } catch (error: any) {
    console.error('Delete error:', error);
    if (error.message === 'Image not found') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error deleting image', error: error.message });
  }
};
