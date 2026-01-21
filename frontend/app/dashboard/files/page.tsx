"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ingestFile, getFiles, deleteFile } from "@/lib/api";
import { Trash2, FileText, Upload, Loader2 } from "lucide-react";

// Hardcoded for demo
const DEMO_TENANT_ID = "00000000-0000-0000-0000-000000000001";

export default function FilesPage() {
    const [files, setFiles] = useState<any[]>([]);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        loadFiles();
    }, []);

    const loadFiles = async () => {
        try {
            const data = await getFiles(DEMO_TENANT_ID);
            setFiles(data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);
        try {
            await ingestFile(e.target.files[0], DEMO_TENANT_ID);
            await loadFiles();
        } catch (error) {
            alert("Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will delete all associated vectors.")) return;
        try {
            await deleteFile(id);
            await loadFiles();
        } catch (e) {
            alert("Delete failed");
        }
    };

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Knowledge Base</h1>
                <div className="relative">
                    <Input
                        type="file"
                        className="hidden"
                        id="file-upload"
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                    <Button disabled={uploading} asChild>
                        <label htmlFor="file-upload" className="cursor-pointer gap-2">
                            {uploading ? <Loader2 className="animate-spin" /> : <Upload size={16} />}
                            Upload Document
                        </label>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {files.map((file) => (
                    <Card key={file.id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium truncate" title={file.filename}>
                                {file.filename}
                            </CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-muted-foreground mb-4">
                                Uploaded: {new Date(file.created_at).toLocaleDateString()}
                            </div>
                            <Button variant="destructive" size="sm" className="w-full gap-2" onClick={() => handleDelete(file.id)}>
                                <Trash2 size={14} /> Delete
                            </Button>
                        </CardContent>
                    </Card>
                ))}
                {files.length === 0 && (
                    <div className="col-span-full text-center py-10 text-gray-500 border-2 border-dashed rounded-lg">
                        No files uploaded yet.
                    </div>
                )}
            </div>
        </div>
    );
}
