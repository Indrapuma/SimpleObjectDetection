import { CheckCircle, RefreshCw, AlertCircle, Circle } from 'lucide-react';
import { StatusType } from '../App';

interface StatusBarProps {
  status: StatusType;
  message: string;
  detectionCount: number;
}

export function StatusBar({ status, message, detectionCount }: StatusBarProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-[#10B981]" />;
      case 'processing':
        return <RefreshCw className="w-4 h-4 text-[#3B82F6] animate-spin" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[#EF4444]" />;
      default:
        return <Circle className="w-4 h-4 text-[#10B981] fill-[#10B981]" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'text-[#10B981]';
      case 'processing':
        return 'text-[#3B82F6]';
      case 'error':
        return 'text-[#EF4444]';
      default:
        return 'text-[#6B7280]';
    }
  };

  const getTip = () => {
    if (status === 'success' && detectionCount > 0) {
      return 'Tip: Hover over detections to highlight them in the preview';
    }
    if (status === 'success' && detectionCount === 0) {
      return 'Tip: Try adjusting the confidence threshold or using better lighting';
    }
    if (status === 'ready') {
      return 'Tip: Adjust confidence threshold for better results';
    }
    return null;
  };

  const tip = getTip();

  return (
    <footer className="bg-white border-t border-[#E5E7EB] px-6 py-3 sticky bottom-0">
      <div className="max-w-[1600px] mx-auto flex items-center gap-2 text-sm">
        {getStatusIcon()}
        <span className={getStatusColor()}>{message}</span>
        {tip && (
          <>
            <span className="text-[#E5E7EB]">|</span>
            <span className="text-[#9CA3AF]">{tip}</span>
          </>
        )}
      </div>
    </footer>
  );
}
