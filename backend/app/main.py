import logging
import traceback

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from pathlib import Path

from app.routers import auth, users, devices, daily_records
from app.config import UPLOAD_PATH, settings
from app.database import engine, Base

# Configurar logging detallado
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sistema de Portería SENA",
    description="Registro de dispositivos tecnológicos para portería del SENA",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Manejador global de excepciones
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    tb = traceback.format_exc()
    logger.error(f"Unhandled exception: {exc}\n{tb}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Error interno del servidor"}
    )


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(devices.router)
app.include_router(daily_records.router)

# Servir archivos estáticos (fotos)
app.mount("/uploads", StaticFiles(directory=UPLOAD_PATH), name="uploads")


@app.get("/")
def root():
    return {"message": "Sistema de Portería SENA", "docs": "/docs"}
