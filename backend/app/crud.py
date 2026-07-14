from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, or_
from typing import List, Optional
from datetime import date, datetime
import shutil
from pathlib import Path

from app import models, schemas
from app.config import UPLOAD_PATH
from app.password_utils import hash_password, verify_password

# ---- System Users ----

def get_system_user_by_cedula(db: Session, cedula: str):
    return db.query(models.SystemUser).filter(models.SystemUser.cedula == cedula).first()

def create_system_user(db: Session, user: schemas.SystemUserCreate):
    hashed_password = hash_password(user.password)
    db_user = models.SystemUser(
        cedula=user.cedula,
        nombres=user.nombres,
        apellidos=user.apellidos,
        telefono=user.telefono,
        password_hash=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_system_user(db: Session, user: schemas.SystemUserLogin):
    db_user = get_system_user_by_cedula(db, user.cedula)
    if not db_user:
        return False
    return verify_password(user.password, db_user.password_hash)


# ---- Users ----

def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()


def get_user_by_document(db: Session, document_id: str):
    return db.query(models.User).filter(models.User.document_id == document_id).first()


def search_users(db: Session, query: Optional[str] = None, skip: int = 0, limit: int = 100):
    q = db.query(models.User).options(joinedload(models.User.devices))
    if query:
        filter_term = f"%{query}%"
        q = q.filter(
            or_(
                func.lower(models.User.full_name).like(func.lower(filter_term)),
                models.User.document_id.ilike(filter_term)
            )
        )
    return q.offset(skip).limit(limit).all()


def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(full_name=user.full_name, document_id=user.document_id)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    for device in user.devices:
        db_device = models.Device(
            name=device.name,
            unique_code=device.unique_code,
            user_id=db_user.id
        )
        db.add(db_device)
    db.commit()
    db.refresh(db_user)
    return db_user


def update_user(db: Session, user_id: int, user_update: schemas.UserUpdate):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        return None
    db_user.full_name = user_update.full_name
    db_user.document_id = user_update.document_id
    db.commit()
    db.refresh(db_user)
    return db_user


def delete_user(db: Session, user_id: int):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if db_user:
        db.delete(db_user)
        db.commit()
    return db_user


# ---- Devices ----

def get_device(db: Session, device_id: int):
    return db.query(models.Device).filter(models.Device.id == device_id).first()


def get_devices_by_user(db: Session, user_id: int):
    return db.query(models.Device).filter(models.Device.user_id == user_id).all()


def get_device_by_code(db: Session, unique_code: str):
    return db.query(models.Device).filter(models.Device.unique_code == unique_code).first()


def create_device(db: Session, user_id: int, device: schemas.DeviceCreate):
    db_device = models.Device(
        name=device.name,
        unique_code=device.unique_code,
        user_id=user_id
    )
    db.add(db_device)
    db.commit()
    db.refresh(db_device)
    return db_device


def update_device(db: Session, device_id: int, device_update: schemas.DeviceUpdate):
    db_device = db.query(models.Device).filter(models.Device.id == device_id).first()
    if not db_device:
        return None
    db_device.name = device_update.name
    db_device.unique_code = device_update.unique_code
    db.commit()
    db.refresh(db_device)
    return db_device


def delete_device(db: Session, device_id: int):
    db_device = db.query(models.Device).filter(models.Device.id == device_id).first()
    if db_device:
        db.delete(db_device)
        db.commit()
    return db_device


# ---- Daily Records ----

def get_daily_record(db: Session, record_id: int):
    return (
        db.query(models.DailyRecord)
        .options(
            joinedload(models.DailyRecord.device).joinedload(models.Device.user),
            joinedload(models.DailyRecord.photos)
        )
        .filter(models.DailyRecord.id == record_id)
        .first()
    )


def get_daily_records(
    db: Session,
    query: Optional[str] = None,
    record_date: Optional[date] = None,
    only_active: bool = False,
    skip: int = 0,
    limit: int = 100
):
    q = (
        db.query(models.DailyRecord)
        .options(
            joinedload(models.DailyRecord.device).joinedload(models.Device.user),
            joinedload(models.DailyRecord.photos)
        )
    )
    if record_date:
        q = q.filter(models.DailyRecord.entry_date == record_date)
    if only_active:
        q = q.filter(models.DailyRecord.exit_time == None)
    if query:
        filter_term = f"%{query}%"
        q = q.join(models.Device).join(models.User).filter(
            or_(
                func.lower(models.User.full_name).like(func.lower(filter_term)),
                models.User.document_id.ilike(filter_term),
                models.Device.unique_code.ilike(filter_term)
            )
        )
    results = q.order_by(models.DailyRecord.entry_time.desc()).offset(skip).limit(limit).all()
    # Deduplicate results that may appear from joinedload + explicit joins
    seen = set()
    unique_results = []
    for r in results:
        if r.id not in seen:
            seen.add(r.id)
            unique_results.append(r)
    return unique_results


def create_daily_record(db: Session, record: schemas.DailyRecordCreate, photo_file=None):
    db_record = models.DailyRecord(
        device_id=record.device_id,
        entry_date=record.entry_date,
        entry_time=record.entry_time
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    if photo_file:
        file_path = save_photo(db_record, photo_file)
        db_photo = models.DailyRecordPhoto(
            daily_record_id=db_record.id,
            photo_path=str(file_path)
        )
        db.add(db_photo)
        db.commit()
        db.refresh(db_record)

    return db_record


def update_daily_record_exit(db: Session, record_id: int, exit_data: schemas.DailyRecordExitUpdate):
    db_record = db.query(models.DailyRecord).filter(models.DailyRecord.id == record_id).first()
    if not db_record:
        return None
    db_record.exit_date = exit_data.exit_date
    db_record.exit_time = exit_data.exit_time
    db.commit()
    db.refresh(db_record)
    return db_record


def save_photo(record: models.DailyRecord, photo_file):
    now = datetime.utcnow()
    folder = UPLOAD_PATH / str(now.year) / f"{now.month:02d}"
    folder.mkdir(parents=True, exist_ok=True)
    ext = Path(photo_file.filename).suffix or ".jpg"
    filename = f"record_{record.id}_{int(now.timestamp())}{ext}"
    file_path = folder / filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(photo_file.file, buffer)
    return file_path.as_posix()
