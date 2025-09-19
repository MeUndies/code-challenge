import { useState, useCallback } from 'react';
import { useDebounce } from './useDebounce';

export interface UseSearchReturn {
  query: string;
  debouncedQuery: string;
  setQuery: (query: string) => void;
  clearSearch: () => void;
  isSearching: boolean;
  searchHistory: string[];
  addToHistory: (query: string) => void;
}

export function useSearch(debounceDelay: number = 300, initialQuery: string = ''): UseSearchReturn {
  const [query, setQuery] = useState(initialQuery);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const debouncedQuery = useDebounce(query, debounceDelay);

  const clearSearch = useCallback(() => {
    setQuery('');
  }, []);

  const addToHistory = useCallback((searchQuery: string) => {
    if (searchQuery.trim()) {
      setSearchHistory(prev => {
        const trimmedQuery = searchQuery.trim();
        if (!prev.includes(trimmedQuery)) {
          return [trimmedQuery, ...prev.slice(0, 4)]; // Keep last 5 searches
        }
        return prev;
      });
    }
  }, []);

  const isSearching = query.length > 0;

  return {
    query,
    debouncedQuery,
    setQuery,
    clearSearch,
    isSearching,
    searchHistory,
    addToHistory,
  };
}