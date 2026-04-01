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

## Documentación técnica

La arquitectura del proyecto, decisiones de diseño y jerarquía de capas están documentadas en:

- [docs/architecture.md](docs/architecture.md)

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
