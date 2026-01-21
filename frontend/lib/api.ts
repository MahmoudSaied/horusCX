const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function ingestFile(file: File, tenantId: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('tenant_id', tenantId);

    const res = await fetch(`${API_URL}/ingest/`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) throw new Error('Ingestion failed');
    return res.json();
}

export async function sendMessage(message: string, tenantId: string, userId: string, sessionId?: string) {
    const res = await fetch(`${API_URL}/chat/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, tenant_id: tenantId, user_id: userId, session_id: sessionId }),
    });
    if (!res.ok) throw new Error('Chat failed');
    return res.json();
}

export async function getSessions(userId: string, tenantId: string) {
    const res = await fetch(`${API_URL}/sessions/?user_id=${userId}&tenant_id=${tenantId}`);
    if (!res.ok) throw new Error('Failed to fetch sessions');
    return res.json();
}

export async function renameSession(sessionId: string, title: string) {
    const res = await fetch(`${API_URL}/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error('Failed to rename session');
    return res.json();
}

export async function deleteSession(sessionId: string) {
    const res = await fetch(`${API_URL}/sessions/${sessionId}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete session');
    return res.json();
}

export async function getSessionHistory(sessionId: string) {
    const res = await fetch(`${API_URL}/chat/${sessionId}`);
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
}

export async function getFiles(tenantId: string) {
    const res = await fetch(`${API_URL}/ingest/?tenant_id=${tenantId}`);
    if (!res.ok) throw new Error('Failed to fetch files');
    return res.json();
}

export async function deleteFile(fileId: string) {
    const res = await fetch(`${API_URL}/ingest/${fileId}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete file');
    return res.json();
}

export async function createTenant(name: string, id?: string) {
    const res = await fetch(`${API_URL}/admin/tenants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, id }),
    });
    if (!res.ok) throw new Error('Created tenant failed');
    return res.json();
}

export async function createAdminUser(email: string, tenantId: string, id?: string) {
    const res = await fetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, tenant_id: tenantId, role: 'admin', id }),
    });
    if (!res.ok) throw new Error('Create user failed');
    return res.json();
}

export async function getTenants() {
    const res = await fetch(`${API_URL}/admin/tenants`);
    if (!res.ok) throw new Error('Failed to list tenants');
    return res.json();
}

export async function getUsers(tenantId?: string) {
    const url = tenantId ? `${API_URL}/admin/users?tenant_id=${tenantId}` : `${API_URL}/admin/users`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to list users');
    return res.json();
}
