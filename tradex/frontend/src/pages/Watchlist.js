import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function Watchlist() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/watchlist');
      setStocks(data);
    } catch (err) {
      toast.error('Failed to load watchlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (symbol) => {
    try {
      await api.delete(`/watchlist/${symbol}`);
      toast.success(`Removed ${symbol}`);
      load();
    } catch (err) {
      toast.error('Failed to remove');
    }
  };

  if (loading) return <div className="container mt-4">Loading...</div>;

  return (
    <div className="container mt-4">
      <h2>Your Watchlist</h2>
      {stocks.length === 0 ? (
        <p className="text-muted">
          No stocks in your watchlist. Add some from a stock's detail page.
        </p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Name</th>
              <th>Price</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((s) => (
              <tr key={s.symbol}>
                <td className="fw-bold">{s.symbol}</td>
                <td>{s.name}</td>
                <td>${s.lastPrice?.toFixed(2)}</td>
                <td>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(s.symbol)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
