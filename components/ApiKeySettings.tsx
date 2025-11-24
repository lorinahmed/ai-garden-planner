'use client';

import { useState, useEffect } from 'react';

interface ApiKeySettingsProps {
  onApiKeySet: (apiKey: string) => void;
}

export default function ApiKeySettings({ onApiKeySet }: ApiKeySettingsProps) {
  const [apiKey, setApiKey] = useState('');
  const [isStored, setIsStored] = useState(false);
  const [showInput, setShowInput] = useState(false);

  useEffect(() => {
    // Check if API key is stored in localStorage
    const storedKey = localStorage.getItem('openai_api_key');
    if (storedKey) {
      setApiKey(storedKey);
      setIsStored(true);
      onApiKeySet(storedKey);
    }
  }, [onApiKeySet]);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('openai_api_key', apiKey.trim());
      setIsStored(true);
      setShowInput(false);
      onApiKeySet(apiKey.trim());
    }
  };

  const handleClear = () => {
    localStorage.removeItem('openai_api_key');
    setApiKey('');
    setIsStored(false);
    setShowInput(true);
  };

  return (
    <div className="flex items-center gap-2">
      {!isStored || showInput ? (
        <>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter OpenAI API key"
            className="px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            style={{ width: '250px' }}
          />
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Save
          </button>
          {isStored && (
            <button
              onClick={() => setShowInput(false)}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Cancel
            </button>
          )}
        </>
      ) : (
        <>
          <span className="text-green-400 text-sm">✓ API Key Set</span>
          <button
            onClick={() => setShowInput(true)}
            className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
          >
            Change
          </button>
          <button
            onClick={handleClear}
            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
          >
            Clear
          </button>
        </>
      )}
    </div>
  );
}
