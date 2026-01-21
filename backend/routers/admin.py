from fastapi import APIRouter, HTTPException
from backend.services.db import supabase
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class TenantCreate(BaseModel):
    name: str
    id: Optional[str] = None # Allow specifying ID for demo purposes

class UserCreate(BaseModel):
    email: str
    tenant_id: str
    role: str = "member"
    id: Optional[str] = None

@router.post("/tenants")
async def create_tenant(tenant: TenantCreate):
    data = {"name": tenant.name}
    if tenant.id:
        data["id"] = tenant.id
    try:
        response = supabase.table("tenants").insert(data).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/tenants")
async def list_tenants():
    try:
        response = supabase.table("tenants").select("*").execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/users")
async def create_user(user: UserCreate):
    data = {"email": user.email, "tenant_id": user.tenant_id, "role": user.role}
    if user.id:
        data["id"] = user.id
    try:
        response = supabase.table("users").insert(data).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/users")
async def list_users(tenant_id: Optional[str] = None):
    try:
        query = supabase.table("users").select("*, tenants(name)")
        if tenant_id:
            query = query.eq("tenant_id", tenant_id)
        response = query.execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
