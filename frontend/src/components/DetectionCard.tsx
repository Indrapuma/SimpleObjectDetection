import { Detection } from '../App';

interface DetectionCardProps {
  detection: Detection;
  onHover: (id: string | null) => void;
}

export function DetectionCard({ detection, onHover }: DetectionCardProps) {
  const { label, confidence, color, id } = detection;

  const getConfidenceBadgeColor = (conf: number) => {
    if (conf >= 80) return 'bg-[#10B981] text-white';
    if (conf >= 50) return 'bg-[#F59E0B] text-white';
    return 'bg-[#EF4444] text-white';
  };

  return (
    <div
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      className="bg-white border border-[#E5E7EB] rounded-lg p-4 hover:bg-[#F9FAFB] hover:border-[#3B82F6] transition-all cursor-pointer group"
      style={{ borderLeftWidth: '4px', borderLeftColor: color }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h4 className="text-[#111827] capitalize">{label}</h4>
            <span className={`text-xs px-2 py-1 rounded ${getConfidenceBadgeColor(confidence)}`}>
              {confidence}%
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mt-1">
            Position: {Math.round(detection.bbox.x)}%, {Math.round(detection.bbox.y)}%
          </p>
        </div>
        <div
          className="w-3 h-3 rounded-full group-hover:scale-125 transition-transform"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
