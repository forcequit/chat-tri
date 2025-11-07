import React, { useState, useRef, useEffect } from 'react';
import { AdminSettings, DEFAULT_SETTINGS } from '../App';

interface AdminPanelProps {
  settings: AdminSettings;
  onSave: (newSettings: AdminSettings) => Promise<void>;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ settings, onSave }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [feedback, setFeedback] = useState<{type: 'success' | 'error', message: string} | null>(null);
    const [localSettings, setLocalSettings] = useState<AdminSettings>(settings);

    const knowledgeFileInputRef = useRef<HTMLInputElement>(null);
    const importFileInputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    const showFeedback = (message: string, type: 'success' | 'error' = 'success') => {
        setFeedback({ message, type });
        setTimeout(() => setFeedback(null), 3000);
    };

    const handleChange = (key: keyof AdminSettings, value: string | null) => {
        setLocalSettings(prev => ({...prev, [key]: value as any}));
    };
    
    const handleSave = async () => {
        try {
          await onSave(localSettings);
          showFeedback('Settings saved successfully!');
        } catch (error) {
          showFeedback('Failed to save settings.', 'error');
        }
    };

    const handleKnowledgeFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
          if (file.type === 'text/plain') {
            const reader = new FileReader();
            reader.onload = (e) => {
              try {
                const content = e.target?.result as string;
                const newData = localSettings.permanentData ? `${localSettings.permanentData}\n\n${content}` : content;
                handleChange('permanentData', newData);
                showFeedback(`File "${file.name}" content added. Click 'Save Settings' to apply.`);
              } catch(err) {
                console.error('Failed to append file data:', err);
                showFeedback('Failed to append file data.', 'error');
              }
            };
            reader.readAsText(file);
          } else {
            showFeedback('Please upload a .txt file.', 'error');
          }
        }
        event.target.value = '';
    };
    
    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const content = e.target?.result as string;
                    const imported = JSON.parse(content);
                    const newSettings = { ...localSettings, ...imported };
                    setLocalSettings(newSettings);
                    await onSave(newSettings);
                    showFeedback('Settings imported and saved successfully!');
                    setIsOpen(true);
                } catch (err) {
                    showFeedback('Failed to parse admin.txt or save settings. Ensure it is valid JSON.', 'error');
                }
            };
            reader.readAsText(file);
        }
        event.target.value = '';
    };

    const handleExport = () => {
        try {
            const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'admin.txt';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showFeedback('Last saved settings exported to admin.txt');
        } catch(e) {
            console.error('Failed to export settings', e);
            showFeedback('Could not export settings.', 'error');
        }
    };


    const handleReset = async () => {
        if (window.confirm('Are you sure you want to reset all settings to their defaults? Your changes will be lost unless saved.')) {
            setLocalSettings(DEFAULT_SETTINGS);
            try {
                await onSave(DEFAULT_SETTINGS);
                showFeedback('Settings have been reset to default and saved.');
            } catch (error) {
                showFeedback('Failed to save reset settings.', 'error');
            }
        }
    };

    return (
        <div className="bg-gray-800 border-b border-gray-700 text-sm">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-2 text-left font-bold text-gray-300 hover:bg-gray-700 flex justify-between items-center"
            >
                <span>Admin Control Panel</span>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                >
                    <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 M5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                </svg>
            </button>
            {isOpen && (
                <div className="p-4 space-y-4">
                    <div className="flex items-center space-x-2">
                        <input 
                            type="file" 
                            ref={importFileInputRef} 
                            onChange={handleImport}
                            accept=".txt,application/json"
                            className="hidden"
                        />
                        <button
                           onClick={() => importFileInputRef.current?.click()}
                           className="bg-cyan-600 text-white rounded-md px-3 py-2 text-sm font-semibold hover:bg-cyan-500 transition-colors"
                        >
                            Import & Save
                        </button>
                         <button
                           onClick={handleExport}
                           className="bg-gray-700 text-white rounded-md px-3 py-2 text-sm font-semibold hover:bg-gray-600 transition-colors"
                        >
                            Export Settings
                        </button>
                         <p className="text-xs text-gray-400">
                            Use Import/Export to back up and restore settings.
                        </p>
                    </div>
                    
                    <div className="border-t border-gray-700 my-4"></div>
                    <div className="space-y-4">
                        <p className="font-semibold text-gray-300">RapidAPI Contact Form Integration</p>
                         <div>
                            <label htmlFor="webhook-key" className="block text-gray-400 mb-1">
                               Webhook Key (param: key)
                            </label>
                            <input
                                id="webhook-key"
                                type="password"
                                value={localSettings.webhookKey}
                                onChange={(e) => handleChange('webhookKey', e.target.value)}
                                placeholder="Enter your Sensorpro Webhook Key"
                                className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200 font-mono text-xs"
                            />
                        </div>
                        <div>
                            <label htmlFor="rapidapi-key" className="block text-gray-400 mb-1">
                               RapidAPI Key (header: x-rapidapi-key)
                            </label>
                            <input
                                id="rapidapi-key"
                                type="password"
                                value={localSettings.rapidApiKey}
                                onChange={(e) => handleChange('rapidApiKey', e.target.value)}
                                placeholder="Enter your RapidAPI Key"
                                className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200 font-mono text-xs"
                            />
                        </div>
                         <div>
                            <label htmlFor="tag" className="block text-gray-400 mb-1">
                               Tag (param: tag)
                            </label>
                            <input
                                id="tag"
                                type="text"
                                value={localSettings.tag}
                                onChange={(e) => handleChange('tag', e.target.value)}
                                placeholder="e.g., AppName"
                                className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200 font-mono text-xs"
                            />
                        </div>
                    </div>

                     <div className="border-t border-gray-700 my-4"></div>

                    <div>
                        <label htmlFor="system-prompt" className="block font-semibold mb-1 text-gray-300">
                            Modify AI System Prompt
                        </label>
                        <textarea
                            id="system-prompt"
                            value={localSettings.systemPrompt}
                            onChange={(e) => handleChange('systemPrompt', e.target.value)}
                            rows={4}
                            className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200 font-mono text-xs"
                        />
                    </div>

                    <div className="border-t border-gray-700 my-4"></div>

                    <div>
                        <label className="block font-semibold mb-1 text-gray-300">
                            Add to Session Knowledge
                        </label>
                         <input 
                            type="file" 
                            ref={knowledgeFileInputRef} 
                            onChange={handleKnowledgeFileChange}
                            accept=".txt"
                            className="hidden"
                        />
                        <button
                             onClick={() => knowledgeFileInputRef.current?.click()}
                             className="bg-gray-700 text-white rounded-md px-3 py-2 text-sm font-semibold hover:bg-gray-600 transition-colors"
                        >
                            Upload .txt File
                        </button>
                        <p className="text-xs text-gray-400 mt-1">
                            Appends file content to the AI's knowledge. Click "Save Settings" to apply.
                        </p>
                    </div>

                    <div className="border-t border-gray-700 my-4"></div>
                    
                    <div className="flex items-center justify-between bg-gray-900 p-3 rounded-md">
                        <div className="space-x-2">
                             <button
                               onClick={handleSave}
                               className="bg-green-600 text-white rounded-md px-4 py-2 text-sm font-bold hover:bg-green-500 transition-colors"
                            >
                                Save Settings
                            </button>
                            <button
                               onClick={handleReset}
                               className="bg-red-800 text-white rounded-md px-3 py-2 text-sm font-semibold hover:bg-red-700 transition-colors"
                            >
                                Reset to Defaults
                            </button>
                        </div>
                        {feedback && (
                            <div className={`text-xs p-2 rounded-md ${feedback.type === 'success' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                {feedback.message}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPanel;