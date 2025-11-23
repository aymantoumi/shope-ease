import { storage, ref, uploadBytes, getDownloadURL, deleteObject } from './firebase';

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
  filePath?: string; 
}

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

class StorageService {
  private userFolder = 'ayman_toumi'; 

  async uploadFile(
    file: File, 
    subfolder: string = '',
    metadata?: any
  ): Promise<UploadResult> {
    try {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileExtension = file.name.split('.').pop();
      const fileName = `${timestamp}_${randomString}.${fileExtension}`;
      
      const fullPath = subfolder 
        ? `${this.userFolder}/${subfolder}/${fileName}`
        : `${this.userFolder}/${fileName}`;

      const storageRef = ref(storage, fullPath);

      const snapshot = await uploadBytes(storageRef, file, metadata);
      
      const downloadURL = await getDownloadURL(snapshot.ref);

      return {
        success: true,
        url: downloadURL,
        filePath: fullPathx
      };
    } catch (error: any) {
      console.error('Error uploading file:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload file'
      };
    }
  }

  async uploadMultipleFiles(
    files: File[], 
    subfolder: string = ''
  ): Promise<UploadResult[]> {
    const uploadPromises = files.map(file => this.uploadFile(file, subfolder));
    return Promise.all(uploadPromises);
  }

  async getFileUrl(filePath: string): Promise<string> {
    try {
      const fullPath = filePath.startsWith(this.userFolder) 
        ? filePath 
        : `${this.userFolder}/${filePath}`;
      
      const storageRef = ref(storage, fullPath);
      return await getDownloadURL(storageRef);
    } catch (error: any) {
      console.error('Error getting file URL:', error);
      throw new Error('Failed to get file URL');
    }
  }

  async deleteFile(fileUrl: string): Promise<{ success: boolean; error?: string }> {
    try {
      const filePath = this.extractFilePathFromUrl(fileUrl);
      
      if (!filePath.startsWith(this.userFolder)) {
        return {
          success: false,
          error: 'Cannot delete files outside your folder'
        };
      }

      const storageRef = ref(storage, filePath);
      await deleteObject(storageRef);
      
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting file:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete file'
      };
    }
  }

  async listFiles(subfolder: string = ''): Promise<string[]> {
    // Note: Firebase Web v9 doesn't have a direct listFiles method
    // You might need to use a Cloud Function or keep track of files in your database
    console.log('List files functionality would require Cloud Functions');
    return [];
  }

  private extractFilePathFromUrl(url: string): string {
    try {
      const baseUrl = `https://firebasestorage.googleapis.com/v0/b/${import.meta.env.VITE_FIREBASE_STORAGE_BUCKET}/o/`;
      const encodedFilePath = url.replace(baseUrl, '').split('?')[0];
      return decodeURIComponent(encodedFilePath);
    } catch (error) {
      throw new Error('Invalid Firebase Storage URL');
    }
  }

  getFullPath(filename: string, subfolder: string = ''): string {
    return subfolder 
      ? `${this.userFolder}/${subfolder}/${filename}`
      : `${this.userFolder}/${filename}`;
  }

  validateFileType(file: File, allowedTypes: string[]): boolean {
    return allowedTypes.includes(file.type);
  }

  validateFileSize(file: File, maxSize: number): boolean {
    return file.size <= maxSize;
  }

  getFileMetadata(file: File): FileMetadata {
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    };
  }
}

export const storageService = new StorageService();