'use client';

import { useState, useRef } from 'react';
import { useImages } from '@/lib/image-context';
import { Button } from '@/components/ui/button';
import { Upload, Image as ImageIcon, CheckCircle2, AlertCircle, FileCheck, X, Loader2 } from 'lucide-react';

export default function ImageUploader() {
  const { uploadImage, loading } = useImages();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError('');

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      validateAndSetFile(files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file');
      setSelectedFile(null);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      setSelectedFile(null);
      return;
    }

    setError('');
    setSelectedFile(file);
  };

  const handleUpload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedFile) return;

    try {
      await uploadImage(selectedFile, ['compress']);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="glass rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500" />
      
      <div className="relative mb-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4 animate-in fade-in zoom-in duration-700">
          <Upload className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-3xl font-black text-foreground tracking-tight">Upload Image</h2>
        <p className="text-muted-foreground text-sm font-medium">Auto-compression enabled for optimal quality</p>
      </div>

      <label
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative block border-2 border-dashed rounded-[2rem] p-12 text-center transition-all duration-500 cursor-pointer overflow-hidden ${
          dragActive
            ? 'border-primary bg-primary/10 scale-[1.02]'
            : selectedFile 
              ? 'border-emerald-500/50 bg-emerald-500/5'
              : 'border-white/10 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.05]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          disabled={loading}
          className="hidden"
        />
        
        <div className="relative z-0">
          <div className="mx-auto w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6 group-hover/drop:scale-110 group-hover/drop:bg-white/10 transition-all duration-500 shadow-2xl shadow-black/20">
            {loading ? (
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            ) : selectedFile ? (
              <FileCheck className="w-10 h-10 text-emerald-400" />
            ) : (
              <ImageIcon className={`w-10 h-10 ${dragActive ? 'text-primary' : 'text-muted-foreground/50'}`} />
            )}
          </div>
          
          <div className="space-y-2">
            {selectedFile ? (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center justify-center space-x-2">
                  <p className="text-emerald-400 font-black text-lg tracking-tight truncate max-w-[250px]">
                    {selectedFile.name}
                  </p>
                  <button 
                    onClick={clearSelection}
                    className="p-1 rounded-full bg-white/10 hover:bg-red-500/20 hover:text-red-400 transition-colors relative z-20"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-1">Ready to process</p>
              </div>
            ) : (
              <div className="animate-in fade-in duration-700">
                <p className="text-foreground font-black text-xl tracking-tight">Drop your file here</p>
                <p className="text-muted-foreground text-sm font-medium mt-1">or click to browse local storage</p>
              </div>
            )}
          </div>

          {!selectedFile && (
            <div className="mt-8 flex items-center justify-center space-x-6 text-[10px] text-muted-foreground/40 font-black uppercase tracking-[0.2em]">
              <span className="flex items-center">PNG</span>
              <span className="flex items-center">JPG</span>
              <span className="flex items-center">WEBP</span>
            </div>
          )}
        </div>
      </label>

      {error && (
        <div className="mt-6 flex items-start space-x-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider">Upload Error</p>
            <p className="font-medium opacity-90">{error}</p>
          </div>
        </div>
      )}

      <Button
        onClick={handleUpload}
        disabled={loading || !selectedFile}
        className="w-full mt-8 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-lg shadow-2xl shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:scale-100"
      >
        {loading ? (
          <span className="flex items-center">
            <Loader2 className="w-5 h-5 mr-3 animate-spin" /> 
            PROCESSING...
          </span>
        ) : (
          <span className="flex items-center uppercase tracking-widest">
            <CheckCircle2 className="w-5 h-5 mr-3" /> 
            Start Magic
          </span>
        )}
      </Button>
    </div>
  );
}


