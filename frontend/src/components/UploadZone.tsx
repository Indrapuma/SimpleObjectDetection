import { useState, useRef } from 'react';
import { Upload, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onImageUpload: (imageUrl: string) => void;
}

export function UploadZone({ onImageUpload }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndUpload = (file: File) => {
    setError(null);

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file format. Please upload JPG, PNG, or WebP images.');
      return;
    }

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File too large. Please upload images under 10MB.');
      return;
    }

    // Create URL and pass to parent
    const imageUrl = URL.createObjectURL(file);
    onImageUpload(imageUrl);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      validateAndUpload(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndUpload(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex items-center justify-center h-[400px] p-6">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`w-full h-full border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all ${
          error
            ? 'border-[#EF4444] bg-[#FEE2E2]/30'
            : isDragActive
            ? 'border-[#3B82F6] bg-[#EFF6FF]'
            : 'border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#3B82F6] hover:bg-[#EFF6FF]/50'
        }`}
      >
        {error ? (
          <>
            <div className="w-16 h-16 rounded-full bg-[#FEE2E2] flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-[#EF4444]" />
            </div>
            <p className="text-[#EF4444] mb-2">{error.split('.')[0]}</p>
            <p className="text-sm text-[#6B7280] mb-4">{error.split('.').slice(1).join('.')}</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setError(null);
              }}
              className="px-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm text-[#111827] hover:bg-[#F9FAFB] transition-colors"
            >
              Try Again
            </button>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-[#EFF6FF] flex items-center justify-center mb-4">
              <Upload className={`w-8 h-8 transition-colors ${isDragActive ? 'text-[#3B82F6]' : 'text-[#6B7280]'}`} />
            </div>
            <p className="text-[#111827] mb-2">Drag and drop an image here</p>
            <p className="text-sm text-[#6B7280] mb-4">or click to browse</p>
            <p className="text-xs text-[#9CA3AF]">Supports JPG, PNG, WebP (max 10MB)</p>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    </div>
  );
}
