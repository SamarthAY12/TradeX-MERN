import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import TradeModal from '../components/TradeModal';

export default function StockDetail() {
  const { symbol } = useParams();
  const [stock, setStock] = useState(null);
  const [modal, setModal] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get(`/stocks/${symbol}`);
      setStock(data);
    } catch (err) {
      toast.error('Stock not found');
    }
  };

  useEffect(() => {
    load();
  }, [symbol]);

  const addToWatchlist = async () => {
    try {
      await api.post('/watchlist', { symbol });
      toast.success(`${symbol} added to watchlist`);
    } catch (err) {
      toast.error('Failed to add to watchlist');
    }
  };

  if (!stock) return <div className="container mt-4">Loading...</div>;

  const change = stock.lastPrice - stock.previousClose;
  const changePercent = stock.previousClose ? (change / stock.previousClose) * 100 : 0;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <h2>
            {stock.symbol} <span className="text-muted fs-5">{stock.name}</span>
          </h2>
          <h3 className={change >= 0 ? 'text-success' : 'text-danger'}>
            ${stock.lastPrice.toFixed(2)}{' '}
            <small>
              {change >= 0 ? '▲' : '▼'} {Math.abs(changePercent).toFixed(2)}%
            </small>
          </h3>
        </div>
        <div>
          <button className="btn btn-success me-2" onClick={() => setModal('BUY')}>
            Buy
          </button>
          <button className="btn btn-outline-danger me-2" onClick={() => setModal('SELL')}>
            Sell
          </button>
          <button className="btn btn-outline-secondary" onClick={addToWatchlist}>
            + Watchlist
          </button>
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-md-3">
          <p className="text-muted mb-1">Day High</p>
          <h5>${stock.dayHigh.toFixed(2)}</h5>
        </div>
        <div className="col-md-3">
          <p className="text-muted mb-1">Day Low</p>
          <h5>${stock.dayLow.toFixed(2)}</h5>
        </div>
        <div className="col-md-3">
          <p className="text-muted mb-1">Prev Close</p>
          <h5>${stock.previousClose.toFixed(2)}</h5>
        </div>
        <div className="col-md-3">
          <p className="text-muted mb-1">Sector</p>
          <h5>{stock.sector}</h5>
        </div>
      </div>

      {modal && (
        <TradeModal stock={stock} type={modal} onClose={() => setModal(null)} onSuccess={load} />
      )}
    </div>
  );
}
