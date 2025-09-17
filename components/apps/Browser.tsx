import React, { useState, useEffect } from 'react';
import { WindowFrame } from '../WindowFrame';
import { performSearch } from '../../services/geminiService';
import { LinkIcon, SendIcon } from '../icons';

interface BrowserAppProps {
  initialQuery: string;
  onClose: () => void;
}

export const BrowserApp: React.FC<BrowserAppProps> = ({ initialQuery, onClose }) => {
  const [query, setQuery] = useState(initialQuery);
  // FIX: The `title` property from search sources can be optional. The state type has been updated from `title: string` to `title?: string` to match the API response and fix the type error.
  const [searchResult, setSearchResult] = useState<{ summary: string; sources: {uri: string; title?: string}[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (currentQuery: string) => {
    if (!currentQuery.trim()) return;
    setIsLoading(true);
    setError(null);
    setSearchResult(null);
    try {
      const result = await performSearch(currentQuery);
      setSearchResult(result);
    } catch (e) {
      console.error("Search failed:", e);
      setError("Failed to fetch search results. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleSearch(query);
  }

  return (
    <WindowFrame title="Browser" onClose={onClose} className="md:max-w-xl">
        <div className="flex flex-col h-full md:h-[60vh]">
            <form onSubmit={handleSubmit} className="relative mb-4">
                <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the web..."
                className="w-full bg-slate-700 border border-slate-600 rounded-full py-2 pl-4 pr-12 text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 flex items-center justify-center"
                    >
                     {isLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <SendIcon className="w-4 h-4 text-white" />}
                </button>
            </form>

            <div className="flex-1 overflow-y-auto pr-2">
                {error && <p className="text-red-400">{error}</p>}
                {searchResult && (
                    <div>
                        <h3 className="text-lg font-bold text-cyan-400 mb-2">Search Summary</h3>
                        <p className="text-slate-300 whitespace-pre-wrap mb-6">{searchResult.summary}</p>
                        
                        <h4 className="text-md font-bold text-cyan-400 mb-3">Sources</h4>
                        <ul className="space-y-2">
                            {searchResult.sources.map((source, index) => (
                                <li key={index}>
                                    <a 
                                        href={source.uri} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-start gap-2 text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
                                    >
                                        <LinkIcon className="w-4 h-4 mt-1 flex-shrink-0" />
                                        <span>{source.title || source.uri}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    </WindowFrame>
  );
};