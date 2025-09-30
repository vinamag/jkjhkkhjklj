import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Instructions } from './components/Instructions';
import { FileList } from './components/FileList';
import { LoadingSpinner } from './components/LoadingSpinner';
import type { TelegramFile } from './types';

const App: React.FC = () => {
  const [files, setFiles] = useState<TelegramFile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        // This endpoint will be served by our Cloudflare Function at /api/files
        const response = await fetch('/api/files');
        if (!response.ok) {
          throw new Error(`خطا در دریافت اطلاعات: ${response.statusText || 'File not found'}`);
        }
        const data: { files: TelegramFile[] } = await response.json();
        setFiles(data.files || []);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('یک خطای ناشناخته رخ داد.');
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
    
    // Poll for new files every 15 seconds
    const intervalId = setInterval(fetchFiles, 15000);

    return () => clearInterval(intervalId);
  }, []);

  const renderContent = () => {
    if (loading) {
      return <div className="flex justify-center items-center p-16"><LoadingSpinner /></div>;
    }
    if (error) {
      return <div className="text-center text-red-400 bg-red-900/20 p-4 rounded-lg">
          <p>متاسفانه مشکلی پیش آمده است.</p>
          <p className="text-sm text-red-500 mt-2">{error}</p>
          <p className="text-xs text-gray-400 mt-2">ممکن است برنامه به درستی تنظیم نشده باشد. لطفاً فایل README.md را برای راهنمایی بررسی کنید.</p>
        </div>;
    }
    return <FileList files={files} />;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <Header />
        <main className="mt-8">
          <Instructions />
          <div className="mt-10">
            <h2 className="text-2xl font-bold text-cyan-400 mb-4 pb-2 border-b-2 border-gray-700">فایل‌های شما</h2>
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;