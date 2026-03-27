# MediCitas — Sistema de Gestión de Citas Médicas

Sistema fullstack completo para la gestión de citas médicas, compuesto por una API REST, un panel web administrativo y una aplicación móvil para pacientes.

---

## Tecnologías utilizadas

| Capa | Stack |
|---|---|
| **Backend** | Node.js · Express · TypeScript · JSON (persistencia) · JWT · bcryptjs |
| **Frontend Web** | React 19 · Vite · TypeScript · Tailwind CSS v4 · Axios · React Router v7 |
| **App Mobile** | Flutter · Dart · http · shared_preferences · intl |

---

## Descripción del sistema

| Módulo | Destinado a | Descripción |
|---|---|---|
| **Frontend Web** (`/frontend`) | Administradores y personal médico | Panel completo de gestión: citas, médicos, especialidades, usuarios y agenda |
| **App Flutter** (`/app`) | Pacientes (público general) | Aplicación móvil para que los pacientes creen cuenta, consulten y gestionen sus propias citas |
| **Backend API** (`/backend`) | Ambos | API REST que sirve tanto al panel web como a la app móvil |

---

## Estructura del proyecto

```
medical-appointments/
├── backend/                  # API REST con Express + TypeScript
│   ├── src/
│   │   ├── app.ts            # Punto de entrada del servidor
│   │   ├── controllers/      # Lógica de cada endpoint
│   │   ├── database/         # Capa de persistencia JSON
│   │   ├── middleware/        # Autenticación JWT
│   │   ├── models/           # Tipos e interfaces TypeScript
│   │   ├── routes/           # Definición de rutas Express
│   │   └── services/         # Lógica de negocio
│   ├── package.json
│   └── tsconfig.json
├── frontend/                 # SPA React (panel administrativo)
│   ├── src/
│   │   ├── components/       # Componentes reutilizables
│   │   ├── context/          # AuthContext (estado JWT)
│   │   ├── pages/            # Vistas: Dashboard, Citas, Agenda, Usuarios, etc.
│   │   ├── services/         # Cliente Axios + servicios de API
│   │   └── types/            # Tipos TypeScript
│   ├── package.json
│   └── vite.config.ts
├── app/                      # Aplicación Flutter (pacientes)
│   ├── lib/
│   │   ├── models/           # Modelos de datos
│   │   ├── screens/          # Pantallas: Login, Home, Detalle, Formulario
│   │   ├── services/         # ApiService + AuthService
│   │   └── widgets/          # Widgets reutilizables
│   └── pubspec.yaml
├── data/                     # Persistencia JSON (auto-generada al iniciar)
│   ├── users.json
│   ├── appointments.json
│   ├── specialties.json
│   └── doctors.json
└── README.md
```

---

## Requisitos previos

- **Node.js** ≥ 18
- **npm** ≥ 9
- **Flutter SDK** ≥ 3.10 (solo para la app móvil)

---

## Instalación y ejecución

### 1. Backend

```bash
cd backend
npm install
npm run dev          # Servidor en http://localhost:3000
```

> Al iniciar por primera vez, se crea automáticamente la carpeta `data/` con los archivos JSON y el usuario administrador predeterminado.

### 2. Frontend Web

```bash
cd frontend
npm install
npm run dev          # App en http://localhost:5173
```

### 3. App Flutter

```bash
cd app
flutter pub get
flutter run          # En emulador Android/iOS o dispositivo físico
```

> **Android emulator**: La app apunta por defecto a `http://10.0.2.2:3000` (que mapea a `localhost` del host).
> **Dispositivo físico**: Cambia `kApiBaseUrl` en `lib/main.dart` a la IP local de tu máquina, p. ej. `http://192.168.x.x:3000`.

---

## Credenciales de acceso

### Administrador (Frontend Web y App)

| Campo | Valor |
|---|---|
| Usuario | `admin` |
| Contraseña | `admin2026` |

### Paciente (App Flutter)

Los pacientes pueden **registrarse** directamente desde la pantalla de registro de la app o del frontend web.

---

## API — Endpoints

Base URL: `http://localhost:3000`

> Todos los endpoints protegidos requieren el header:
> `Authorization: Bearer <token>`

### Autenticación

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/auth/login` | Pública | Iniciar sesión → retorna JWT |
| `POST` | `/auth/register` | Pública | Registrar nuevo paciente |
| `POST` | `/auth/staff` | Admin | Crear usuario de personal (admin, médico, enfermera, recepcionista) |
| `GET` | `/auth/me` | Token | Obtener usuario autenticado |
| `GET` | `/auth/users` | Personal | Listar todos los usuarios |
| `DELETE` | `/auth/users/:id` | Admin | Eliminar usuario |

### Citas médicas

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/appointments` | Listar citas (admins: todas · pacientes: propias) |
| `GET` | `/appointments/:id` | Obtener una cita |
| `POST` | `/appointments` | Crear nueva cita |
| `PUT` | `/appointments/:id` | Actualizar cita completa |
| `PATCH` | `/appointments/:id/status` | Cambiar estado (con razón de cancelación opcional) |
| `DELETE` | `/appointments/:id` | Eliminar cita |

