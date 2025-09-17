import React, { useState } from 'react';
import { AppState, Message, AppName, FileAttachment } from './types';
import { getChatResponse, generateImage } from './services/geminiService';
import { ChatWindow } from './components/ChatWindow';
import { CalculatorApp } from './components/apps/Calculator';
import { NotepadApp } from './components/apps/Notepad';
import { BrowserApp } from './components/apps/Browser';
import { CalculatorIcon, NotepadIcon, BrowserIcon } from './components/icons';

// FIX: Implement the main App component to manage chat state and open applications. This resolves the module error in index.tsx.
const App: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', sender: 'model', text: 'Hello! How can I help you today? I can open a calculator, a notepad, or search the web for you.' }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [openApps, setOpenApps] = useState<AppState[]>([]);

    const handleSendMessage = async (text: string, attachment?: FileAttachment | null) => {
        const userMessage: Message = { 
            id: Date.now().toString(), 
            sender: 'user', 
            text,
            attachment: attachment || undefined,
        };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const { text: responseText, toolCalls } = await getChatResponse(newMessages);

            if (toolCalls && toolCalls.length > 0) {
                for (const toolCall of toolCalls) {
                    if (toolCall.name === 'image_generator') {
                         try {
                            const imageBase64 = await generateImage(toolCall.args.prompt);
                            const imageMessage: Message = {
                                id: (Date.now() + Math.random()).toString(),
                                sender: 'model',
                                text: `Here's the image of "${toolCall.args.prompt}" you asked for.`,
                                imageUrl: `data:image/png;base64,${imageBase64}`
                            };
                            setMessages(prev => [...prev, imageMessage]);
                        } catch (e) {
                            console.error(e);
                            const errorMessage: Message = { 
                                id: (Date.now() + Math.random()).toString(), 
                                sender: 'model', 
                                text: 'Sorry, I failed to create the image.' 
                            };
                            setMessages(prev => [...prev, errorMessage]);
                        }
                    } else {
                        const appName = toolCall.name.replace('open_', '') as AppName;
                        if (appName === 'browser' || appName === 'calculator' || appName === 'notepad') {
                             const newApp: AppState = {
                                id: `app-${Date.now()}-${Math.random()}`,
                                name: appName,
                                query: toolCall.args.query,
                            };
                            setOpenApps(prev => [...prev, newApp]);
                        }
                    }
                }
            }

            if (responseText) {
                const modelMessage: Message = { id: (Date.now() + 1).toString(), sender: 'model', text: responseText };
                setMessages(prev => [...prev, modelMessage]);
            }
        } catch (error) {
            console.error(error);
            const errorMessage: Message = { id: (Date.now() + 1).toString(), sender: 'model', text: 'Sorry, something went wrong.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseApp = (id: string) => {
        setOpenApps(apps => apps.filter(app => app.id !== id));
    };
    
    const renderApp = (appState: AppState) => {
        switch (appState.name) {
            case 'calculator':
                return <CalculatorApp key={appState.id} onClose={() => handleCloseApp(appState.id)} />;
            case 'notepad':
                return <NotepadApp key={appState.id} onClose={() => handleCloseApp(appState.id)} />;
            case 'browser':
                return <BrowserApp key={appState.id} initialQuery={appState.query || ''} onClose={() => handleCloseApp(appState.id)} />;
            default:
                return null;
        }
    };

    return (
        <main className="w-full h-screen bg-slate-900 text-white font-sans flex flex-col items-center justify-center p-4 lg:p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-slate-700/20 [mask-image:linear-gradient(to_bottom,white_5%,transparent_90%)]"></div>
            <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-indigo-900/50 rounded-full blur-3xl filter opacity-20 -translate-x-1/4 -translate-y-1/4"></div>
            <div className="absolute bottom-0 right-0 w-1/2 h-2/3 bg-cyan-900/50 rounded-full blur-3xl filter opacity-20 translate-x-1/4 translate-y-1/4"></div>

            <div className="z-10 w-full max-w-3xl h-full max-h-[90vh] md:max-h-[75vh] flex">
                 <ChatWindow messages={messages} onMessageSend={handleSendMessage} isLoading={isLoading} />
            </div>

            <div className="absolute inset-0 p-4 md:p-8 flex flex-col md:flex-row items-center justify-center gap-4 pointer-events-none">
                {openApps.map(app => renderApp(app))}
            </div>
        </main>
    );
};

export default App;