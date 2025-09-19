import { renderHook, act } from '@testing-library/react';
import { useSearch } from '../useSearch';

jest.mock('../useDebounce', () => ({
  useDebounce: jest.fn((value) => value),
}));

describe('useSearch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default values', () => {
      const { result } = renderHook(() => useSearch());

      expect(result.current.query).toBe('');
      expect(result.current.debouncedQuery).toBe('');
      expect(result.current.isSearching).toBe(false);
      expect(result.current.searchHistory).toEqual([]);
    });

    it('should initialize with custom initial query', () => {
      const initialQuery = 'test query';
      const { result } = renderHook(() => useSearch(300, initialQuery));

      expect(result.current.query).toBe(initialQuery);
      expect(result.current.isSearching).toBe(true);
    });
  });

  describe('setQuery', () => {
    it('should update query when setQuery is called', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setQuery('new query');
      });

      expect(result.current.query).toBe('new query');
      expect(result.current.isSearching).toBe(true);
    });

    it('should set isSearching to false when query is empty', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setQuery('test');
      });

      expect(result.current.isSearching).toBe(true);

      act(() => {
        result.current.setQuery('');
      });

      expect(result.current.isSearching).toBe(false);
    });
  });

  describe('clearSearch', () => {
    it('should clear the query', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setQuery('test query');
      });

      expect(result.current.query).toBe('test query');

      act(() => {
        result.current.clearSearch();
      });

      expect(result.current.query).toBe('');
      expect(result.current.isSearching).toBe(false);
    });
  });

  describe('search history', () => {
    it('should add query to history when addToHistory is called', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.addToHistory('first search');
      });

      expect(result.current.searchHistory).toEqual(['first search']);

      act(() => {
        result.current.addToHistory('second search');
      });

      expect(result.current.searchHistory).toEqual(['second search', 'first search']);
    });

    it('should not add empty or whitespace-only queries to history', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.addToHistory('');
      });

      expect(result.current.searchHistory).toEqual([]);

      act(() => {
        result.current.addToHistory('   ');
      });

      expect(result.current.searchHistory).toEqual([]);
    });

    it('should trim queries before adding to history', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.addToHistory('  trimmed query  ');
      });

      expect(result.current.searchHistory).toEqual(['trimmed query']);
    });

    it('should not add duplicate queries to history', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.addToHistory('duplicate query');
      });

      act(() => {
        result.current.addToHistory('duplicate query');
      });

      expect(result.current.searchHistory).toEqual(['duplicate query']);
    });

    it('should maintain a maximum of 5 items in history', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.addToHistory('query 1');
        result.current.addToHistory('query 2');
        result.current.addToHistory('query 3');
        result.current.addToHistory('query 4');
        result.current.addToHistory('query 5');
        result.current.addToHistory('query 6');
      });

      expect(result.current.searchHistory).toEqual([
        'query 6',
        'query 5',
        'query 4',
        'query 3',
        'query 2'
      ]);
      expect(result.current.searchHistory.length).toBe(5);
    });
  });

  describe('debounced query', () => {
    it('should use useDebounce with correct parameters', () => {
      const useDebounceModule = jest.requireMock('../useDebounce');
      const debounceDelay = 500;

      renderHook(() => useSearch(debounceDelay, 'initial'));

      expect(useDebounceModule.useDebounce).toHaveBeenCalledWith('initial', debounceDelay);
    });

    it('should use default debounce delay of 300ms', () => {
      const useDebounceModule = jest.requireMock('../useDebounce');

      renderHook(() => useSearch());

      expect(useDebounceModule.useDebounce).toHaveBeenCalledWith('', 300);
    });
  });

  describe('function stability', () => {
    it('should maintain stable function references', () => {
      const { result, rerender } = renderHook(() => useSearch());

      const initialSetQuery = result.current.setQuery;
      const initialClearSearch = result.current.clearSearch;
      const initialAddToHistory = result.current.addToHistory;

      rerender();

      expect(result.current.setQuery).toBe(initialSetQuery);
      expect(result.current.clearSearch).toBe(initialClearSearch);
      expect(result.current.addToHistory).toBe(initialAddToHistory);
    });
  });

  describe('isSearching logic', () => {
    it('should return true when query has content', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setQuery('a');
      });

      expect(result.current.isSearching).toBe(true);
    });

    it('should return false when query is empty', () => {
      const { result } = renderHook(() => useSearch());

      expect(result.current.isSearching).toBe(false);

      act(() => {
        result.current.setQuery('test');
      });

      expect(result.current.isSearching).toBe(true);

      act(() => {
        result.current.setQuery('');
      });

      expect(result.current.isSearching).toBe(false);
    });
  });
});