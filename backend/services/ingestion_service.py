from backend.services.db import supabase
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from fastapi import UploadFile
import uuid
import os

# Initialize Embeddings
embeddings_model = OpenAIEmbeddings(
    model="text-embedding-3-small",
    api_key=os.environ.get("OPENAI_API_KEY")
)

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=100,
    length_function=len
)

async def process_upload(file: UploadFile, tenant_id: str):
    try:
        content = await file.read()
        text_content = content.decode("utf-8") # Assumption: Text files for now
        
        # 1. Insert into files table
        file_record = {
            "tenant_id": tenant_id,
            "filename": file.filename,
            "file_path": f"uploads/{tenant_id}/{file.filename}" # Placeholder
        }
        response = supabase.table("files").insert(file_record).execute()
        file_id = response.data[0]['id']

        # 2. Chunk text
        chunks = text_splitter.split_text(text_content)
        
        # 3. Generate Embeddings & Prepare Data
        documents = []
        embeddings = embeddings_model.embed_documents(chunks)
        
        for i, chunk in enumerate(chunks):
            documents.append({
                "file_id": file_id,
                "tenant_id": tenant_id,
                "content": chunk,
                "metadata": {"chunk_index": i},
                "embedding": embeddings[i]
            })

        # 4. Bulk Insert
        if documents:
            supabase.table("document_chunks").insert(documents).execute()
        
        return {"status": "success", "file_id": file_id, "chunks": len(documents)}

    except Exception as e:
        print(f"Error processing file: {e}")
        raise e

async def get_tenant_files(tenant_id: str):
    response = supabase.table("files").select("*").eq("tenant_id", tenant_id).order("created_at", desc=True).execute()
    return response.data

async def delete_file(file_id: str):
    # Cascade delete handles chunks
    response = supabase.table("files").delete().eq("id", file_id).execute()
    return response.data
