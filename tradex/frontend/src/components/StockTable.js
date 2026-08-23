import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import TradeModal from './TradeModal';

export default function StockTable({ stocks, onTradeComplete }) {
  const [modal, setModal] = useState(null); // { stock, type }

  return (
    <>
      <table className="table table-hover align-middle">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Name</th>
            <th>Price</th>
            <th>Prev Close</th>
            <th>Change</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((s) => {
            const change = s.lastPrice - s.previousClose;
            const changePercent = s.previousClose ? (change / s.previousClose) * 100 : 0;
            const isUp = change >= 0;
            return (
              <tr key={s.symbol}>
                <td>
                  <Link to={`/stocks/${s.symbol}`} className="fw-bold text-decoration-none">
                    {s.symbol}
                  </Link>
                </td>
                <td>{s.name}</td>
                <td>${s.lastPrice?.toFixed(2)}</td>
                <td>${s.previousClose?.toFixed(2)}</td>
                <td className={isUp ? 'text-success' : 'text-danger'}>
                  {isUp ? '▲' : '▼'} {Math.abs(changePercent).toFixed(2)}%
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-success me-2"
                    onClick={() => setModal({ stock: s, type: 'BUY' })}
                  >
                    Buy
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => setModal({ stock: s, type: 'SELL' })}
                  >
                    Sell
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {modal && (
        <TradeModal
          stock={modal.stock}
          type={modal.type}
          onClose={() => setModal(null)}
          onSuccess={onTradeComplete}
        />
      )}
    </>
  );
}
