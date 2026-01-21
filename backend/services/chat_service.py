from backend.services.db import supabase
from backend.services.ingestion_service import embeddings_model
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
import os

llm = ChatOpenAI(model="gpt-4o", api_key=os.environ.get("OPENAI_API_KEY"))

async def get_session_history(session_id: str):
    response = supabase.table("messages").select("*").eq("session_id", session_id).order("created_at").execute()
    return response.data

async def create_chat_session(user_id: str, tenant_id: str):
    data = {"user_id": user_id, "tenant_id": tenant_id, "title": "New Chat"}
    response = supabase.table("chat_sessions").insert(data).execute()
    return response.data[0]

async def save_message(session_id: str, role: str, content: str, tenant_id: str):
    data = {
        "session_id": session_id,
        "role": role,
        "content": content,
        "tenant_id": tenant_id
    }
    supabase.table("messages").insert(data).execute()

async def generate_response_rag(session_id: str, message: str, tenant_id: str):
    # 1. Retrieval
    query_embedding = embeddings_model.embed_query(message)
    
    # RPC call to match_documents
    params = {
        "query_embedding": query_embedding,
        "match_threshold": 0.5,
        "match_count": 5,
        "filter_tenant_id": tenant_id
    }
    rpc_response = supabase.rpc("match_documents", params).execute()
    docs = rpc_response.data
    
    context_text = "\n\n".join([doc['content'] for doc in docs])
    
    # 2. History
    history_data = await get_session_history(session_id)
    messages = [SystemMessage(content=f"You are a helpful assistant for a company. Use the following context to answer the user's question:\n\n{context_text}\n\nIf the answer is not in the context, say you don't know.")]
    
    for msg in history_data:
        if msg['role'] == 'user':
            messages.append(HumanMessage(content=msg['content']))
        else:
            messages.append(AIMessage(content=msg['content']))
            
    messages.append(HumanMessage(content=message))
    
    # 3. LLM Generation
    response = llm.invoke(messages)
    ai_content = response.content
    
    return ai_content, docs

async def update_session_title(session_id: str, first_message: str):
    # Simple summarization for title
    try:
        summary_prompt = [
            SystemMessage(content="Summarize the following user query into a short title (max 5 words)."),
            HumanMessage(content=first_message)
        ]
        response = llm.invoke(summary_prompt)
        title = response.content.strip().replace('"', '')
        supabase.table("chat_sessions").update({"title": title}).eq("id", session_id).execute()
    except Exception as e:
        print(f"Error generating title: {e}")

async def get_user_sessions(user_id: str, tenant_id: str):
    response = supabase.table("chat_sessions").select("*").eq("user_id", user_id).eq("tenant_id", tenant_id).order("created_at", desc=True).execute()
    return response.data

async def rename_session(session_id: str, new_title: str):
    response = supabase.table("chat_sessions").update({"title": new_title}).eq("id", session_id).execute()
    return response.data

async def delete_session(session_id: str):
    response = supabase.table("chat_sessions").delete().eq("id", session_id).execute()
    return response.data
