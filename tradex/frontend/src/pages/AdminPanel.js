import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function AdminPanel() {
  const [stocks, setStocks] = useState([]);
  const [form, setForm] = useState({ symbol: '', name: '', sector: '', lastPrice: '' });

  const load = async () => {
    const { data } = await api.get('/stocks', { params: { limit: 100 } });
    setStocks(data.stocks);
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/stocks', form);
      toast.success(`${form.symbol.toUpperCase()} added`);
      setForm({ symbol: '', name: '', sector: '', lastPrice: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add stock');
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await api.delete(`/admin/stocks/${id}`);
      toast.success('Stock deactivated');
      load();
    } catch (err) {
      toast.error('Failed to deactivate');
    }
  };

  return (
    <div className="container mt-4">
      <h2>Admin — Stock Management</h2>

      <form className="row g-2 my-3" onSubmit={handleAdd}>
        <div className="col-md-2">
          <input
            className="form-control"
            name="symbol"
            placeholder="Symbol"
            value={form.symbol}
            onChange={handleChange}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            className="form-control"
            name="name"
            placeholder="Company name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            className="form-control"
            name="sector"
            placeholder="Sector"
            value={form.sector}
            onChange={handleChange}
          />
        </div>
        <div className="col-md-2">
          <input
            className="form-control"
            name="lastPrice"
            type="number"
            step="0.01"
            placeholder="Price"
            value={form.lastPrice}
            onChange={handleChange}
          />
        </div>
        <div className="col-md-2">
          <button className="btn btn-primary w-100">Add Stock</button>
        </div>
      </form>

      <table className="table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Name</th>
            <th>Sector</th>
            <th>Price</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((s) => (
            <tr key={s._id}>
              <td className="fw-bold">{s.symbol}</td>
              <td>{s.name}</td>
              <td>{s.sector}</td>
              <td>${s.lastPrice?.toFixed(2)}</td>
              <td>
                <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeactivate(s._id)}>
                  Deactivate
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
