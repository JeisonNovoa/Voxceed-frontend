# Voxceed Frontend

App web de Voxceed — English for tech professionals.

> *"Speak English. Exceed your limits."*

## Stack
- **React 18** + **TypeScript**
- **Vite** — build tool
- **Tailwind CSS** — estilos
- **Zustand** — estado global
- **React Router v7** — routing
- **Axios** — HTTP client

## Setup local

### 1. Instalar dependencias
```bash
npm install
```

### 2. Variables de entorno
```bash
cp .env.example .env
```

### 3. Correr en desarrollo
```bash
npm run dev
```
Abre http://localhost:5173

## Páginas
| Ruta | Descripción |
|------|-------------|
| `/login` | Inicio de sesión |
| `/register` | Registro |
| `/dashboard` | Panel principal con stats |
| `/practice` | Selección de escenarios |
| `/conversation/:id` | Conversación en tiempo real |
| `/results/:id` | Feedback post-conversación |

## Estructura
```
src/
├── pages/      # Una página por ruta
├── components/ # Componentes reutilizables
├── hooks/      # useConversation, useAuth
├── store/      # Zustand stores
├── services/   # Llamadas al backend
├── types/      # TypeScript types
└── utils/      # Helpers
```
