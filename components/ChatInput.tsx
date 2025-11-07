
import React, { useEffect, useRef, useState } from 'react';

// FIX: Add type definitions for the Web Speech API to resolve TypeScript errors.
// These APIs are not part of the standard TypeScript library.
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: () => void;
  onend: () => void;
  onerror: (event: any) => void;
  onresult: (event: any) => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

interface ChatInputProps {
  value: string;
  onValueChange: (value: string) => void;
  onSendMessage: () => void;
  onFileLoad: (fileName: string, content: string) => void;
  disabled: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ value, onValueChange, onSendMessage, onFileLoad, disabled }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      console.warn('Speech Recognition not available in this browser.');
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0])
        .map((result) => result.transcript)
        .join('');
      onValueChange(transcript);
    };

    recognitionRef.current = recognition;

    return () => {
      recognitionRef.current?.stop();
    };
  }, [onValueChange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isListening) {
      recognitionRef.current?.stop();
    }
    if (value.trim() && !disabled) {
      onSendMessage();
    }
  };

  const handleMicClick = () => {
    if (disabled || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      onValueChange('');
      recognitionRef.current.start();
    }
  };
  
  const handleFileClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          onFileLoad(file.name, content);
        };
        reader.readAsText(file);
      } else {
        alert('Please upload a .txt file.');
      }
    }
    // Reset the input value to allow re-uploading the same file
    event.target.value = '';
  };

  const isApiAvailable = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <form onSubmit={handleSubmit} className="flex items-center space-x-3">
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            accept=".txt"
            className="hidden"
        />
        <button
            type="button"
            onClick={handleFileClick}
            disabled={disabled}
            title="Load a text file"
            aria-label="Load a text file"
            className="p-3 rounded-lg transition-colors duration-200 bg-gray-700 text-gray-300 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
        >
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path fillRule="evenodd" d="M18.97 3.659a2.25 2.25 0 0 0-3.182 0l-10.94 10.94a2.25 2.25 0 1 0 3.182 3.182L18.97 6.841a.75.75 0 0 1 1.06-1.06l-1.53-1.531a.75.75 0 0 0-1.061-1.06l1.53 1.531a2.25 2.25 0 0 0 0-3.182Z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M8.636 18.97a2.25 2.25 0 0 0 3.182 0l8.25-8.25a.75.75 0 0 0-1.06-1.06l-1.53 1.531a.75.75 0 0 1-1.061-1.06l1.53-1.531a2.25 2.25 0 0 0-3.182-3.182l-8.25 8.25a3.75 3.75 0 1 0 5.303 5.303L18.97 9.53a.75.75 0 1 0-1.06-1.06l-5.304 5.303a2.25 2.25 0 0 1-3.182-3.182l8.25-8.25a.75.75 0 0 0-1.06-1.06l-8.25 8.25a3.75 3.75 0 0 0 0 5.304Z" clipRule="evenodd" />
            </svg>
        </button>
      <input
        type="text"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={
            disabled ? "Waiting for response..." 
            : isListening ? "Listening..." 
            : "Ask a question about the data..."
        }
        disabled={disabled}
        className="flex-1 bg-gray-800 border border-gray-600 rounded-lg py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200"
      />
      <div className="flex items-center space-x-2">
        {isApiAvailable && (
             <button
                type="button"
                onClick={handleMicClick}
                disabled={disabled}
                title={isListening ? "Stop listening" : "Start listening"}
                aria-label={isListening ? "Stop listening" : "Start listening"}
                className={`p-3 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed ${
                    isListening
                    ? 'bg-red-600 text-white hover:bg-red-500'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                    <path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" />
                    <path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.75 6.75 0 1 1-13.5 0v-1.5a.75.75 0 0 1 .75-.75Z" />
                </svg>
            </button>
        )}
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="bg-cyan-600 text-white rounded-lg p-3 hover:bg-cyan-500 disabled:bg-gray-700 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-6 h-6"
          >
            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
          </svg>
        </button>
      </div>
    </form>
  );
};

export default ChatInput;
