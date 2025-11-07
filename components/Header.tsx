
import React from 'react';

interface HeaderProps {
  onClearChat: () => void;
  isAdmin?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onClearChat, isAdmin }) => {
  return (
    <header className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center space-x-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8 text-cyan-400"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" opacity=".3" />
          <path d="M9.5 14.5l-1.5 1.5L6 14l3.5-3.5L12 13l-2.5 1.5zM14.5 9.5l1.5-1.5L18 10l-3.5 3.5L12 11l2.5-1.5z" />
        </svg>

        <h1 className="text-xl font-bold text-gray-100">LLM Trigraph Chatbot</h1>
        {isAdmin && (
            <span className="text-xs font-bold text-yellow-300 bg-yellow-800/50 px-2 py-1 rounded-md border border-yellow-700">
                Admin Mode
            </span>
        )}
      </div>
      <div className="flex items-center space-x-4">
        <div className="text-xs text-cyan-400 font-mono bg-cyan-900/50 px-2 py-1 rounded">
          gemini-flash-lite-latest
        </div>
        <button
          onClick={onClearChat}
          aria-label="Clear conversation"
          title="Clear conversation"
          className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd" d="M15.312 5.312a5.5 5.5 0 0 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777l.001-.001Zm-1.414 1.414a3.5 3.5 0 1 1-4.95-4.95 3.5 3.5 0 0 1 4.95 4.95ZM10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z" clipRule="evenodd" />
            <path d="M11.53 7.47a.75.75 0 0 0-1.06-1.06l-4 4a.75.75 0 1 0 1.06 1.06l4-4Z" />
            <path d="M8.47 7.47a.75.75 0 0 1 1.06-1.06l4 4a.75.75 0 1 1-1.06 1.06l-4-4Z" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
