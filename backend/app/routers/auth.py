from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app import crud, schemas
from app.config import settings
from app.database import get_db
from app.security import create_access_token, verify_password

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/register", response_model=schemas.SystemUserResponse, status_code=201)
def register(user: schemas.SystemUserCreate, db: Session = Depends(get_db)):
    existing = crud.get_system_user_by_cedula(db, user.cedula)
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe un usuario con esa cédula")
    return crud.create_system_user(db, user)


@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    db_user = crud.get_system_user_by_cedula(db, form_data.username)
    if not db_user or not verify_password(form_data.password, db_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Cédula o contraseña incorrectas",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": db_user.cedula}, expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": db_user.id,
            "cedula": db_user.cedula,
            "nombres": db_user.nombres,
            "apellidos": db_user.apellidos,
            "telefono": db_user.telefono
        }
    }
