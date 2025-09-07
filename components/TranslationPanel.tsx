import React from 'react';
import { LoadingSpinner } from './icons';

interface TranslationPanelProps {
  title: string;
  value: string;
  isLoading: boolean;
  error: string | null;
  placeholder: string;
  isReadOnly?: boolean;
  children?: React.ReactNode;
  backgroundImageSrc?: string;
}

const TranslationPanel: React.FC<TranslationPanelProps> = ({
  title,
  value,
  isLoading,
  error,
  placeholder,
  isReadOnly = false,
  backgroundImageSrc,
  children,
}) => {
  return (
    <div className="bg-slate-800 rounded-lg p-4 flex flex-col h-full shadow-lg">
      <h2 className="text-xl font-bold mb-3 text-[#A4D836]">{title}</h2>
      <div className="relative flex-grow">
        {backgroundImageSrc && (
            <img 
                src={backgroundImageSrc}
                alt="Panel background schematic"
                className="absolute inset-0 w-full h-full object-contain object-center opacity-25 pointer-events-none"
            />
        )}
        <textarea
          value={value}
          readOnly={isReadOnly}
          placeholder={placeholder}
          className="w-full h-full p-4 bg-slate-900/70 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#A4D836]"
        />
        {isLoading && (
          <div className="absolute inset-0 bg-slate-800/70 flex flex-col justify-center items-center rounded-md">
            <LoadingSpinner />
            <p className="mt-4 text-lg">AI 翻譯中...</p>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 bg-red-900/80 flex justify-center items-center p-4 rounded-md">
            <p className="text-center text-red-200">{error}</p>
          </div>
        )}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
};

export default TranslationPanel;