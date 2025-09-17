// FIX: Define types for the application state, chat messages, and API responses.
export interface Message {
  id: string;
  sender: 'user' | 'model';
  text: string;
  attachment?: FileAttachment;
  imageUrl?: string;
}

export interface FileAttachment {
    base64: string;
    mimeType: string;
    name: string;
}

export interface SearchSource {
  uri: string;
  title?: string;
}

export interface SearchResult {
  summary: string;
  sources: SearchSource[];
}

export interface ToolCall {
  id: string;
  name: string;
  args: { [key: string]: any };
}

export type AppName = 'calculator' | 'notepad' | 'browser' | 'image_generator';

export interface AppState {
    id: string;
    name: AppName;
    query?: string;
}