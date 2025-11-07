
import React from 'react';

interface ExamplePromptsProps {
  onPromptClick: (prompt: string) => void;
  onOpenContactModal: () => void;
  disabled: boolean;
}

const prompts = [
  'Show upcoming courses',
  'What IT courses are available?',
  'What leadership development options do you offer?',
  'Do you provide certifications or accreditation for your courses?',
  'Are the courses delivered online, in-person, or both?',
  'Show upcoming webinar',
  'Contact Me',
];

const ExamplePrompts: React.FC<ExamplePromptsProps> = ({ onPromptClick, onOpenContactModal, disabled }) => {
  return (
    <div className="pt-4 text-center">
      <p className="text-xs text-gray-500 mb-3">Try an example:</p>
      <div className="flex flex-wrap justify-center gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => {
              if (prompt === 'Contact Me') {
                onOpenContactModal();
              } else {
                onPromptClick(prompt);
              }
            }}
            disabled={disabled}
            className="px-3 py-1.5 bg-gray-800 text-gray-300 text-sm rounded-full hover:bg-gray-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ExamplePrompts;
