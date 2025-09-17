import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, PaperclipIcon, CloseIcon } from './icons';
import { Message, FileAttachment } from '../types';
import { avatarImage } from '../assets/avatar';

// FIX: Create the ChatWindow component for displaying messages and handling user input.
interface ChatWindowProps {
    onMessageSend: (message: string, attachment?: FileAttachment | null) => Promise<void>;
    messages: Message[];
    isLoading: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onMessageSend, messages, isLoading }) => {
    const [input, setInput] = useState('');
    const [attachment, setAttachment] = useState<FileAttachment | null>(null);
    const messagesEndRef = useRef<null | HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() && !attachment) return;
        const messageToSend = input;
        const attachmentToSend = attachment;

        setInput('');
        setAttachment(null);

        await onMessageSend(messageToSend, attachmentToSend);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };
    
    const handleFileButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                const base64 = result.split(',')[1];
                setAttachment({
                    base64,
                    mimeType: file.type,
                    name: file.name,
                });
            };
            reader.readAsDataURL(file);
        }
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleRemoveAttachment = () => {
        setAttachment(null);
    };

    return (
        <div className="flex-1 flex flex-col bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden w-full h-full">
            <header className="flex items-center gap-3 px-6 py-4 border-b border-slate-700 flex-shrink-0">
                <img src={avatarImage} alt="Cyrine avatar" className="w-8 h-8 rounded-full" />
                <h1 className="text-xl font-bold text-slate-200">Cyrine</h1>
            </header>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((message) => (
                    <div key={message.id} className={`flex items-start gap-4 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                        {message.sender === 'model' && <img src={avatarImage} alt="Cyrine avatar" className="w-8 h-8 rounded-full flex-shrink-0" />}
                        <div className={`max-w-xl px-5 py-3 rounded-2xl ${message.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-700 text-slate-300 rounded-bl-none'}`}>
                           {message.attachment && (
                                <div className="mb-2">
                                    <img src={`data:${message.attachment.mimeType};base64,${message.attachment.base64}`} alt={message.attachment.name} className="max-w-xs rounded-lg" />
                                </div>
                            )}
                            {message.imageUrl && (
                                <div className="mb-2">
                                    <img src={message.imageUrl} alt="Generated image" className="max-w-xs rounded-lg" />
                                </div>
                            )}
                            {message.text && <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>}
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-4">
                        <img src={avatarImage} alt="Cyrine avatar" className="w-8 h-8 rounded-full flex-shrink-0" />
                        <div className="max-w-xl px-5 py-3 rounded-2xl bg-slate-700 text-slate-300 rounded-bl-none">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-slate-700 flex-shrink-0">
                 {attachment && (
                    <div className="px-4 pb-2">
                        <div className="relative inline-block bg-slate-700 p-2 rounded-lg">
                            <img src={`data:${attachment.mimeType};base64,${attachment.base64}`} alt={attachment.name} className="h-20 w-auto rounded-md object-cover" />
                            <button 
                                onClick={handleRemoveAttachment}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-slate-900 rounded-full flex items-center justify-center border-2 border-slate-700 hover:bg-red-500/80"
                                title="Remove attachment"
                            >
                                <CloseIcon className="w-4 h-4 text-white" />
                            </button>
                        </div>
                    </div>
                )}
                <div className="relative">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    <button
                        onClick={handleFileButtonClick}
                        disabled={isLoading}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full hover:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                        title="Attach file"
                    >
                        <PaperclipIcon className="w-5 h-5 text-slate-400" />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask me anything..."
                        className="w-full bg-slate-700 border border-slate-600 rounded-full py-3 pl-14 pr-16 text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || (!input.trim() && !attachment)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                        title="Send message"
                    >
                        <SendIcon className="w-5 h-5 text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};