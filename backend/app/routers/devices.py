from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app import schemas, crud
from app.database import get_db
from app.security import get_current_active_user

router = APIRouter(prefix="/devices", tags=["Dispositivos"])


@router.get("/user/{user_id}", response_model=List[schemas.DeviceResponse])
def list_devices_by_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    return crud.get_devices_by_user(db, user_id)


@router.post("/user/{user_id}", response_model=schemas.DeviceResponse, status_code=201)
def add_device(
    user_id: int,
    device: schemas.DeviceCreate,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    existing = crud.get_device_by_code(db, device.unique_code)
    if existing:
        raise HTTPException(status_code=400, detail="El código único ya está registrado")
    return crud.create_device(db, user_id, device)


@router.put("/{device_id}", response_model=schemas.DeviceResponse)
def update_device(
    device_id: int,
    device_update: schemas.DeviceUpdate,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_device = crud.get_device(db, device_id)
    if not db_device:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")
    existing = crud.get_device_by_code(db, device_update.unique_code)
    if existing and existing.id != device_id:
        raise HTTPException(status_code=400, detail="El código único ya está registrado por otro dispositivo")
    return crud.update_device(db, device_id, device_update)


@router.delete("/{device_id}", status_code=204)
def delete_device(
    device_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_device = crud.get_device(db, device_id)
    if not db_device:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")
    crud.delete_device(db, device_id)
    return None
