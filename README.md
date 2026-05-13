# Sistema de Gabinete de Medicamentos

Monorepo con backend (`NestJS`) y frontend (`React + Vite + shadcn/ui`) para gestionar inventario, movimientos, alertas y monitoreo en tiempo real.

## Estructura

- `backend/`: API, WebSocket, lógica de negocio, seed y persistencia.
- `frontend/`: aplicación web para dashboard, inventario, medicamentos, usuarios y alertas.

## Requisitos

- Node.js 20+
- npm 10+

## Configuración

1. Copiar variables de entorno:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

2. Instalar dependencias:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## Ejecución en desarrollo

En una terminal:

```bash
cd backend
npm run start:dev
```

En otra terminal:

```bash
cd frontend
npm run dev
```

## Seed de datos (backend)

```bash
cd backend
npm run seed
```

## Build de producción

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
cd frontend
npm run build
```

## Notas

- MQTT está configurado para broker público de HiveMQ (según configuración actual del proyecto).
- Las alertas críticas y eventos de gabinete se propagan en tiempo real mediante WebSocket.
