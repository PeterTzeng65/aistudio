import React, { useState, useEffect, useCallback } from 'react';
import { translateText } from './services/geminiService';
import FileDropzone from './components/FileDropzone';
import TranslationPanel from './components/TranslationPanel';
import { downloadAsHTML, downloadAsPDF } from './utils/downloadUtils';
import { type TranslationRecord } from './types';
import { SaveIcon, ClipboardIcon, TrashIcon, FileCodeIcon, FilePdfIcon } from './components/icons';

// EVA Unit-02 head SVG, moved from TranslationPanel to be passed as a prop.
const evaUnit02HeadSvgSrc = "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTAwIDEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik01MCwwIEw1NSwxNSBMNzAsMzAgTDkwLDQwIEw4MCwxMTAgTDIwLDExMCBMMTAsNDAgTDMwLDMwIEw0NSwxNSBaIiBmaWxsPSIjRDkyRTI2Ii8+PHBhdGggZD0iTTUwLDQgTDUyLDIwIEw2MCwzNSBMNDAsMzUgTDQ4LDIwIFoiIGZpbGw9IiNGMDhDMjYiLz48cGF0aCBkPSJNMzUsODAgTDY1LDgwIEw3MCw5NSBMNTAsMTE1IEwzMCw5NSBaIiBmaWxsPSIjNEE0QTRBIi8+PHJlY3QgeD0iMzUiIHk9IjUwIiB3aWR0aD0iNSIgaGVpZ2h0PSI1IiByeD0iMiIgZmlsbD0iI0E0RDMzNiIvPjxyZWN0IHg9IjQ0IiB5PSI1MCIgd2lkdGg9IjUiIGhlaWdodD0iNSIgcng9IjIiIGZpbGw9IiNBN0QzMzYiLz48cmVjdCB4PSI1MyIgeT0iNTAiIHdpZHRoPSI1IiBoZWlnaHQ9IjUiIHJ4PSIyIiBmaWxsPSIjQTREMzM2Ii8+PHJlY3QgeD0iNjIiIHk9IjUwIiB3aWR0aD0iNSIgaGVpZ2h0PSI1IiByeD0iMiIgZmlsbD0iI0E0RDMzNiIvPjxwYXRoIGQ9Ik01MCwxMTUgTDUwLDEwMCIgc3Ryb2tlPSIjQ0NDQ0NDIiBzdHJva2Utd2lkdGg9IjMiIGZpbGw9Im5vbmUiLz48L2c+PC9zdmc+";

