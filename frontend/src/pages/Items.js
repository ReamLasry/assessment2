import React, { useEffect, useState, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import debounce from 'lodash.debounce';

function Items() {
  const { items, fetchItems, meta, loading, error } = useData();
  const [q, setQ] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const debouncedSetQ = useMemo(
    () => debounce((v) => { setPage(1); setQ(v); }, 300),
    []
  );
  useEffect(() => () => debouncedSetQ.cancel(), [debouncedSetQ]);

  useEffect(() => {
    const controller = new AbortController();

    fetchItems({ page, limit, q }, controller.signal).catch(err => {
      if (err.name !== 'AbortError') console.error(err);
    });

    return () => {
        controller.abort();
    };
  }, [fetchItems, page, q]);

  if (error) return <p style={{color:'crimson'}}>Error: {error}</p>;
  if (loading && !items.length) {
    return (
      <div style={{ padding: 12 }}>
        <div style={{ height: 12, background:'#eee', marginBottom:8 }} />
        <div style={{ height: 12, background:'#eee', marginBottom:8 }} />
       </div>
  );
 }
 if (!items.length && meta.total === 0) return <p>No results</p>;

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <input aria-label="Search items"
          value={inputValue}
          onChange={(e) => {
            const v = e.target.value;
            setInputValue(v);
            debouncedSetQ(v);
          }}
          placeholder="Search..."
        />
      </div>
  
      <List
        height={480}
        itemCount={items.length}
        itemSize={44}
        width={'100%'}
        itemKey={(index) => items[index]?.id ?? index}
      >
        {({ index, style }) => {
          const item = items[index];
          return (
            <div style={{ ...style, display:'flex', alignItems:'center', padding:'0 8px' }}>
              <Link to={'/items/' + item.id}>{item.name}</Link>
            </div>
          );
        }}
      </List>
  
      <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
      <button disabled={loading || !meta?.hasPrev} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
        <span>Page {meta?.page} / {meta?.totalPages} • {meta?.total} items</span>
        <button disabled={loading || !meta?.hasNext} onClick={() => setPage(p => p + 1)}>Next</button>
      </div>
    </div>
  );
}

export default Items;