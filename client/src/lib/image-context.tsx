'use client';

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';

export interface ImageJob {
  id: string;
  originalFileName: string;
  uploadedAt: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  transformations: string[];
  outputUrl?: string;
  errorMessage?: string;
}

interface ImageContextType {
  images: ImageJob[];
  loading: boolean;
  error: string | null;
  uploadImage: (file: File, transformations: string[]) => Promise<void>;
  fetchImages: () => Promise<void>;
  deleteImage: (id: string) => Promise<void>;
  retryImage: (id: string) => Promise<void>;
  clearImages: () => void;
}

const ImageContext = createContext<ImageContextType | undefined>(undefined);

export function ImageProvider({ children }: { children: ReactNode }) {
  const [images, setImages] = useState<ImageJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchImages = useCallback(async () => {
    try {
      const response = await fetch('/api/images');
      if (!response.ok) throw new Error('Failed to fetch images');
      const data = await response.json();
      
      const normalizedImages = (data.images || []).map((img: any) => ({
        id: img.id,
        originalFileName: img.originalName,
        uploadedAt: img.createdAt,
        status: img.status === 'pending' ? 'queued' : img.status,
        transformations: img.transformations,
        outputUrl: img.processedPath ? `/api/images/processed/${img.processedPath.split('/').pop()}` : undefined,
        errorMessage: img.errorMessage,
      }));
      
      setImages(normalizedImages);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch images';
      setError(message);
    }
  }, []);

  const uploadImage = useCallback(async (file: File, transformations: string[]) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('transformations', JSON.stringify(transformations));

      const response = await fetch('/api/images/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Upload failed');
      }

      const data = await response.json();
      const img = data.image;
      const normalizedImage = {
        id: img.id,
        originalFileName: img.originalName,
        uploadedAt: img.createdAt,
        status: img.status === 'pending' ? 'queued' : img.status,
        transformations: img.transformations,
        outputUrl: img.processedPath ? `/api/images/processed/${img.processedPath.split('/').pop()}` : undefined,
        errorMessage: img.errorMessage,
      };
      setImages((prev) => [normalizedImage, ...prev]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteImage = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/images/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete image');
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete image';
      setError(message);
    }
  }, []);

  const retryImage = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/images/${id}/retry`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to retry image');
      const data = await response.json();
      setImages((prev) =>
        prev.map((img) => (img.id === id ? data.job : img))
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to retry image';
      setError(message);
    }
  }, []);

  const clearImages = useCallback(() => {
    setImages([]);
    setError(null);
  }, []);

  return (
    <ImageContext.Provider
      value={{
        images,
        loading,
        error,
        uploadImage,
        fetchImages,
        deleteImage,
        retryImage,
        clearImages,
      }}
    >
      {children}
    </ImageContext.Provider>
  );
}

export function useImages() {
  const context = useContext(ImageContext);
  if (!context) {
    throw new Error('useImages must be used within ImageProvider');
  }
  return context;
}
