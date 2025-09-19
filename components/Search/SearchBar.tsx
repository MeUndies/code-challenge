'use client';

import { useState, useEffect } from 'react';
import SearchIcon from '../icons/SearchIcon';

interface SearchBarProps {
  value: string;
  onChange: (query: string) => void;
  onClear?: () => void;
  placeholder?: string;
  searchHistory?: string[];
  onSelectFromHistory?: (query: string) => void;
}

export default function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = "Let's find you something...",
  searchHistory = [],
  onSelectFromHistory
}: SearchBarProps) {
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      setShowHistory(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange('');
    }
    setShowHistory(false);
  };

  const handleSelectFromHistory = (query: string) => {
    onChange(query);
    onSelectFromHistory?.(query);
    setShowHistory(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.search-container')) {
        setShowHistory(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto relative search-container">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-stretch h-14 min-h-0 bg-white rounded-full overflow-hidden
                  border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          {/* input */}
          <input
            type="text"
            value={value}
            onChange={handleChange}
            onFocus={() => searchHistory.length > 0 && setShowHistory(true)}
            className="flex-1 px-6 py-4 bg-transparent border-0 outline-none appearance-none
                 text-gray-900 placeholder-gray-400 text-lg leading-none"
            placeholder={placeholder}
          />

          {/* clear */}
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="self-stretch px-3 inline-flex items-center justify-center
                   text-gray-400 hover:text-gray-600 hover:bg-gray-100
                   transition-colors duration-200 appearance-none"
              aria-label="Clear search"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* search */}
          <button
            type="submit"
            className="self-stretch px-6 inline-flex items-center justify-center
                 bg-secondaryB hover:bg-gray-800 text-white appearance-none
                 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
                 transition-colors duration-200 rounded-r-full"
            aria-label="Search"
          >
            <SearchIcon className="h-6 w-6" />
          </button>
        </div>
      </form>

      {/* Search History Dropdown */}
      {showHistory && searchHistory.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10">
          <div className="py-2">
            <div className="px-3 py-1 text-xs font-medium text-gray-500 border-b border-gray-200">
              Recent searches
            </div>
            {searchHistory.map((historyQuery, index) => (
              <button
                key={index}
                onClick={() => handleSelectFromHistory(historyQuery)}
                className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm text-gray-700"
              >
                {historyQuery}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}