'use client';

import React from 'react';
import { formatDistance } from 'date-fns';

interface Request {
  id: string;
  receivedAt: string;
  email: string;
  item: string;
  budget: string;
  status?: 'pending' | 'completed';
}

async function updateRequestStatus(id: string, status: 'completed') {
  const res = await fetch('/api/admin/requests/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ status })
  });
  if (!res.ok) {
    let msg = 'Failed to update';
    try { const j = await res.json(); if (j?.error) msg = j.error; } catch {};
    throw new Error(msg);
  }
}

async function deleteRequest(id: string) {
  const res = await fetch('/api/admin/requests/' + id, {
    method: 'DELETE',
    credentials: 'same-origin'
  });
  if (!res.ok) {
    let msg = 'Failed to delete';
    try { const j = await res.json(); if (j?.error) msg = j.error; } catch {};
    throw new Error(msg);
  }
}

export default function RequestsTable({ initialRequests }: { initialRequests: Request[] }) {
  const [requests, setRequests] = React.useState(initialRequests);
  const [loading, setLoading] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleComplete = async (id: string) => {
    try {
      setLoading(id);
      setError(null);
      await updateRequestStatus(id, 'completed');
      setRequests(prev => prev.map(r => 
        r.id === id ? { ...r, status: 'completed' } : r
      ));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this request?')) return;
    
    try {
      setLoading(id);
      setError(null);
      await deleteRequest(id);
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Purchase Requests</h1>
          <p className="text-gray-400 text-sm mt-1">
            {requests.length} total {requests.length === 1 ? 'request' : 'requests'}
          </p>
        </div>
        {error && (
          <div className="text-red-400 text-sm">{error}</div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm bg-gray-800/50">
              <th className="px-6 py-3 font-medium">Date</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Item</th>
              <th className="px-6 py-3 font-medium">Budget</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {requests.map((r) => (
              <tr key={r.id} className="hover:bg-gray-800/30">
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {formatDistance(new Date(r.receivedAt), new Date(), { addSuffix: true })}
                </td>
                <td className="px-6 py-4 text-sm">{r.email}</td>
                <td className="px-6 py-4 text-sm">{r.item}</td>
                <td className="px-6 py-4 text-sm">{r.budget}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${r.status === 'completed' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                    }`}>
                    {r.status || 'pending'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-3">
                  {r.status !== 'completed' && (
                    <button
                      onClick={() => handleComplete(r.id)}
                      disabled={loading === r.id}
                      className="text-green-400 hover:text-green-300 disabled:opacity-50"
                    >
                      {loading === r.id ? 'Saving...' : 'Complete'}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(r.id)}
                    disabled={loading === r.id}
                    className="text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    {loading === r.id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}

            {requests.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                  No requests found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}