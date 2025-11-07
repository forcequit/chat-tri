import React from 'react';
import { Message } from '../types';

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

const UserAvatar: React.FC = () => (
    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5 text-gray-400"
        >
          <path
            fillRule="evenodd"
            d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z"
            clipRule="evenodd"
          />
        </svg>
    </div>
);

const renderWithLinks = (text: string): (string | React.ReactElement)[] => {
    // This regex is intentionally greedy to capture potential URLs.
    // It finds markdown links and raw URLs (starting with http or www).
    // We handle trailing punctuation in the logic below, which is more robust
    // than trying to create a perfect, complex regex.
    const linkRegex = /(\[([^\]]+)\]\((https?:\/\/[^)]+)\))|((?:https?:\/\/|www\.)[^\s]+)/gi;

    const elements: (string | React.ReactElement)[] = [];
    let lastIndex = 0;
    let match;

    while ((match = linkRegex.exec(text)) !== null) {
        // Add text before the link
        if (match.index > lastIndex) {
            elements.push(text.substring(lastIndex, match.index));
        }

        const [fullMatch, mdBlock, mdText, mdUrl, rawUrl] = match;

        if (mdBlock) {
            // This is a Markdown-style link: [text](url)
            elements.push(
                <a
                    key={match.index}
                    href={mdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline"
                >
                    {mdText}
                </a>
            );
        } else if (rawUrl) {
            // This is a raw URL. We need to be careful about trailing punctuation.
            let url = rawUrl;
            let trailingChars = '';

            // Step 1: Trim common trailing punctuation.
            const commonPunctuation = '.,!?;:';
            let lastChar = url.slice(-1);
            while (commonPunctuation.includes(lastChar)) {
                url = url.slice(0, -1);
                trailingChars = lastChar + trailingChars;
                lastChar = url.slice(-1);
            }

            // Step 2: Handle the special case of parentheses. A closing paren
            // is only considered trailing punctuation if it's unbalanced.
            // This preserves URLs like: https://en.wikipedia.org/wiki/Text_(literary_theory)
            if (url.endsWith(')')) {
                const openParens = (url.match(/\(/g) || []).length;
                const closeParens = (url.match(/\)/g) || []).length;
                if (closeParens > openParens) {
                    url = url.slice(0, -1);
                    trailingChars = ')' + trailingChars;
                }
            }
            
            const href = url.startsWith('www.') ? `//${url}` : url;

            elements.push(
                <a
                    key={match.index}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline"
                >
                    {url}
                </a>
            );

            // Add the trimmed punctuation back as plain text
            if (trailingChars) {
                elements.push(trailingChars);
            }
        }
        
        lastIndex = linkRegex.lastIndex;
    }

    // Add any remaining text after the last link
    if (lastIndex < text.length) {
        elements.push(text.substring(lastIndex));
    }
    
    // If no links were found, return the original text
    if (elements.length === 0) {
        return [text];
    }

    return elements;
};


interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === 'model';

  const containerClasses = isModel ? 'justify-start' : 'justify-end';
  const bubbleClasses = isModel
    ? 'bg-gray-800 text-gray-200'
    : 'bg-cyan-600 text-white';

  return (
    <div className={`flex items-start gap-3 ${containerClasses}`}>
      {isModel && <BotAvatar />}
      <div
        className={`rounded-xl p-3 md:p-4 max-w-md md:max-w-2xl shadow-md ${bubbleClasses}`}
      >
        <div className="whitespace-pre-wrap font-sans text-sm md:text-base break-words">
          {renderWithLinks(message.content)}
        </div>
      </div>
      {!isModel && <UserAvatar />}
    </div>
  );
};

export default ChatMessage;