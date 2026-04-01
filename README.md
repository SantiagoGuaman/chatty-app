# Chatty App (Frontend)

Aplicación de chat en tiempo real construida con React + TypeScript + Vite, con autenticación JWT, WebSocket STOMP, sugerencias IA y resumen de conversación.

## Requisitos

- Node.js 20+
- npm 10+
- Backend disponible y accesible desde el frontend

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto.

```env
VITE_API_URL=http://localhost:8080/api

# Opcionales
VITE_LLM_TIMEOUT_MS=250000
VITE_WS_RECONNECT_DELAY_MS=1000
VITE_WS_MAX_RECONNECT_DELAY_MS=30000
VITE_WS_CHAT_CHANNEL=queue
```

Notas:

- `VITE_API_URL` es obligatoria. Se usa para HTTP y para derivar WS (`ws://.../api/ws`).
- `VITE_LLM_TIMEOUT_MS` aplica al cliente dedicado de endpoints IA.
- `VITE_WS_CHAT_CHANNEL=queue` es el modo recomendado para `user/queue`.

## Ejecución local

### 1. Instalar dependencias

```bash
npm install
```

### 2. Ejecutar en desarrollo

```bash
npm run dev
```

### 3. Build de producción

```bash
npm run build
```

### 4. Previsualizar build

```bash
npm run preview
```

## Scripts disponibles

- `npm run dev`: entorno local con hot reload
- `npm run build`: compilación TypeScript + bundle Vite
- `npm run preview`: servir build localmente
- `npm run lint`: análisis estático con ESLint
- `npm run test`: modo watch con Vitest
- `npm run test:ui`: runner UI de Vitest
- `npm run test:run`: ejecución única de pruebas

## Arquitectura (resumen)

### Estructura por features

El proyecto está organizado por dominio funcional:

- `src/features/auth`: login, registro, validación y servicios de auth
- `src/features/conversation`: chat, sockets, resumen y sugerencias IA
- `src/features/message`: operaciones de mensajes
- `src/features/users`: listado de usuarios

Capas transversales:

- `src/http`: cliente HTTP, tipos de error y utilidades de parseo
- `src/ws`: cliente STOMP y configuración de reconexión
- `src/components/ui`: componentes reutilizables (Button, Input, TextArea, etc.)
- `src/hooks` y `src/context`: estado compartido y hooks de apoyo

### Comunicación backend

#### HTTP

- Cliente general (`apiClient`) con timeout corto (10s)
- Cliente dedicado para IA (`llmApiClient`) con timeout alto (250s)

#### WebSocket STOMP

- Handshake: `/api/ws`
- Envío: `/app/conversacion/{id}/mensaje`
- Mensajes por usuario: `/user/queue/conversacion/{id}/mensajes`
- Presencia incremental: `/topic/presencia`
- Presencia snapshot inicial: `/user/queue/presencia/snapshot`

## Decisiones técnicas clave

1. Cliente HTTP separado para IA

- Problema: endpoints IA pueden tardar mucho más que el resto.
- Decisión: aislar timeout largo en `llmApiClient`.
- Beneficio: no degradar el comportamiento del resto de requests.

2. Reconexion WS exponencial

- Decisión: usar `ReconnectionTimeMode.EXPONENTIAL` con delay inicial y tope configurable.
- Beneficio: menos presión constante sobre cliente/servidor durante caídas.

3. Presencia por usuario desacoplada del estado socket

- Problema: "socket conectado" no equivale a "usuario online".
- Decisión: mantener badges separados: estado de socket local y presencia de usuario remoto.
- Beneficio: evita falsos positivos de conectividad.

4. Snapshot + eventos incrementales de presencia

- Problema: solo con eventos incrementales algunos usuarios quedan en "sin estado".
- Decisión: inicializar con `/user/queue/presencia/snapshot` y luego reconciliar con `/topic/presencia`.
- Beneficio: contexto inicial consistente al abrir la app.

5. Sugerencias IA contextuales

- Decisión: habilitar sugerencias cuando el último turno es del otro usuario.
- Beneficio: sugerencias más útiles y menor fricción de UX.

## Evidencias de pruebas

### Pruebas unitarias automatizadas

Comando ejecutado:

```bash
npm run test:run
```

Resultado (31-03-2026):

- Test Files: `8 passed (8)`
- Tests: `83 passed (83)`
- Duración total: `7.35s`

Resumen por suite:

- `src/features/auth/utils/__tests__/validation.test.ts`: 32 tests
- `src/http/utils/__tests__/parseApiError.test.ts`: 9 tests
- `src/features/auth/hooks/__tests__/useSignIn.test.ts`: 9 tests
- `src/features/auth/hooks/__tests__/useSignUp.test.ts`: 10 tests
- `src/features/auth/services/__tests__/authService.test.ts`: 6 tests
- `src/features/conversation/services/__tests__/ayudaService.test.ts`: 6 tests
- `src/features/auth/components/__tests__/SignInForm.test.tsx`: 8 tests
- `src/utils/__tests__/DateUtils.test.ts`: 3 tests

### Cobertura funcional validada por pruebas

- Validaciones de formularios (auth)
- Parseo de errores API y errores por campo
- Sanitización de payloads login/register
- Flujo de hooks de autenticación (`loading`, navegación, toasts)
- Comportamiento de servicio IA (`ayudaService`)
- Render y comportamiento del formulario de login

### Pruebas manuales recomendadas

1. WS y presencia

- Abrir dos sesiones (usuarios distintos)
- Verificar snapshot inicial de presencia
- Conectar/desconectar uno y validar evento incremental

2. Chat en tiempo real

- Enviar mensaje desde usuario A y recibir en B
- Confirmar fallback HTTP si WS no está conectado

3. IA contextual

- Verificar que "Sugerir respuesta con IA" se habilita al recibir turno del otro usuario

4. Eliminación de conversación

- Eliminar conversación desde A
- En B verificar reconciliación al recuperar foco o por sync periódico

## Troubleshooting rápido

### Error: `VITE_API_URL no esta configurado`

- Verifica que `.env` exista y tenga `VITE_API_URL`.

### WS no conecta o tarda

- Revisar token en localStorage
- Revisar endpoint backend `/api/ws`
- Revisar conectividad/red y CORS en backend

### IA responde timeout en frontend

- Confirmar que las llamadas IA usan `llmApiClient`
- Ajustar `VITE_LLM_TIMEOUT_MS` según configuración backend
