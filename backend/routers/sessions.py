from fastapi import APIRouter, HTTPException, Query, Body
from backend.services.chat_service import get_user_sessions, rename_session, delete_session
from pydantic import BaseModel

router = APIRouter()

class RenameRequest(BaseModel):
    title: str

@router.get("/")
async def list_sessions(user_id: str = Query(...), tenant_id: str = Query(...)):
    try:
        sessions = await get_user_sessions(user_id, tenant_id)
        return sessions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/{session_id}")
async def rename_session_endpoint(session_id: str, request: RenameRequest):
    try:
        result = await rename_session(session_id, request.title)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{session_id}")
async def delete_session_endpoint(session_id: str):
    try:
        result = await delete_session(session_id)
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