### Médicos

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/doctors` | Listar médicos |
| `GET` | `/doctors/:id` | Obtener un médico |
| `GET` | `/doctors/:id/slots?date=YYYY-MM-DD` | Horarios disponibles del médico en una fecha |
| `POST` | `/doctors` | Crear médico (admin) |
| `PUT` | `/doctors/:id` | Actualizar médico (admin) |
| `DELETE` | `/doctors/:id` | Eliminar médico (admin) |

### Especialidades

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/specialties` | Listar especialidades |
| `GET` | `/specialties/:id` | Obtener una especialidad |
| `POST` | `/specialties` | Crear especialidad (admin) |
| `PUT` | `/specialties/:id` | Actualizar especialidad (admin) |
| `DELETE` | `/specialties/:id` | Eliminar especialidad (admin) |

### Salud del servidor

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/health` | Estado del servidor |

---

## Modelo de datos — Cita médica

```json
{
  "id": "uuid-autogenerado",
  "patientName": "María González",
  "doctorName": "Dr. Carlos Pérez",
  "doctorId": "doctor-uuid",
  "specialtyId": "sp1",
  "appointmentDate": "2026-07-15T10:00:00.000Z",
  "durationMinutes": 30,
  "reason": "Control general",
  "status": "pendiente",
  "internalNotes": "",
  "cancellationReason": "",
  "createdBy": "user-uuid",
  "createdAt": "2026-07-10T08:30:00.000Z"
}
```

**Estados válidos:** `pendiente` · `confirmada` · `cancelada` · `completada`

---

## Roles de usuario

| Rol | Descripción | Permisos |
|---|---|---|
| `admin` | Administrador del sistema | Acceso completo |
| `medico` | Médico | Ver y gestionar citas |
| `enfermera` | Enfermera | Ver y gestionar citas |
| `recepcionista` | Recepcionista | Ver y gestionar citas |
| `paciente` | Paciente | Ver y gestionar solo sus propias citas |

---

## Especialidades médicas predeterminadas

El sistema incluye 6 especialidades al iniciar por primera vez:

| # | Especialidad | Color | Ícono |
|---|---|---|---|
| 1 | Cardiología | Rojo `#EF4444` | ❤️ |
| 2 | Pediatría | Azul `#3B82F6` | 👶 |
| 3 | Neurología | Morado `#8B5CF6` | 🧠 |
| 4 | Traumatología | Ámbar `#F59E0B` | 🦴 |
| 5 | Dermatología | Rosa `#EC4899` | 🩺 |
| 6 | Medicina General | Verde `#10B981` | 🏥 |

---

## Funcionalidades implementadas

### Backend
- [x] CRUD completo de citas médicas
- [x] Endpoint `PATCH /appointments/:id/status` con razón de cancelación
- [x] Autenticación con JWT (expira en 24 h)
- [x] Contraseñas hasheadas con bcryptjs
- [x] Control de acceso basado en roles (RBAC)
- [x] Gestión de médicos con horarios y duración de turnos
- [x] Cálculo de slots disponibles por médico y fecha
- [x] Gestión de especialidades médicas
- [x] Gestión de usuarios (crear personal, eliminar)
- [x] Validaciones con `express-validator`
- [x] TypeScript estricto
- [x] Persistencia con archivos JSON (sin dependencias de base de datos)

### Frontend Web (Panel Administrativo)
- [x] Login protegido con JWT
- [x] Dashboard con estadísticas en tiempo real (total, pendientes, confirmadas, canceladas)
- [x] Banner de bienvenida personalizado según hora del día
- [x] Tabla responsiva de citas con cambio de estado inline
- [x] Vista semanal de citas en calendario
- [x] Próximas citas (sidebar)
- [x] Crear / editar cita con formulario validado
- [x] Vista de detalle de cita
- [x] Historial (citas completadas y canceladas)
- [x] Confirmación antes de eliminar (modal)
- [x] Modal de cancelación con campo para razón
- [x] Gestión de usuarios (crear personal, eliminar)
- [x] Agenda de médicos con vista de slots disponibles
- [x] Exportar a PDF (impresión)
- [x] Diseño responsivo con Tailwind CSS v4

### App Flutter (Pacientes)
- [x] Login con autenticación JWT
- [x] Registro de nueva cuenta de paciente
- [x] Dashboard con lista de citas y pull-to-refresh
- [x] Estadísticas de estado de citas
- [x] Crear y editar citas con selectores de fecha y hora
- [x] Vista de detalle de cita
- [x] Cambio de estado desde el detalle
- [x] Eliminar cita con confirmación
- [x] Manejo de errores con SnackBars
- [x] Localización en español (intl)

---

## Variables de entorno

### Backend (`backend/.env`) — opcional

```env
PORT=3000
JWT_SECRET=tu_secreto_personalizado
```

### Frontend (`frontend/.env`) — opcional

```env
VITE_API_URL=http://localhost:3000
```

---

## Scripts disponibles

### Backend
```bash
npm run dev      # Desarrollo con hot-reload (ts-node-dev)
npm run build    # Compilar TypeScript → dist/
npm start        # Ejecutar build compilado
```

### Frontend
```bash
npm run dev      # Servidor de desarrollo Vite (puerto 5173)
npm run build    # Build de producción
npm run preview  # Vista previa del build
npm run lint     # Análisis estático con ESLint
```

### Flutter
```bash
flutter pub get               # Instalar dependencias
flutter run                   # Ejecutar en emulador/dispositivo
flutter build apk             # Compilar APK Android
flutter build apk --release   # APK optimizado para producción
```
