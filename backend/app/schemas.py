from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import date, time, datetime


# ---- Base Schemas ----

class SystemUserCreate(BaseModel):
    cedula: str = Field(..., min_length=5, max_length=50)
    nombres: str = Field(..., min_length=2, max_length=100)
    apellidos: str = Field(..., min_length=2, max_length=100)
    telefono: str = Field(..., min_length=7, max_length=20)
    password: str = Field(..., min_length=4)

class SystemUserLogin(BaseModel):
    cedula: str
    password: str

class SystemUserResponse(BaseModel):
    id: int
    cedula: str
    nombres: str
    apellidos: str
    telefono: str
    created_at: datetime

    class Config:
        from_attributes = True

class DeviceBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    unique_code: str = Field(..., min_length=1, max_length=255)


class DeviceCreate(DeviceBase):
    pass


class DeviceUpdate(DeviceBase):
    pass


class UserBase(BaseModel):
    full_name: str = Field(..., min_length=3, max_length=255)
    document_id: str = Field(..., min_length=5, max_length=50)


class UserCreate(UserBase):
    devices: List[DeviceCreate] = Field(default_factory=list)


class UserUpdate(UserBase):
    pass


# ---- Response Schemas ----

class UserBasicResponse(BaseModel):
    """Respuesta de usuario sin dispositivos (evita referencia circular)."""
    id: int
    full_name: str
    document_id: str
    created_at: datetime

    class Config:
        from_attributes = True


class DeviceResponse(DeviceBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class DeviceWithUserResponse(DeviceBase):
    """Dispositivo con información del usuario propietario."""
    id: int
    user_id: int
    created_at: datetime
    user: UserBasicResponse

    class Config:
        from_attributes = True


class UserResponse(UserBase):
    id: int
    created_at: datetime
    devices: List[DeviceResponse] = []

    class Config:
        from_attributes = True


class DailyRecordPhotoResponse(BaseModel):
    id: int
    daily_record_id: int
    photo_path: str
    created_at: datetime

    class Config:
        from_attributes = True


class DailyRecordBase(BaseModel):
    device_id: int


class DailyRecordCreate(BaseModel):
    device_id: int
    entry_date: date
    entry_time: time


class DailyRecordExitUpdate(BaseModel):
    exit_date: date
    exit_time: time


class DailyRecordResponse(BaseModel):
    id: int
    device_id: int
    entry_date: date
    entry_time: time
    exit_date: Optional[date] = None
    exit_time: Optional[time] = None
    created_at: datetime
    device: DeviceResponse
    photos: List[DailyRecordPhotoResponse] = []

    class Config:
        from_attributes = True


class DailyRecordFullResponse(BaseModel):
    """Registro diario completo con info de dispositivo y usuario.
    El frontend accede a record.device.user.full_name, así que
    device debe incluir el usuario."""
    id: int
    device_id: int
    entry_date: date
    entry_time: time
    exit_date: Optional[date] = None
    exit_time: Optional[time] = None
    created_at: datetime
    device: DeviceWithUserResponse
    photos: List[DailyRecordPhotoResponse] = []

    class Config:
        from_attributes = True
