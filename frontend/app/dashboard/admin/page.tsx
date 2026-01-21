"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createTenant, createAdminUser, getTenants, getUsers } from "@/lib/api";
import { Check, Clipboard, RefreshCw } from "lucide-react";

// Hardcoded IDs that the demo app expects
const DEFAULT_TENANT_ID = "00000000-0000-0000-0000-000000000001";
const DEFAULT_USER_ID = "00000000-0000-0000-0000-000000000001";

export default function AdminPage() {
    const [tenants, setTenants] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);

    const [tenantName, setTenantName] = useState("");
    const [userEmail, setUserEmail] = useState("");
    const [selectedTenantId, setSelectedTenantId] = useState(DEFAULT_TENANT_ID);

    const [status, setStatus] = useState("");

    const loadData = async () => {
        try {
            const t = await getTenants();
            setTenants(t);
            const u = await getUsers();
            setUsers(u);
        } catch (e) { console.error(e); }
    };

    useEffect(() => { loadData(); }, []);

    const handleCreateDefault = async () => {
        setStatus("Creating default demo data...");
        try {
            await createTenant("Demo Company", DEFAULT_TENANT_ID);
            await createAdminUser("demo@example.com", DEFAULT_TENANT_ID, DEFAULT_USER_ID);
            setStatus("Success! Demo data created.");
            loadData();
        } catch (e: any) {
            setStatus("Error: " + e.message + " (Might already exist)");
            loadData();
        }
    };

    const handleCreateTenant = async () => {
        if (!tenantName) return;
        try {
            await createTenant(tenantName);
            setTenantName("");
            loadData();
        } catch (e) { alert("Failed"); }
    };

    const handleCreateUser = async () => {
        if (!userEmail || !selectedTenantId) return;
        try {
            await createAdminUser(userEmail, selectedTenantId);
            setUserEmail("");
            loadData();
        } catch (e) { alert("Failed"); }
    };

    return (
        <div className="p-8 space-y-8 max-w-4xl">
            <h1 className="text-2xl font-bold">System Administration</h1>

            {/* Quick Setup */}
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle>Quick Setup</CardTitle>
                    <CardDescription>Click this to fix the "Foreign Key" (500) error by creating the Seed Data.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleCreateDefault}>Initialize Demo Data</Button>
                    {status && <span className="ml-4 text-sm font-medium">{status}</span>}
                </CardContent>
            </Card>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Tenants */}
                <Card>
                    <CardHeader><CardTitle>Tenants</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-2">
                            <Input placeholder="New Tenant Name" value={tenantName} onChange={e => setTenantName(e.target.value)} />
                            <Button onClick={handleCreateTenant}>Create</Button>
                        </div>
                        <div className="border rounded bg-gray-50 p-2 max-h-40 overflow-y-auto text-sm">
                            {tenants.map(t => (
                                <div key={t.id} className="flex justify-between py-1 border-b last:border-0">
                                    <span>{t.name}</span>
                                    <span className="text-xs text-gray-400 font-mono">{t.id.slice(0, 8)}...</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Users */}
                <Card>
                    <CardHeader><CardTitle>Users</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-2">
                            <Input placeholder="User Email" value={userEmail} onChange={e => setUserEmail(e.target.value)} />
                            <select className="border p-2 rounded text-sm" value={selectedTenantId} onChange={e => setSelectedTenantId(e.target.value)}>
                                <option value="">Select Tenant</option>
                                {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                            <Button onClick={handleCreateUser}>Create User</Button>
                        </div>
                        <div className="border rounded bg-gray-50 p-2 max-h-40 overflow-y-auto text-sm">
                            {users.map(u => (
                                <div key={u.id} className="flex justify-between py-1 border-b last:border-0">
                                    <span>{u.email}</span>
                                    <span className="text-xs text-gray-400">{u.role}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader><CardTitle>Debug info</CardTitle></CardHeader>
                <CardContent className="text-xs font-mono bg-gray-100 p-4 rounded">
                    CURRENT_TENANT_ID: {DEFAULT_TENANT_ID} <br />
                    CURRENT_USER_ID: {DEFAULT_USER_ID}
                </CardContent>
            </Card>
        </div>
    );
}
