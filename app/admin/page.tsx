import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';
import AdminLogin from '../../components/AdminLogin';
import RequestsTable from '../components/RequestsTable';
import { v4 as uuid } from 'uuid';

// Add IDs to any requests that don't have them
async function ensureRequestIds(entries: any[]): Promise<any[]> {
  let needsSave = false;
  const updated = entries.map(entry => {
    if (!entry.id) {
      needsSave = true;
      return { ...entry, id: uuid() };
    }
    return entry;
  });

  if (needsSave) {
    const filePath = path.join(process.cwd(), 'data', 'requests.json');
    await fs.writeFile(filePath, JSON.stringify(updated, null, 2));
  }

  return updated;
}

export default async function AdminPage() {
  const adminSecret = "portfolio_secret_key_2025";
  const cookieStore = await cookies();
  const cookie = cookieStore.get('admin-token')?.value;
  
  console.log('Debug - Admin page:', { 
    cookiePresent: !!cookie,
    cookieValue: cookie,
    expectedSecret: adminSecret,
    matches: cookie === adminSecret
  });

  // If admin token matches secret, show stored requests
  if (adminSecret && cookie === adminSecret) {
    const filePath = path.join(process.cwd(), 'data', 'requests.json');
    let entries: Array<any> = [];
    try {
      const content = await fs.readFile(filePath, 'utf8');
      entries = await ensureRequestIds(JSON.parse(content || '[]'));
    } catch (e) {
      entries = [];
    }

    return (
      <div className="min-h-screen bg-gray-950 text-gray-100">
        <div className="mx-auto max-w-7xl p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1">Manage purchase requests and inquiries.</p>
          </div>

          <RequestsTable initialRequests={entries} />
        </div>
      </div>
    );
  }

  // Otherwise show client-side login form
  return (
    <div className="min-h-screen flex items-center justify-center bg-black/20">
      <AdminLogin />
    </div>
  );
}