const App: React.FC = () => {
  const [sourceText, setSourceText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'text'>('upload');

  const handleTranslate = useCallback(async (text: string) => {
    if (!text.trim()) {
      setTranslatedText('');
      return;
    }
    setIsLoading(true);
    setError(null);
    setTranslatedText('');
    try {
      const result = await translateText(text);
      setTranslatedText(result);
    } catch (err) {
      setError('翻譯失敗，請檢查您的網路連線或 API 金鑰。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sourceText) {
      handleTranslate(sourceText);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceText]);

  const handleFileProcessed = (text: string) => {
    setSourceText(text);
    navigator.clipboard.writeText(text);
    // You can add a toast notification here to inform the user
    console.log("來源文字已複製到剪貼簿。");
  };
  
  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Due to browser CORS policy, fetching content from a URL directly
    // from the client-side is not feasible without a proxy server.
    // This is a placeholder for the UI.
    console.log("URL aunto-translation is not implemented due to CORS restrictions.");
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSourceText(e.target.value);
  }

  const handleClear = () => {
    setSourceText('');
    setTranslatedText('');
    setError(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(translatedText);
    // You can add a toast notification here
  };

  const handleSave = () => {
    const newRecord: TranslationRecord = {
      id: Date.now(),
      source: sourceText,
      translation: translatedText,
      timestamp: new Date().toISOString(),
    };
    const history: TranslationRecord[] = JSON.parse(localStorage.getItem('translationHistory') || '[]');
    history.unshift(newRecord);
    localStorage.setItem('translationHistory', JSON.stringify(history.slice(0, 50))); // Limit history size
    // You can add a toast notification here
  };
  
  const renderInputPanel = () => {
    switch(activeTab) {
      case 'upload':
        return <FileDropzone onFileProcessed={handleFileProcessed} setIsLoading={setIsLoading} setError={setError} />;
      case 'url':
        return (
          <div className="p-4 bg-slate-800 rounded-lg h-full flex flex-col">
            <input
              type="url"
              placeholder="輸入網址..."
              className="w-full p-3 bg-slate-700 rounded-md border border-slate-600 focus:ring-2 focus:ring-[#A4D836] focus:outline-none"
              onChange={handleUrlChange}
            />
            <p className="mt-4 text-sm text-gray-400">
              注意：由於瀏覽器安全限制 (CORS)，無法直接從網址抓取內容。此功能需要後端代理伺服器支援。您可以手動複製網頁內容並貼到「貼上文字」分頁進行翻譯。
            </p>
          </div>
        );
      case 'text':
        return <textarea
            className="w-full h-full p-4 bg-slate-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#A4D836]"
            placeholder="在此貼上文字..."
            value={sourceText}
            onChange={handleTextChange}
        />
    }
  }

  return (
    <div className="min-h-screen bg-[#222038] text-gray-300 flex flex-col p-4 sm:p-6 lg:p-8 font-sans">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#7B4397] to-[#A4D836]">
          Gemini AI 翻譯程式
        </h1>
        <p className="text-gray-400 mt-2">您的智慧翻譯助理，支援文件與文字</p>
      </header>

      <main className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel */}
        <div className="grid grid-rows-2 gap-6">
            {/* Top-Left: Input section */}
            <div className="flex flex-col gap-4">
              <div className="flex bg-slate-800 rounded-lg p-1">
                  <button onClick={() => setActiveTab('upload')} className={`w-full py-2 rounded-md transition-colors ${activeTab === 'upload' ? 'bg-[#7B4397]' : 'hover:bg-slate-700'}`}>上傳檔案</button>
                  <button onClick={() => setActiveTab('url')} className={`w-full py-2 rounded-md transition-colors ${activeTab === 'url' ? 'bg-[#7B4397]' : 'hover:bg-slate-700'}`}>輸入網址</button>
                  <button onClick={() => setActiveTab('text')} className={`w-full py-2 rounded-md transition-colors ${activeTab === 'text' ? 'bg-[#7B4397]' : 'hover:bg-slate-700'}`}>貼上文字</button>
              </div>
               <div className="flex-grow">
                  {renderInputPanel()}
              </div>
            </div>

            {/* Bottom-Left: Source Text Preview */}
            <TranslationPanel
              title="來源文字預覽"
              value={sourceText}
              isLoading={false}
              error={null}
              placeholder="上傳或貼上文字後，此處將顯示預覽..."
              isReadOnly={true}
            />
        </div>

        {/* Right Panel */}
        <TranslationPanel
          title="翻譯結果"
          value={translatedText}
          isLoading={isLoading}
          error={error}
          placeholder="翻譯結果將顯示於此..."
          isReadOnly={true}
          backgroundImageSrc={evaUnit02HeadSvgSrc}
        >
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleClear}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              disabled={!sourceText && !translatedText}
            >
              <TrashIcon />
              清除翻譯
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              disabled={!translatedText}
            >
              <ClipboardIcon />
              複製結果
            </button>
            <button
              onClick={() => downloadAsHTML(translatedText)}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              disabled={!translatedText}
            >
              <FileCodeIcon />
              下載 HTML
            </button>
            <button
              onClick={() => downloadAsPDF(translatedText)}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              disabled={!translatedText}
            >
              <FilePdfIcon />
              下載 PDF
            </button>
             <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-[#7B4397] hover:bg-[#6A3987] disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              disabled={!translatedText}
            >
              <SaveIcon />
              儲存紀錄
            </button>
          </div>
        </TranslationPanel>
      </main>
    </div>
  );
};

export default App;