import React, { useState } from 'react';
import { Upload, Loader2, Plus, CheckCircle, AlertCircle } from 'lucide-react';
import { QuoteRecord } from '../types';
import { analyzeQuoteImage, fileToGenerativePart } from '../services/geminiService';

interface AnalyzerProps {
  onDataAdded: (records: QuoteRecord[]) => void;
}

const Analyzer: React.FC<AnalyzerProps> = ({ onDataAdded }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!process.env.API_KEY) {
        setError("API Key bulunamadı. Lütfen .env dosyasını kontrol edin.");
        return;
    }

    setIsAnalyzing(true);
    setError(null);
    setSuccess(null);

    try {
      const base64Data = await fileToGenerativePart(file);
      const newRecords = await analyzeQuoteImage(base64Data, process.env.API_KEY);
      
      onDataAdded(newRecords);
      setSuccess(`${newRecords.length} adet yeni kayıt başarıyla eklendi!`);
    } catch (err) {
      setError("Analiz başarısız oldu. Lütfen görseli kontrol edin veya daha net bir fotoğraf deneyin.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Upload className="w-5 h-5 text-indigo-600" />
            Yeni Teklif Analizi
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Yeni bir PDF veya görsel yükleyin, Gemini AI verileri otomatik çıkarsın.
          </p>
        </div>
      </div>

      <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:bg-slate-50 transition-colors relative">
        <input 
            type="file" 
            accept="image/*,.pdf" // Note: PDF handling purely via image capture in this demo context
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileUpload}
            disabled={isAnalyzing}
        />
        
        {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
                <p className="text-indigo-600 font-medium">Yapay zeka dökümanı inceliyor...</p>
                <p className="text-xs text-slate-400 mt-2">Bu işlem birkaç saniye sürebilir.</p>
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center pointer-events-none">
                <div className="bg-indigo-50 p-3 rounded-full mb-3">
                    <Plus className="w-6 h-6 text-indigo-600" />
                </div>
                <p className="text-slate-700 font-medium">Dosya Seç veya Sürükle</p>
                <p className="text-xs text-slate-400 mt-2">JPG, PNG formatları desteklenir</p>
            </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3 text-sm text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="mt-4 p-3 bg-green-50 border border-green-100 rounded-lg flex items-start gap-3 text-sm text-green-700">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <p>{success}</p>
        </div>
      )}
    </div>
  );
};

export default Analyzer;