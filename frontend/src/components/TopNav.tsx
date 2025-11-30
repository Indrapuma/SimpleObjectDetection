import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface TopNavProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
}

const MODEL_OPTIONS = [
  { id: 'yolov8', name: 'YOLOv8', description: 'General purpose object detection' },
  { id: 'yolov8-nano', name: 'YOLOv8-Nano', description: 'Faster, lightweight model' },
  { id: 'custom-a', name: 'Custom Model A', description: 'Custom trained model' },
  { id: 'custom-b', name: 'Custom Model B', description: 'Custom trained model' },
];

export function TopNav({ selectedModel, onModelChange }: TopNavProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-[#E5E7EB] px-6 py-4 sticky top-0 z-50 shadow-sm">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-[#111827] flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            Object Detection Viewer
          </h1>
          <p className="text-[#6B7280] text-sm mt-0.5">
            See what AI detects in your images and camera feed
          </p>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] rounded-lg transition-colors"
          >
            <span className="text-[#6B7280] text-sm">Model:</span>
            <span className="text-[#111827]">{selectedModel}</span>
            <ChevronDown className={`w-4 h-4 text-[#6B7280] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E5E7EB] rounded-lg shadow-lg overflow-hidden">
              {MODEL_OPTIONS.map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    onModelChange(model.name);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-left hover:bg-[#F9FAFB] transition-colors border-b border-[#E5E7EB] last:border-b-0 ${
                    selectedModel === model.name ? 'bg-[#EFF6FF]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[#111827]">{model.name}</div>
                      <div className="text-xs text-[#6B7280] mt-0.5">{model.description}</div>
                    </div>
                    {selectedModel === model.name && (
                      <div className="w-2 h-2 rounded-full bg-[#3B82F6]"></div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
