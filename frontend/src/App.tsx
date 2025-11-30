import { useState, useRef, useCallback } from 'react';
import { TopNav } from './components/TopNav';
import { SourceSelector } from './components/SourceSelector';
import { DetectionPreview } from './components/DetectionPreview';
import { DetectionPanel } from './components/DetectionPanel';
import { StatusBar } from './components/StatusBar';

export type SourceType = 'camera' | 'image' | 'video' | null;
export type StatusType = 'ready' | 'processing' | 'success' | 'error';

export interface Detection {
  id: string;
  label: string;
  confidence: number;
  bbox: { x: number; y: number; width: number; height: number };
  color: string;
}

const DETECTION_COLORS = [
  '#EF4444', // Red
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Orange
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Deep Orange
];

export default function App() {
  const [selectedModel, setSelectedModel] = useState('YOLOv8');
  const [activeSource, setActiveSource] = useState<SourceType>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [confidenceThreshold, setConfidenceThreshold] = useState(50);
  const [status, setStatus] = useState<StatusType>('ready');
  const [statusMessage, setStatusMessage] = useState('Ready to detect objects – choose a source to begin');
  const [hoveredDetection, setHoveredDetection] = useState<string | null>(null);
  const [cameraPermissionStatus, setCameraPermissionStatus] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [error, setError] = useState<string | null>(null);

  const handleSourceChange = (source: SourceType) => {
    if (detections.length > 0 && activeSource !== source) {
      const confirmed = window.confirm('Changing the source will clear current results. Continue?');
      if (!confirmed) return;
    }
    
    setActiveSource(source);
    setDetections([]);
    setError(null);
    
    if (source === 'camera') {
      setStatusMessage('Camera active – ready to detect');
    } else if (source === 'image') {
      setStatusMessage(uploadedImage ? 'Image loaded – ready to detect' : 'Upload an image to begin');
    } else if (source === 'video') {
      setStatusMessage('Upload a video to begin');
    }
    setStatus('ready');
  };

  const handleImageUpload = (imageUrl: string) => {
    setUploadedImage(imageUrl);
    setDetections([]);
    setStatusMessage('Image loaded – ready to detect');
    setStatus('ready');
    setError(null);
  };

  const handleCameraPermission = (granted: boolean) => {
    setCameraPermissionStatus(granted ? 'granted' : 'denied');
    if (granted) {
      setStatusMessage('Camera active – ready to detect');
      setError(null);
    } else {
      setStatusMessage('Error: Camera permission denied');
      setStatus('error');
      setError('camera-denied');
    }
  };

  const generateMockDetections = useCallback((threshold: number): Detection[] => {
    // Simulate realistic object detection results
    const possibleObjects = [
      { label: 'person', baseConfidence: 0.94 },
      { label: 'person', baseConfidence: 0.87 },
      { label: 'dog', baseConfidence: 0.91 },
      { label: 'car', baseConfidence: 0.78 },
      { label: 'bicycle', baseConfidence: 0.65 },
      { label: 'backpack', baseConfidence: 0.73 },
      { label: 'handbag', baseConfidence: 0.58 },
      { label: 'chair', baseConfidence: 0.82 },
      { label: 'laptop', baseConfidence: 0.88 },
      { label: 'cell phone', baseConfidence: 0.71 },
      { label: 'bottle', baseConfidence: 0.63 },
      { label: 'cup', baseConfidence: 0.55 },
    ];

    // Filter by threshold and add some randomness
    const filtered = possibleObjects
      .filter(obj => obj.baseConfidence >= threshold / 100)
      .map((obj, index) => ({
        id: `det-${Date.now()}-${index}`,
        label: obj.label,
        confidence: Math.round(obj.baseConfidence * 100),
        bbox: {
          x: Math.random() * 60 + 10, // 10-70%
          y: Math.random() * 60 + 10, // 10-70%
          width: Math.random() * 20 + 10, // 10-30%
          height: Math.random() * 20 + 10, // 10-30%
        },
        color: DETECTION_COLORS[index % DETECTION_COLORS.length],
      }));

    return filtered;
  }, []);

  const handleRunDetection = async () => {
    setStatus('processing');
    setStatusMessage('Running detection...');
    setDetections([]);
    setError(null);

    try {
      if (activeSource === 'image' && uploadedImage) {
        const blob = await (await fetch(uploadedImage)).blob();
        const form = new FormData();
        form.append('file', blob, 'upload.png');
        const response = await fetch('http://localhost:8000/inference', {
          method: 'POST',
          body: form
        })

        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Server error: ${text}`);
        }

        const data = await response.json();

        const mapped: Detection[] = (data.detections || []).map((detection: any, index:number) => {
          const xMin = Number(detection.bbox?.x_min ?? 0);
          const yMin = Number(detection.bbox?.y_min ?? 0);
          const xMax = Number(detection.bbox?.x_max ?? 0);
          const yMax = Number(detection.bbox?.y_max ?? 0);
          return {
            id: `det-${index}`,
            label: detection.class_label ?? detection.label ?? `class-${detection.class_id ?? index}`,
            confidence: Math.round((Number(detection.confidence ?? 0) || 0) * 100),
            bbox: {
              x: xMin,
              y: yMin,
              width: xMax - xMin,
              height: yMax - yMin,
            },
            color: DETECTION_COLORS[index % DETECTION_COLORS.length],
          } as Detection;
        });

        setDetections(mapped);
        
        if (mapped.length > 0) {
          setStatus('success');
          setStatusMessage(`Detection complete – found ${mapped.length} object${mapped.length === 1 ? '' : 's'}`);
        } else {
          setStatus('success');
          setStatusMessage('Detection complete – no objects found');
        }
        return;
        
    }

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    const results = generateMockDetections(confidenceThreshold);
    setDetections(results);

    if (results.length > 0) {
      setStatus('success');
      setStatusMessage(`Detection complete – found ${results.length} object${results.length === 1 ? '' : 's'}`);
    } else {
      setStatus('success');
      setStatusMessage('Detection complete – no objects found');
    }
    } catch (err: any) {
      setStatus('error');
      setStatusMessage('Detection failed');
      setError(err?.message ?? String(err));
    }
  };

  const handleModelChange = (model: string) => {
    if (detections.length > 0) {
      const confirmed = window.confirm('Changing the model will clear current results. Continue?');
      if (!confirmed) return;
    }
    setSelectedModel(model);
    setDetections([]);
  };

  const handleThresholdChange = (value: number) => {
    setConfidenceThreshold(value);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <TopNav 
        selectedModel={selectedModel}
        onModelChange={handleModelChange}
      />
      
      <main className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-[1600px] mx-auto w-full">
        {/* Preview Area - Left 60% */}
        <div className="flex-1 lg:w-[60%]">
          {activeSource === null ? (
            <SourceSelector onSourceChange={handleSourceChange} />
          ) : (
            <DetectionPreview
              sourceType={activeSource}
              imageUrl={uploadedImage}
              detections={detections}
              isProcessing={status === 'processing'}
              onRunDetection={handleRunDetection}
              onSourceChange={handleSourceChange}
              onImageUpload={handleImageUpload}
              onCameraPermission={handleCameraPermission}
              hoveredDetection={hoveredDetection}
              error={error}
            />
          )}
        </div>

        {/* Detection Panel - Right 40% */}
        <div className="lg:w-[40%]">
          <DetectionPanel
            detections={detections}
            confidenceThreshold={confidenceThreshold}
            onThresholdChange={handleThresholdChange}
            hasResults={detections.length > 0}
            onDetectionHover={setHoveredDetection}
            isProcessing={status === 'processing'}
            activeSource={activeSource}
          />
        </div>
      </main>

      <StatusBar 
        status={status}
        message={statusMessage}
        detectionCount={detections.length}
      />
    </div>
  );
}