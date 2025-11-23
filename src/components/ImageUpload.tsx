import { Component, createSignal, Show, For } from 'solid-js';
import { useFileUpload } from '../hooks/useFileUpload';

interface ImageUploadProps {
  onImageUpload: (url: string) => void;
  onImagesUpload?: (urls: string[]) => void;
  multiple?: boolean;
  folder?: string;
  maxFiles?: number;
  label?: string;
}

const ImageUpload: Component<ImageUploadProps> = (props) => {
  const [previewUrls, setPreviewUrls] = createSignal<string[]>([]);
  
  const { uploading, progress, error, uploadFile, uploadMultipleFiles, reset } = useFileUpload({
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    onUploadSuccess: (result) => {
      if (result.url) {
        if (props.multiple) {
          setPreviewUrls(prev => [...prev, result.url!]);
          props.onImagesUpload?.([...previewUrls(), result.url!]);
        } else {
          setPreviewUrls([result.url!]);
          props.onImageUpload(result.url!);
        }
      }
    },
    onUploadError: (error) => {
      console.error('Upload error:', error);
    }
  });

  const handleFileSelect = async (event: Event) => {
    const target = event.target as HTMLInputElement;
    const files = Array.from(target.files || []);

    if (files.length === 0) return;

    if (props.multiple) {
      const results = await uploadMultipleFiles(files, props.folder);
      const urls = results.filter(r => r.success && r.url).map(r => r.url!);
      props.onImagesUpload?.(urls);
    } else {
      const file = files[0];
      await uploadFile(file, props.folder);
    }

    // Reset input
    target.value = '';
  };

  const removeImage = (index: number) => {
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    if (props.multiple) {
      props.onImagesUpload?.(previewUrls().filter((_, i) => i !== index));
    } else {
      props.onImageUpload('');
    }
  };

  return (
    <div class="space-y-4">
      {/* Label */}
      <Show when={props.label}>
        <label class="block text-sm font-medium text-gray-700">
          {props.label}
        </label>
      </Show>

      {/* Upload Area */}
      <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition duration-150">
        <input
          type="file"
          accept="image/*"
          multiple={props.multiple}
          onChange={handleFileSelect}
          disabled={uploading()}
          class="hidden"
          id="image-upload"
        />
        <label
          for="image-upload"
          class="cursor-pointer block"
        >
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <div class="mt-2">
            <span class="text-sm font-medium text-blue-600">Upload images</span>
            <p class="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
          </div>
        </label>
      </div>

      {/* Progress Bar */}
      <Show when={uploading()}>
        <div class="bg-gray-100 rounded-full h-2">
          <div 
            class="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress()}%` }}
          ></div>
        </div>
        <p class="text-sm text-gray-600 text-center">Uploading... {progress()}%</p>
      </Show>

      {/* Error Message */}
      <Show when={error()}>
        <div class="bg-red-50 border border-red-200 rounded-lg p-3">
          <p class="text-red-700 text-sm">{error()}</p>
        </div>
      </Show>

      {/* Image Previews */}
      <Show when={previewUrls().length > 0}>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <For each={previewUrls()}>
            {(url, index) => (
              <div class="relative group">
                <img
                  src={url}
                  alt={`Preview ${index() + 1}`}
                  class="w-full h-24 object-cover rounded-lg"
                />
                <button
                  onClick={() => removeImage(index())}
                  class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                >
                  ×
                </button>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
};

export default ImageUpload;