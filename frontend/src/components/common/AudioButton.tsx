import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface AudioButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({ text, size = 'md', className = '' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const playingRef = useRef(false);
  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      if (playingRef.current && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHasError(false);

    if (!('speechSynthesis' in window)) {
      setHasError(true);
      showToast('Trình duyệt của bạn chưa hỗ trợ phát âm tiếng Nhật.', 'error');
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.88;

      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find(v => v.lang.includes('ja') || v.lang.includes('JP'));
      if (jaVoice) utterance.voice = jaVoice;

      utterance.onstart = () => {
        playingRef.current = true;
        setIsPlaying(true);
      };
      utterance.onend = () => {
        playingRef.current = false;
        setIsPlaying(false);
      };
      utterance.onerror = (event) => {
        playingRef.current = false;
        setIsPlaying(false);
        // Không đánh dấu lỗi khi chỉ bị ngắt do bấm nút loa khác
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setHasError(true);
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      playingRef.current = false;
      setIsPlaying(false);
      setHasError(true);
    }
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs',
    md: 'p-2 text-sm',
    lg: 'p-2.5 text-base'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <button
      onClick={handleSpeak}
      title={hasError ? 'Không thể phát âm' : `Nghe phát âm: ${text}`}
      className={`inline-flex items-center justify-center rounded-xl transition-all ${sizeClasses[size]} ${
        isPlaying
          ? 'bg-red-500 text-white scale-110 shadow-md shadow-red-200'
          : hasError
          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
          : 'bg-red-50 text-red-600 hover:bg-red-100 hover:scale-105 active:scale-95'
      } ${className}`}
    >
      {hasError ? <VolumeX className={iconSizes[size]} /> : <Volume2 className={`${iconSizes[size]} ${isPlaying ? 'animate-pulse' : ''}`} />}
    </button>
  );
};
