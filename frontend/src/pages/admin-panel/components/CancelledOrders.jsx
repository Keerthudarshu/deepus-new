import React, { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import apiClient from '../../../services/api';

const CancelledOrders = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = statusFilter === 'ALL'
        ? await apiClient.get('/orders/admin/cancelled/all')
        : await apiClient.get(`/orders/admin/cancelled/status/${statusFilter}`);
      setItems(res.data || []);
      setError('');
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Failed to load cancelled orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [statusFilter]);

  const StatusPill = ({ status }) => {
    const color = (status || '').toUpperCase();
    const styles = {
      INITIATED: 'bg-yellow-100 text-yellow-800',
      PROCESSING: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      FAILED: 'bg-red-100 text-red-800'
    };
    return <span className={`px-2 py-1 rounded text-xs ${styles[color] || 'bg-gray-100 text-gray-800'}`}>{status || 'N/A'}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Cancelled Orders</h1>
        <div className="flex gap-2">
          <select
            className="border border-gray-300 rounded p-2 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All</option>
            <option value="INITIATED">Initiated</option>
            <option value="PROCESSING">Processing</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
          </select>
          <Button variant="secondary" onClick={fetchData}>Refresh</Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Order ID</th>
                <th className="px-4 py-2 text-left">Customer</th>
                <th className="px-4 py-2 text-left">Refund Mode</th>
                <th className="px-4 py-2 text-left">UPI / Bank</th>
                <th className="px-4 py-2 text-left">Amount</th>
                <th className="px-4 py-2 text-left">Refund Status</th>
                <th className="px-4 py-2 text-left">Cancelled At</th>
              </tr>
            </thead>
            <tbody>
              {(items || []).map((c, idx) => (
                <tr key={idx} className="border-t">
                  <td className="px-4 py-2">{c?.order?.id || '—'}</td>
                  <td className="px-4 py-2">{c?.order?.user?.name || c?.order?.user?.email || '—'}</td>
                  <td className="px-4 py-2">{c?.refundMode || '—'}</td>
                  <td className="px-4 py-2">
                    {c?.refundMode === 'UPI' ? (c?.upiId || '—') : (
                      <div>
                        <div>{c?.bankAccountHolder || '—'}</div>
                        <div className="text-xs text-gray-600">{c?.bankAccountNumber || ''} • {c?.bankIfscCode || ''} • {c?.bankName || ''}</div>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-2">₹{Number(c?.refundAmount || 0).toFixed(2)}</td>
                  <td className="px-4 py-2"><StatusPill status={c?.refundStatus} /></td>
                  <td className="px-4 py-2">{c?.cancelledAt ? new Date(c.cancelledAt).toLocaleString('en-IN') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!items || items.length === 0) && (
            <div className="p-6 text-center text-gray-600">No cancelled orders found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default CancelledOrders;
