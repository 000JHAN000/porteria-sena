# Sistema de Portería SENA

Sistema full-stack para el control de ingreso y salida de dispositivos tecnológicos en la portería del SENA.

## Tecnologías

- **Backend:** Python + FastAPI + SQLAlchemy + PostgreSQL
- **Frontend:** React + Vite + Tailwind CSS
- **Base de datos:** PostgreSQL

## Requisitos

- Python 3.11+
- Node.js 18+
- PostgreSQL (o Docker para levantar la base de datos)

## Estructura

```
porteria-sena/
├── backend/
├── frontend/
└── docker-compose.yml
```

## Instalación

### 1. Base de datos con Docker (opcional)

```bash
docker-compose up -d
```

Esto levanta PostgreSQL en `localhost:5433` con:
- Usuario: `postgres`
- Contraseña: `postgres`
- Base de datos: `porteria_sena`

> Si ya tienes un servicio en el puerto 5432, edita `docker-compose.yml` y `backend/.env`.

### 2. Backend

```bash
cd backend
python -m venv venv

# En Windows
venv\Scripts\activate

# En Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

El backend estará disponible en `http://localhost:8000`.
Documentación interactiva: `http://localhost:8000/docs`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará disponible en `http://localhost:5173`.

## Funcionalidades

### Módulo "Registrar Usuario" (`/registro`)
- Nombre completo del usuario.
- Documento de identidad.
- Nombre del dispositivo tecnológico.
- Código único del dispositivo.
- Botón **+** para agregar más dispositivos.

### Módulo "Registros del Día" (`/registros`)
- Barra de búsqueda por nombre o documento.
- Registro de entrada con fecha y hora automáticas.
- Activación de cámara para tomar foto del dispositivo.
- Registro de salida con fecha y hora automáticas.
- Listado de registros del día actual.

## Variables de entorno

Copia `backend/.env.example` a `backend/.env` y ajusta:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/porteria_sena
SECRET_KEY=super-secret-key-cambiar-en-produccion
UPLOAD_DIR=uploads
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Notas

- Las fotos se guardan en `backend/uploads/`.
- El backend permite CORS desde cualquier origen en desarrollo.
- Para producción, ajusta `allow_origins` en `backend/app/main.py`.
