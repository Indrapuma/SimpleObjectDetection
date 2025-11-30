import { Camera, Image, Video } from 'lucide-react';
import { SourceType } from '../App';

interface SourceSelectorProps {
  onSourceChange: (source: SourceType) => void;
}

export function SourceSelector({ onSourceChange }: SourceSelectorProps) {
  const sources = [
    {
      id: 'camera' as const,
      icon: Camera,
      title: 'Use Camera',
      description: 'Detect objects in real-time using your webcam',
    },
    {
      id: 'image' as const,
      icon: Image,
      title: 'Upload Image',
      description: 'Upload a photo to analyze for objects',
    },
    {
      id: 'video' as const,
      icon: Video,
      title: 'Upload Video',
      description: 'Analyze objects in video frames',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {sources.map((source) => {
        const Icon = source.icon;
        return (
          <button
            key={source.id}
            onClick={() => onSourceChange(source.id)}
            className="bg-white rounded-lg border-2 border-[#E5E7EB] p-8 hover:border-[#3B82F6] hover:shadow-lg transition-all duration-200 group text-left"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-[#EFF6FF] flex items-center justify-center mb-4 group-hover:bg-[#3B82F6] transition-colors">
                <Icon className="w-8 h-8 text-[#3B82F6] group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-[#111827] mb-2">{source.title}</h3>
              <p className="text-sm text-[#6B7280]">{source.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
