import React, { useState } from 'react';
import { WindowFrame } from '../WindowFrame';

export const NotepadApp: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [text, setText] = useState('');

  return (
    <WindowFrame title="Notepad" onClose={onClose}>
      <textarea
        className="w-full flex-1 bg-slate-900 text-slate-200 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono resize-none border border-slate-700"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing your notes here..."
      />
    </WindowFrame>
  );
};