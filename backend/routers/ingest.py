from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from backend.services.ingestion_service import process_upload

router = APIRouter()

@router.post("/")
async def ingest_file(
    file: UploadFile = File(...),
    tenant_id: str = Form(...)
):
    try:
        result = await process_upload(file, tenant_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def list_files(tenant_id: str):
    from backend.services.ingestion_service import get_tenant_files
    try:
        return await get_tenant_files(tenant_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{file_id}")
async def delete_file_endpoint(file_id: str):
    from backend.services.ingestion_service import delete_file
    try:
        await delete_file(file_id)
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
