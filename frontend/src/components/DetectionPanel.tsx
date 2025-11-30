import { Detection, SourceType } from '../App';
import { DetectionCard } from './DetectionCard';
import { Sliders, Search } from 'lucide-react';

interface DetectionPanelProps {
  detections: Detection[];
  confidenceThreshold: number;
  onThresholdChange: (value: number) => void;
  hasResults: boolean;
  onDetectionHover: (id: string | null) => void;
  isProcessing: boolean;
  activeSource: SourceType;
}

export function DetectionPanel({
  detections,
  confidenceThreshold,
  onThresholdChange,
  hasResults,
  onDetectionHover,
  isProcessing,
  activeSource,
}: DetectionPanelProps) {
  const getHelperText = (value: number) => {
    if (value <= 30) return 'Lower threshold = more detections, but less precise';
    if (value <= 65) return 'Balanced precision and recall';
    return 'Higher threshold = fewer but more accurate detections';
  };

  return (
    <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden shadow-sm h-full flex flex-col">
      {/* Settings Section */}
      <div className="p-6 border-b border-[#E5E7EB] bg-[#F9FAFB]">
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-5 h-5 text-[#6B7280]" />
          <h3 className="text-[#111827]">Settings</h3>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-[#6B7280]">Confidence Threshold</label>
            <span className="text-sm text-[#111827] px-2 py-1 bg-white rounded border border-[#E5E7EB]">
              {confidenceThreshold}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={confidenceThreshold}
            onChange={(e) => onThresholdChange(Number(e.target.value))}
            disabled={isProcessing}
            className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${confidenceThreshold}%, #E5E7EB ${confidenceThreshold}%, #E5E7EB 100%)`,
            }}
          />
          <p className="text-xs text-[#6B7280] mt-2">{getHelperText(confidenceThreshold)}</p>
          {hasResults && (
            <p className="text-xs text-[#F59E0B] mt-2 flex items-center gap-1">
              <span>⚠️</span>
              Run detection again to apply new threshold
            </p>
          )}
        </div>
      </div>

      {/* Results Section */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {activeSource === null ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center">
              <div className="text-6xl mb-4">👈</div>
              <p className="text-[#6B7280] mb-1">Select an input source to get started</p>
              <p className="text-sm text-[#9CA3AF]">Detection results will appear here</p>
            </div>
          </div>
        ) : isProcessing ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full border-4 border-[#E5E7EB] border-t-[#3B82F6] animate-spin mx-auto mb-4"></div>
              <p className="text-[#6B7280]">Analyzing image...</p>
            </div>
          </div>
        ) : detections.length === 0 && !hasResults ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center max-w-xs">
              <div className="w-16 h-16 rounded-full bg-[#F9FAFB] flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-[#6B7280]" />
              </div>
              <p className="text-[#6B7280] mb-1">Run detection to see results</p>
              <p className="text-sm text-[#9CA3AF]">
                Click the button below the preview to start
              </p>
            </div>
          </div>
        ) : detections.length === 0 && hasResults ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center max-w-xs">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-[#111827] mb-2">No objects detected</p>
              <p className="text-sm text-[#6B7280] mb-4">
                The model didn't find any objects above {confidenceThreshold}% confidence
              </p>
              <div className="p-3 bg-[#EFF6FF] rounded-lg text-left">
                <p className="text-xs text-[#6B7280] mb-1">💡 Suggestions:</p>
                <ul className="text-xs text-[#6B7280] space-y-1">
                  <li>• Try lowering the confidence threshold</li>
                  <li>• Use a different image or model</li>
                  <li>• Ensure objects are clearly visible</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="p-6 border-b border-[#E5E7EB]">
              <p className="text-[#111827]">
                Found <span className="font-semibold">{detections.length}</span> object
                {detections.length === 1 ? '' : 's'}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {detections.map((detection) => (
                <DetectionCard
                  key={detection.id}
                  detection={detection}
                  onHover={onDetectionHover}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
