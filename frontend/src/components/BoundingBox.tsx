import { Detection } from '../App';

interface BoundingBoxProps {
  detection: Detection;
  containerWidth: number;
  containerHeight: number;
  isHovered: boolean;
}

export function BoundingBox({ detection, containerWidth, containerHeight, isHovered }: BoundingBoxProps) {
  const { bbox, label, confidence, color } = detection;

  // Calculate pixel positions
  const left = (bbox.x / 100) * containerWidth;
  const top = (bbox.y / 100) * containerHeight;
  const width = (bbox.width / 100) * containerWidth;
  const height = (bbox.height / 100) * containerHeight;

  return (
    <div
      className="absolute pointer-events-none transition-all duration-200"
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      {/* Bounding box border */}
      <div
        className={`w-full h-full rounded transition-all duration-200 ${
          isHovered ? 'opacity-100' : 'opacity-80'
        }`}
        style={{
          border: `${isHovered ? '3' : '2'}px solid ${color}`,
          boxShadow: isHovered ? `0 0 12px ${color}66` : 'none',
        }}
      />

      {/* Label tag */}
      <div
        className={`absolute -top-6 left-0 px-2 py-1 rounded text-xs text-white whitespace-nowrap transition-all duration-200 ${
          isHovered ? 'scale-110' : 'scale-100'
        }`}
        style={{
          backgroundColor: color,
          boxShadow: isHovered ? `0 2px 8px ${color}66` : '0 1px 3px rgba(0,0,0,0.2)',
        }}
      >
        {label} {confidence}%
      </div>
    </div>
  );
}
