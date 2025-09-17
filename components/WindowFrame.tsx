import React from 'react';
import { CloseIcon } from './icons';

interface WindowFrameProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ title, onClose, children, className }) => {
  return (
    <div className={`pointer-events-auto bg-slate-800 border-slate-700 flex flex-col overflow-hidden animate-in fade-in-0 zoom-in-95 duration-300 
                     fixed inset-0 z-50 md:relative md:inset-auto md:rounded-lg md:border md:shadow-2xl md:max-h-[80vh]
                     ${className}`}>
      <header className="flex items-center justify-between px-4 py-2 bg-slate-900/70 border-b border-slate-700 flex-shrink-0">
        <h2 className="font-bold text-sm text-slate-300">{title}</h2>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-500/80 text-slate-400 hover:text-white transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </header>
      <div className="p-4 flex-1 flex flex-col overflow-y-auto">
        {children}
      </div>
    </div>
  );
};