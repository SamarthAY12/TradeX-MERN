import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStocks } from '../redux/stockSlice';
import { fetchPortfolio } from '../redux/portfolioSlice';
import StockTable from '../components/StockTable';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.stocks);
  const { data: portfolio } = useSelector((state) => state.portfolio);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchStocks());
    dispatch(fetchPortfolio());
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchStocks(search));
  };

  const refresh = () => {
    dispatch(fetchStocks(search));
    dispatch(fetchPortfolio());
  };

  return (
    <div className="container mt-4">
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card text-white bg-primary">
            <div className="card-body">
              <h6 className="card-title">Cash Balance</h6>
              <h3>${portfolio?.cashBalance?.toFixed(2) ?? '—'}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-white bg-success">
            <div className="card-body">
              <h6 className="card-title">Holdings Value</h6>
              <h3>${portfolio?.totalHoldingsValue?.toFixed(2) ?? '—'}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-white bg-dark">
            <div className="card-body">
              <h6 className="card-title">Net Worth</h6>
              <h3>${portfolio?.netWorth?.toFixed(2) ?? '—'}</h3>
            </div>
          </div>
        </div>
      </div>

      <form className="d-flex mb-3" onSubmit={handleSearch}>
        <input
          className="form-control me-2"
          placeholder="Search by symbol or name (e.g. AAPL, Tesla)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-outline-primary">Search</button>
      </form>

      {loading ? (
        <p>Loading stocks...</p>
      ) : (
        <StockTable stocks={list} onTradeComplete={refresh} />
      )}
    </div>
  );
}
