"use client";

import React from 'react';

export default function AdminLogin() {
  const [user, setUser] = React.useState('');
  const [pass, setPass] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      console.log('Attempting login with:', { username: user });
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username: user, password: pass }),
      });
      const json = await res.json();
      console.log('Login response:', { status: res.status, ok: res.ok, error: json?.error });
      if (!res.ok) {
        setError(json?.error || 'Login failed');
        setLoading(false);
        return;
      }
      // success: redirect to admin page
      window.location.href = '/admin';
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err?.message || 'Network error');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-gray-900 rounded-xl p-8 shadow-lg">
      <h2 className="text-2xl font-semibold text-center mb-6">Sign in</h2>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Login</label>
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="w-full p-3 rounded bg-gray-800 border border-gray-700"
            required
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Password</label>
          <input
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            type="password"
            className="w-full p-3 rounded bg-gray-800 border border-gray-700"
            required
          />
        </div>

        <div className="flex items-center">
          <input id="remember" type="checkbox" className="mr-2" />
          <label htmlFor="remember" className="text-sm">Remember me</label>
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded bg-blue-500 hover:bg-blue-600 text-white font-medium"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
