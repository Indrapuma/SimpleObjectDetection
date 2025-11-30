import { RefreshCw } from 'lucide-react';

interface LoadingOverlayProps {
  message?: string;
}

export function LoadingOverlay({ message = 'Processing...' }: LoadingOverlayProps) {
  return (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
      <div className="flex flex-col items-center gap-3">
        <RefreshCw className="w-10 h-10 text-[#3B82F6] animate-spin" />
        <p className="text-[#111827]">{message}</p>
      </div>
    </div>
  );
}
