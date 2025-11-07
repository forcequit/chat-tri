import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message } from './types';
import { streamChatResponse, DEFAULT_BASE_PROMPT, DEFAULT_TAG, DEFAULT_WEBHOOK_KEY, DEFAULT_RAPIDAPI_KEY } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import Header from './components/Header';
import Loader from './components/Loader';
import AdminPanel from './components/AdminPanel';
import ExamplePrompts from './components/ExamplePrompts';
import ContactModal from './components/ContactModal';

const SETTINGS_STORAGE_KEY = 'trigraphAdminSettings';

// A single, unified interface for all admin settings to ensure type safety and consistency.
export interface AdminSettings {
  systemPrompt: string;
  permanentData: string | null;
  rapidApiKey: string;
  webhookKey: string;
  tag: string;
}

// Default settings are now defined in a single constant object.
export const DEFAULT_SETTINGS: AdminSettings = {
  systemPrompt: DEFAULT_BASE_PROMPT,
  permanentData: null,
  rapidApiKey: DEFAULT_RAPIDAPI_KEY,
  webhookKey: DEFAULT_WEBHOOK_KEY,
  tag: DEFAULT_TAG,
};


const BotAvatar: React.FC = () => (
    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5 text-cyan-400"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" opacity=".3" />
          <path d="M9.5 14.5l-1.5 1.5L6 14l3.5-3.5L12 13l-2.5 1.5zM14.5 9.5l1.5-1.5L18 10l-3.5 3.5L12 11l2.5-1.5z" />
        </svg>
    </div>
);

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const savedMessages = localStorage.getItem('chatHistory');
      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);
        return Array.isArray(parsedMessages) ? parsedMessages : [];
      }
      return [];
    } catch (e) {
      console.error("Could not load messages from localStorage", e);
      return [];
    }
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [llmData, setLlmData] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(true);
  
  const [settings, setSettings] = useState<AdminSettings>(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        console.log('✅ Admin settings loaded from localStorage:', parsed);
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
      console.log('ℹ️ No admin settings found in localStorage. Using defaults.');
    } catch (e) {
      console.error("Could not load admin settings from localStorage", e);
    }
    return DEFAULT_SETTINGS;
  });

  const [isContactModalOpen, setIsContactModalOpen] = useState<boolean>(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const fetchLlmData = useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await fetch(`https://makeyourownrrows.com/llm-trigraph.txt?x=${Math.random()}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch LLM data: ${response.statusText}`);
      }
      const textData = await response.text();
      setLlmData(textData);
      if (messages.length === 0) {
        setMessages([
          {
            role: 'model',
            content: 'Welcome to Trigraph, how can we help?',
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred while fetching data.');
    } finally {
      setIsLoading(false);
    }
  }, [messages.length]);

  useEffect(() => {
    fetchLlmData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem('chatHistory', JSON.stringify(messages));
      } else {
        localStorage.removeItem('chatHistory');
      }
    } catch (e) {
      console.error("Could not save messages to localStorage", e);
    }
  }, [messages]);

  const handleSendMessage = async () => {
    const userInput = inputValue.trim();
    if (!userInput || isLoading || !llmData) return;

    setError(null);
    setIsLoading(true);
    setInputValue('');

    const userMessage: Message = { role: 'user', content: userInput };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    try {
      const stream = await streamChatResponse(
        updatedMessages,
        llmData,
        fileContent,
        settings.systemPrompt,
        settings.permanentData
      );

      let firstChunk = true;
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        if (!chunkText) {
            continue;
        }

        if (firstChunk) {
          firstChunk = false;
          setMessages(prev => [...prev, { role: 'model', content: chunkText }]);
        } else {
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage.role === 'model') {
              lastMessage.content += chunkText;
            }
            return newMessages;
          });
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      setMessages(prev => {
        return [...prev, { role: 'model', content: `Sorry, something went wrong: ${errorMessage}` }];
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleClearFile = useCallback(() => {
    setFileName(null);
    setFileContent(null);
  }, []);

  const handleClearChat = useCallback(() => {
    if (isLoading) return;
    setError(null);
    localStorage.removeItem('chatHistory');
    handleClearFile();
    setMessages([
      {
        role: 'model',
        content: 'Welcome to Trigraph, how can we help?',
      },
    ]);
  }, [isLoading, handleClearFile]);

  const handleFileLoad = (name: string, content: string) => {
    setFileName(name);
    setFileContent(content);
  };

  const handlePromptClick = (prompt: string) => {
    setInputValue(prompt);
  };
  
  const handleOpenContactModal = () => {
    setIsContactModalOpen(true);
  };

  const handleContactSubmit = async (formData: { name: string; company: string; email: string; phone: string; }) => {
    setIsContactModalOpen(false);

    if (!settings.rapidApiKey || !settings.webhookKey) {
        const errorMessage: Message = {
            role: 'model',
            content: "I'm sorry, the contact form is not configured correctly. The RapidAPI Key and Webhook Key must be set by an administrator in the Admin Panel.",
        };
        setMessages(prev => [...prev, errorMessage]);
        return;
    }

    const SENSORPRO_ENDPOINT = 'https://sensorpro.p.rapidapi.com/sendmail.php';
    const { name, email } = formData;

    const params = new URLSearchParams({
        key: settings.webhookKey,
        email: email,
        tag: settings.tag,
        id: crypto.randomUUID(),
    });
    
    const url = `${SENSORPRO_ENDPOINT}?${params.toString()}`;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': settings.rapidApiKey,
                'x-rapidapi-host': 'sensorpro.p.rapidapi.com'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API request failed with status ${response.status}: ${errorText}`);
        }

        const responseData = await response.text();
        console.log('RapidAPI Response:', responseData);

        const nameParts = name.trim().split(/\s+/);
        const firstname = nameParts[0] || '';
        
        const confirmationMessage: Message = {
            role: 'model',
            content: `Thank you, ${firstname}! Your details have been submitted successfully. We'll be in touch shortly.`,
        };
        setMessages(prev => [...prev, confirmationMessage]);

    } catch (err) {
        console.error("RapidAPI error (full trace):", err);
        const errorMessageContent = err instanceof Error ? err.message : 'An unexpected error occurred.';
        const userErrorMessage: Message = {
            role: 'model',
            content: `Sorry, there was a problem submitting your details: ${errorMessageContent}. Please try again later or contact us directly.`,
        };
        setMessages(prev => [...prev, userErrorMessage]);
    }
  };


  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <Header onClearChat={handleClearChat} isAdmin={isAdmin} />
      {isAdmin && (
        <AdminPanel
          settings={settings}
          onSave={(newSettings) => {
            return new Promise((resolve, reject) => {
              try {
                setSettings(newSettings);
                localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
                console.log('✅ Admin settings saved to localStorage:', newSettings);
                resolve();
              } catch (e) {
                console.error("Could not save admin settings to localStorage", e);
                reject(e);
              }
            });
          }}
        />
      )}
      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' && (
          <div className="flex items-start gap-3 justify-start">
             <BotAvatar />
            <div className="rounded-xl p-3 md:p-4 max-w-md md:max-w-2xl shadow-md bg-gray-800">
                <Loader/>
            </div>
          </div>
        )}
        {error && (
          <div className="flex justify-center">
            <div className="bg-red-500/20 text-red-300 border border-red-500 rounded-lg p-3 max-w-lg text-center">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          </div>
        )}
      </main>
      <footer className="p-4 md:p-6 border-t border-gray-700 bg-gray-900">
        {fileName && (
          <div className="px-3 pb-2 text-sm text-center">
            <div className="inline-flex items-center bg-gray-800 text-gray-300 rounded-full py-1 px-3">
              <span>
                Using file: <strong>{fileName}</strong>
              </span>
              <button
                onClick={handleClearFile}
                className="ml-2 text-red-400 hover:text-red-300 font-bold text-lg leading-none"
                aria-label="Remove file"
                title="Remove file"
              >
                &times;
              </button>
            </div>
          </div>
        )}
        <ChatInput 
            value={inputValue}
            onValueChange={setInputValue}
            onSendMessage={handleSendMessage} 
            onFileLoad={handleFileLoad} 
            disabled={isLoading || !llmData} 
        />
        <ExamplePrompts 
          onPromptClick={handlePromptClick} 
          onOpenContactModal={handleOpenContactModal}
          disabled={isLoading || !llmData} 
        />
        {!llmData && isLoading && (
            <p className="text-center text-sm text-gray-400 mt-2">Loading trigraph data...</p>
        )}
      </footer>
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onSubmit={handleContactSubmit}
      />
    </div>
  );
};

export default App;