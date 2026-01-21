from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
from backend.services.chat_service import generate_response_rag, save_message, create_chat_session, update_session_title

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    tenant_id: str
    user_id: str # Ideally from auth token, passed explicitly for now
    session_id: Optional[str] = None

@router.post("/")
async def chat_endpoint(request: ChatRequest, background_tasks: BackgroundTasks):
    try:
        session_id = request.session_id
        is_new_session = False
        
        # Create session if not exists
        if not session_id:
            session = await create_chat_session(request.user_id, request.tenant_id)
            session_id = session['id']
            is_new_session = True
        
        # Save User Message
        await save_message(session_id, 'user', request.message, request.tenant_id)
        
        # Generate Response
        ai_response, sources = await generate_response_rag(session_id, request.message, request.tenant_id)
        
        # Save AI Message
        await save_message(session_id, 'assistant', ai_response, request.tenant_id)
        
        # Generate Title if new session
        if is_new_session:
            background_tasks.add_task(update_session_title, session_id, request.message)
            
        return {
            "session_id": session_id,
            "message": ai_response,
            "sources": sources
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{session_id}")
async def get_history(session_id: str):
    from backend.services.chat_service import get_session_history
    try:
        return await get_session_history(session_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
