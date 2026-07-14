from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date

from app import schemas, crud
from app.database import get_db
from app.security import get_current_active_user

router = APIRouter(prefix="/daily-records", tags=["Registros Diarios"])


@router.get("/", response_model=List[schemas.DailyRecordFullResponse])
def list_daily_records(
    q: str = Query(None, description="Buscar por nombre, documento o código de dispositivo"),
    record_date: Optional[date] = Query(None, description="Filtrar por fecha de entrada"),
    only_active: bool = Query(False, description="Solo registros sin salida"),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    return crud.get_daily_records(
        db,
        query=q,
        record_date=record_date,
        only_active=only_active,
        skip=skip,
        limit=limit
    )


@router.post("/", response_model=schemas.DailyRecordResponse, status_code=201)
def create_daily_record(
    device_id: int = Form(...),
    entry_date: date = Form(...),
    entry_time: str = Form(...),
    photo: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    from datetime import datetime
    try:
        parsed_time = datetime.strptime(entry_time, "%H:%M:%S").time()
    except ValueError:
        try:
            parsed_time = datetime.strptime(entry_time, "%H:%M").time()
        except ValueError:
            raise HTTPException(status_code=400, detail="Formato de hora inválido. Use HH:MM:SS o HH:MM")

    device = crud.get_device(db, device_id)
    if not device:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    # Validar que no exista una entrada activa para este dispositivo en la misma fecha
    active_records = crud.get_daily_records(
        db,
        record_date=entry_date,
        only_active=True
    )
    for record in active_records:
        if record.device_id == device_id:
            raise HTTPException(
                status_code=400,
                detail="Este dispositivo ya tiene una entrada activa registrada hoy"
            )

    record_data = schemas.DailyRecordCreate(
        device_id=device_id,
        entry_date=entry_date,
        entry_time=parsed_time
    )
    return crud.create_daily_record(db, record_data, photo)


@router.get("/{record_id}", response_model=schemas.DailyRecordFullResponse)
def get_daily_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_record = crud.get_daily_record(db, record_id)
    if not db_record:
        raise HTTPException(status_code=404, detail="Registro no encontrado")
    return db_record


@router.put("/{record_id}/exit", response_model=schemas.DailyRecordResponse)
def register_exit(
    record_id: int,
    exit_data: schemas.DailyRecordExitUpdate,
    db: Session = Depends(get_db),
    current_user: schemas.SystemUserResponse = Depends(get_current_active_user)
):
    db_record = crud.get_daily_record(db, record_id)
    if not db_record:
        raise HTTPException(status_code=404, detail="Registro no encontrado")
    if db_record.exit_time:
        raise HTTPException(status_code=400, detail="La salida ya fue registrada")
    return crud.update_daily_record_exit(db, record_id, exit_data)
