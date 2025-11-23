import { createSignal } from 'solid-js';
import { storageService, UploadResult } from '../service/storageService';

interface UseFileUploadOptions {
  onUploadStart?: () => void;
  onUploadSuccess?: (result: UploadResult) => void;
  onUploadError?: (error: string) => void;
  allowedTypes?: string[];
  maxFileSize?: number; // in bytes
}

export function useFileUpload(options: UseFileUploadOptions = {}) {
  const [uploading, setUploading] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [error, setError] = createSignal<string>('');

  const {
    onUploadStart,
    onUploadSuccess,
    onUploadError,
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    maxFileSize = 5 * 1024 * 1024 // 5MB default
  } = options;

  const validateFile = (file: File): string | null => {
    if (!storageService.validateFileType(file, allowedTypes)) {
      return `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`;
    }

    if (!storageService.validateFileSize(file, maxFileSize)) {
      return `File too large. Maximum size: ${(maxFileSize / 1024 / 1024).toFixed(1)}MB`;
    }

    return null;
  };

  const uploadFile = async (file: File, folder?: string): Promise<UploadResult> => {
    setUploading(true);
    setError('');
    setProgress(0);
    
    onUploadStart?.();

    try {
      // Validate file
      const validationError = validateFile(file);
      if (validationError) {
        throw new Error(validationError);
      }

      // Simulate progress (Firebase doesn't have progress events in v9)
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      // Upload file
      const result = await storageService.uploadFile(file, folder);

      clearInterval(progressInterval);
      setProgress(100);

      if (result.success) {
        onUploadSuccess?.(result);
      } else {
        throw new Error(result.error);
      }

      return result;
    } catch (err: any) {
      const errorMessage = err.message || 'Upload failed';
      setError(errorMessage);
      onUploadError?.(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setUploading(false);
    }
  };

  const uploadMultipleFiles = async (files: File[], folder?: string): Promise<UploadResult[]> => {
    setUploading(true);
    setError('');
    
    onUploadStart?.();

    try {
      const results = await storageService.uploadMultipleFiles(files, folder);
      
      const hasError = results.some(result => !result.success);
      if (!hasError) {
        onUploadSuccess?.(results[0]); // Call success with first result
      } else {
        const errorResult = results.find(result => !result.success);
        throw new Error(errorResult?.error);
      }

      return results;
    } catch (err: any) {
      const errorMessage = err.message || 'Upload failed';
      setError(errorMessage);
      onUploadError?.(errorMessage);
      return files.map(() => ({ success: false, error: errorMessage }));
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setError('');
    setProgress(0);
  };

  return {
    uploading,
    progress,
    error,
    uploadFile,
    uploadMultipleFiles,
    reset,
    validateFile
  };
}