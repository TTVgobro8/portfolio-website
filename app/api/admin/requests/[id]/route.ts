import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';

async function loadRequests() {
  const filePath = path.join(process.cwd(), 'data', 'requests.json');
  try {
    const content = await fs.readFile(filePath, 'utf8');
    return JSON.parse(content || '[]');
  } catch (e) {
    return [];
  }
}

async function saveRequests(requests: any[]) {
  const filePath = path.join(process.cwd(), 'data', 'requests.json');
  await fs.writeFile(filePath, JSON.stringify(requests, null, 2));
}

async function checkAuth() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get('admin-token')?.value;
  const adminSecret = process.env.ADMIN_SECRET;

  if (!cookie || !adminSecret || cookie !== adminSecret) {
    return false;
  }
  return true;
}

export async function PATCH(req: NextRequest) {
  try {
    if (!await checkAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Extract id from the request URL to avoid params Promise issues in dev
    const url = new URL(req.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const id = parts[parts.length - 1];
    const data = await req.json();
    const status = data?.status;

    if (!id || !status || !['completed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    const requests = await loadRequests();
    const idx = requests.findIndex((r: any) => r.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    requests[idx] = { ...requests[idx], status };
    await saveRequests(requests);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || 'Server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!await checkAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Extract id from the request URL
    const url = new URL(req.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const id = parts[parts.length - 1];
    if (!id) {
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    const requests = await loadRequests();
    const newRequests = requests.filter((r: any) => r.id !== id);
    if (newRequests.length === requests.length) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    await saveRequests(newRequests);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || 'Server error' },
      { status: 500 }
    );
  }
}