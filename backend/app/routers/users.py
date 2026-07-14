from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app import schemas, crud
from app.database import get_db
from app.security import get_current_active_user

router = APIRouter(prefix="/users", tags=["Usuarios"])


@router.get("/", response_model=List[schemas.UserResponse])
def list_users(
    q: str = Query(None, description="Buscar por nombre o documento"),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    return crud.search_users(db, query=q, skip=skip, limit=limit)


@router.post("/", response_model=schemas.UserResponse, status_code=201)
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    existing = crud.get_user_by_document(db, user.document_id)
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe un usuario con ese documento")
    for device in user.devices:
        existing_device = crud.get_device_by_code(db, device.unique_code)
        if existing_device:
            raise HTTPException(
                status_code=400,
                detail=f"El código único {device.unique_code} ya está registrado"
            )
    return crud.create_user(db, user)


@router.get("/{user_id}", response_model=schemas.UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return db_user


@router.put("/{user_id}", response_model=schemas.UserResponse)
def update_user(
    user_id: int,
    user_update: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    existing = crud.get_user_by_document(db, user_update.document_id)
    if existing and existing.id != user_id:
        raise HTTPException(status_code=400, detail="El documento ya está registrado por otro usuario")
    return crud.update_user(db, user_id, user_update)


@router.delete("/{user_id}", status_code=204)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    crud.delete_user(db, user_id)
    return None
