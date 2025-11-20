import React, { useCallback, useState } from 'react';
import { UploadCloud, File, X, Image as ImageIcon } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  isLoading: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, selectedFile, onClear, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (validTypes.includes(file.type)) {
      onFileSelect(file);
    } else {
      alert("Please upload a PDF, JPG, or PNG file.");
    }
  };

  if (selectedFile) {
    const isImage = selectedFile.type.startsWith('image/');
    
    return (
      <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4 overflow-hidden">
          <div className={`p-3 rounded-xl shrink-0 ${isImage ? 'bg-indigo-100 text-indigo-600' : 'bg-red-100 text-red-600'}`}>
            {isImage ? <ImageIcon size={24} /> : <File size={24} />}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-800 truncate">{selectedFile.name}</p>
            <p className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        </div>
        {!isLoading && (
          <button 
            onClick={onClear}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer group ${
        isDragging 
          ? 'border-primary bg-primary/5' 
          : 'border-slate-300 hover:border-primary/50 hover:bg-slate-50'
      }`}
    >
      <input
        type="file"
        accept=".pdf, .jpg, .jpeg, .png, .webp"
        onChange={handleFileInput}
        className="hidden"
        id="file-upload"
      />
      <label htmlFor="file-upload" className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
        <div className={`p-4 rounded-full mb-4 transition-transform group-hover:scale-110 ${isDragging ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'}`}>
          <UploadCloud size={32} />
        </div>
        <p className="text-slate-700 font-medium text-lg">Click to upload or drag & drop</p>
        <p className="text-slate-400 text-sm mt-1">Supports PDF, JPG, PNG (Max 20MB)</p>
        <p className="text-xs text-slate-300 mt-2">Advanced OCR enabled for scanned docs</p>
      </label>
    </div>
  );
};

export default FileUploader;