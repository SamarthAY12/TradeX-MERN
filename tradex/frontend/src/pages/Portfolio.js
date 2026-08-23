import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { fetchPortfolio } from '../redux/portfolioSlice';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Portfolio() {
  const dispatch = useDispatch();
  const { data, loading } = useSelector((state) => state.portfolio);

  useEffect(() => {
    dispatch(fetchPortfolio());
  }, [dispatch]);

  if (loading || !data) return <div className="container mt-4">Loading portfolio...</div>;

  const chartData = {
    labels: data.holdings.map((h) => h.symbol),
    datasets: [
      {
        data: data.holdings.map((h) => h.marketValue),
        backgroundColor: [
          '#0d6efd', '#198754', '#dc3545', '#ffc107', '#6f42c1',
          '#20c997', '#fd7e14', '#0dcaf0', '#6610f2', '#d63384',
        ],
      },
    ],
  };

  return (
    <div className="container mt-4">
      <h2>Your Portfolio</h2>
      <div className="row mt-3">
        <div className="col-md-5">
          {data.holdings.length > 0 ? (
            <Doughnut data={chartData} />
          ) : (
            <p className="text-muted">No holdings yet — buy your first stock from the Dashboard.</p>
          )}
        </div>
        <div className="col-md-7">
          <table className="table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Qty</th>
                <th>Avg Buy</th>
                <th>Current</th>
                <th>Market Value</th>
                <th>Gain/Loss</th>
              </tr>
            </thead>
            <tbody>
              {data.holdings.map((h) => (
                <tr key={h.symbol}>
                  <td className="fw-bold">{h.symbol}</td>
                  <td>{h.quantity}</td>
                  <td>${h.avgBuyPrice.toFixed(2)}</td>
                  <td>${h.currentPrice.toFixed(2)}</td>
                  <td>${h.marketValue.toFixed(2)}</td>
                  <td className={h.gainLoss >= 0 ? 'text-success' : 'text-danger'}>
                    {h.gainLoss >= 0 ? '+' : ''}
                    ${h.gainLoss.toFixed(2)} ({h.gainLossPercent.toFixed(2)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
