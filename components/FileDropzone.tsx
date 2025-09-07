import React, { useState, useCallback } from 'react';
import { extractTextFromFile } from '../utils/fileUtils';
import { UploadIcon } from './icons';

interface FileDropzoneProps {
  onFileProcessed: (text: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

// Stylized SVG of EVA Unit-01's head, base64 encoded to be used in an img src.
const evaHeadSvgSrc = "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTAwIDEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik01MCwwIEw1MiwxNSBMNjAsMzAgTDg1LDQ1IEw3NSwxMTAgTDI1LDExMCBMMTUsNDUgTDQwLDMwIEw0OCwxNSBMNTAsMCBaIiBmaWxsPSIjN0I0Mzk3Ii8+PHBhdGggZD0iTTUwLDAgTDUxLCAtNSBMNTUsIDEyIEw1MCwxNSBaIiBmaWxsPSIjQTRENTM2Ii8+PHBhdGggZD0iTTM1LDgwIEw2NSw4MCBMNzAsOTUgTDUwLDExNSBMMzAsOTUgWiIgZmlsbD0iIzRBNEE0QSIvPjxwYXRoIGQ9Ik0zNSw4MiBMMzAsOTUiIHN0cm9rZT0iI0E0RDMzNiIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTY1LDgyIEw3MCw5NSIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+PHBvbHlnb24gcG9pbnRzPSI2MCw1MCw3NSw1NSw3MCw2NSw2Miw2MCIgZmlsbD0iI0ZGNDUwMCIgLz48cGF0aCBkPSJNNTAsMTE1IEw1MCwxMDAiIHN0cm9rZT0iI0E0RDMzNiIgc3Ryb2tlLXdpZHRoPSIzIiBmaWxsPSJub25lIi8+PC9nPjwvc3ZnPg==";


const FileDropzone: React.FC<FileDropzoneProps> = ({ onFileProcessed, setIsLoading, setError }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFile = useCallback(async (file: File | null) => {
    if (!file) return;

    if (!['application/pdf', 'text/plain'].includes(file.type)) {
      setError('檔案格式不支援。請上傳 PDF 或 TXT 檔。');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const text = await extractTextFromFile(file);
      onFileProcessed(text);
    } catch (err) {
      setError('讀取檔案失敗。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [onFileProcessed, setIsLoading, setError]);

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFile(file || null);
    e.target.value = ''; // Reset input to allow re-uploading the same file
  };

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`relative w-full h-full flex flex-col justify-center items-center p-6 border-2 border-dashed rounded-lg transition-colors overflow-hidden ${
        isDragOver ? 'border-[#A4D836] bg-slate-900/80' : 'border-slate-600 bg-slate-800/50'
      }`}
    >
        <img 
            src={evaHeadSvgSrc}
            alt="EVA Unit-01 Head schematic"
            className="absolute inset-0 w-full h-full object-contain object-center opacity-25 pointer-events-none"
        />
        <div className="relative z-10 flex flex-col items-center text-center">
            <input
                type="file"
                id="file-upload"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={onFileChange}
                accept=".pdf,.txt"
            />
            <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer p-8">
                <UploadIcon />
                <p className="mt-2 text-lg font-semibold">拖放檔案到此處，或點擊上傳</p>
                <p className="text-sm text-gray-400">支援 PDF、TXT</p>
            </label>
        </div>
    </div>
  );
};

export default FileDropzone;