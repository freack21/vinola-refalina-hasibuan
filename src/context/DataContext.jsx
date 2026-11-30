import { useCallback, useEffect, useState } from 'react';
import bundledData from '../../data.json';
import { DataContext } from './useData';

// The site renders immediately from the data.json bundled at build time, then switches to the
// latest data from the API (which the CMS edits). If the API is down, visitors still see the site.
export const DataProvider = ({ children }) => {
  const [data, setData] = useState(bundledData);
  const [source, setSource] = useState('bundle');
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch('/api/data', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setData(await response.json());
      setSource('api');
      setError(null);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Gagal memuat data terbaru dari server.');
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <DataContext.Provider value={{ data, source, error, refetchData: fetchData }}>
      {children}
    </DataContext.Provider>
  );
};
