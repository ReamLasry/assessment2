import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page:1, limit:20, total:0, totalPages:1, hasPrev:false, hasNext:false }); // pagination metadata
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const fetchItems = useCallback(async ({ page=1, limit=20, q='' } = {}, signal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page:String(page), limit:String(limit) });
      if (q) params.set('q', q);
      const res = await fetch(`/api/items?${params.toString()}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setItems(json.data ?? []);
      setMeta({
        page: json.page, limit: json.limit, total: json.total,
        totalPages: json.totalPages, hasPrev: json.hasPrev, hasNext: json.hasNext
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setItems([]);
      setError(err?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, meta, loading, error, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);