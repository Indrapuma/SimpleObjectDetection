import { useRef, useEffect, useState } from 'react';
import { Camera, Image as ImageIcon, Video, Upload, RefreshCw, AlertCircle } from 'lucide-react';
import { SourceType, Detection } from '../App';
import { BoundingBox } from './BoundingBox';
import { UploadZone } from './UploadZone';
import { LoadingOverlay } from './LoadingOverlay';

interface DetectionPreviewProps {
  sourceType: SourceType;
  imageUrl: string | null;
  detections: Detection[];
  isProcessing: boolean;
  onRunDetection: () => void;
  onSourceChange: (source: SourceType) => void;
  onImageUpload: (imageUrl: string) => void;
  onCameraPermission: (granted: boolean) => void;
  hoveredDetection: string | null;
  error: string | null;
}

export function DetectionPreview({
  sourceType,
  imageUrl,
  detections,
  isProcessing,
  onRunDetection,
  onSourceChange,
  onImageUpload,
  onCameraPermission,
  hoveredDetection,
  error,
}: DetectionPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [cameraError, setCameraError] = useState(false);

  // Reset camera error when switching away from camera
  useEffect(() => {
    if (sourceType !== 'camera') {
      setCameraError(false);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        setStream(null);
      }
    }
  }, [sourceType]);

  useEffect(() => {
    if (sourceType === 'camera' && !stream && !cameraError) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'user' } })
        .then((mediaStream) => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
          setCameraError(false);
          onCameraPermission(true);
        })
        .catch((err) => {
          console.error('Camera access denied:', err);
          setCameraError(true);
          onCameraPermission(false);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [sourceType]);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [imageUrl, sourceType]);

  const tabs = [
    { id: 'camera', icon: Camera, label: 'Camera' },
    { id: 'image', icon: ImageIcon, label: 'Image' },
    { id: 'video', icon: Video, label: 'Video' },
  ];

  return (
    <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden shadow-sm">
      {/* Source Tabs */}
      <div className="flex border-b border-[#E5E7EB] bg-[#F9FAFB]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onSourceChange(tab.id as SourceType)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 transition-colors ${
                sourceType === tab.id
                  ? 'bg-white text-[#3B82F6] border-b-2 border-[#3B82F6]'
                  : 'text-[#6B7280] hover:text-[#111827] hover:bg-white/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Preview Area */}
      <div className="p-6">
        <div
          ref={containerRef}
          className="relative bg-[#F9FAFB] rounded-lg overflow-hidden"
          style={{ minHeight: '400px' }}
        >
          {/* Camera View */}
          {sourceType === 'camera' && !cameraError && (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-contain"
                onLoadedMetadata={(e) => {
                  const video = e.currentTarget;
                  setDimensions({ width: video.videoWidth, height: video.videoHeight });
                }}
              />
              {detections.map((detection) => (
                <BoundingBox
                  key={detection.id}
                  detection={detection}
                  containerWidth={dimensions.width}
                  containerHeight={dimensions.height}
                  isHovered={hoveredDetection === detection.id}
                />
              ))}
              {isProcessing && <LoadingOverlay message="Detecting..." />}
            </>
          )}

          {/* Camera Error State */}
          {sourceType === 'camera' && cameraError && (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center max-w-md px-6">
                <div className="w-16 h-16 rounded-full bg-[#FEE2E2] flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-[#EF4444]" />
                </div>
                <h3 className="text-[#111827] mb-2">Camera access blocked</h3>
                <p className="text-sm text-[#6B7280] mb-4">
                  Please allow camera access in your browser settings to use this feature.
                </p>
                <a
                  href="https://support.google.com/chrome/answer/2693767"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#3B82F6] hover:underline"
                >
                  How to Enable Camera
                </a>
              </div>
            </div>
          )}

          {/* Image Upload */}
          {sourceType === 'image' && !imageUrl && (
            <UploadZone onImageUpload={onImageUpload} />
          )}

          {/* Image Preview */}
          {sourceType === 'image' && imageUrl && (
            <>
              <img
                src={imageUrl}
                alt="Uploaded preview"
                className="w-full h-full object-contain"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
                }}
              />
              {detections.map((detection) => (
                <BoundingBox
                  key={detection.id}
                  detection={detection}
                  containerWidth={dimensions.width}
                  containerHeight={dimensions.height}
                  isHovered={hoveredDetection === detection.id}
                />
              ))}
              {isProcessing && <LoadingOverlay message="Detecting..." />}
              <button
                onClick={() => onImageUpload('')}
                className="absolute top-4 right-4 px-3 py-1.5 bg-white/90 hover:bg-white border border-[#E5E7EB] rounded-md text-sm text-[#6B7280] hover:text-[#111827] transition-colors flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Change Image
              </button>
            </>
          )}

          {/* Video Upload Placeholder */}
          {sourceType === 'video' && (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center">
                <Video className="w-16 h-16 text-[#6B7280] mx-auto mb-4" />
                <p className="text-[#6B7280]">Video upload coming soon</p>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        {((sourceType === 'camera' && !cameraError) || (sourceType === 'image' && imageUrl)) && (
          <div className="mt-6">
            <button
              onClick={onRunDetection}
              disabled={isProcessing}
              className={`w-full py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2 ${
                isProcessing
                  ? 'bg-[#9CA3AF] cursor-not-allowed'
                  : detections.length > 0
                  ? 'bg-[#6B7280] hover:bg-[#4B5563] text-white'
                  : 'bg-[#3B82F6] hover:bg-[#2563EB] text-white shadow-lg hover:shadow-xl'
              }`}
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Detecting...
                </>
              ) : detections.length > 0 ? (
                <>
                  <RefreshCw className="w-5 h-5" />
                  Run Again
                </>
              ) : (
                <>
                  Run Detection
                  {sourceType === 'camera' && ' on Current Frame'}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}