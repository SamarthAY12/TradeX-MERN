import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function TradeModal({ stock, type, onClose, onSuccess }) {
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const estimatedTotal = (stock.lastPrice * quantity).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const endpoint = type === 'BUY' ? '/trade/buy' : '/trade/sell';
      await api.post(endpoint, { symbol: stock.symbol, quantity: Number(quantity) });
      toast.success(`${type === 'BUY' ? 'Bought' : 'Sold'} ${quantity} share(s) of ${stock.symbol}`);
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Trade failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {type === 'BUY' ? 'Buy' : 'Sell'} {stock.symbol}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <p>
                Current price: <strong>${stock.lastPrice?.toFixed(2)}</strong>
              </p>
              <div className="mb-3">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>
              <p>
                Estimated total: <strong>${estimatedTotal}</strong>
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className={`btn ${type === 'BUY' ? 'btn-success' : 'btn-danger'}`}
                disabled={submitting}
              >
                {submitting ? 'Processing...' : `Confirm ${type === 'BUY' ? 'Buy' : 'Sell'}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
