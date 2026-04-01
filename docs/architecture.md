# Arquitectura y Decisiones Técnicas

Documento técnico del proyecto **Chatty App** (Frontend).

---

## Estructura por features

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

---

## Comunicación con el backend

### HTTP

- Cliente general (`apiClient`) con timeout corto (10s)
- Cliente dedicado para IA (`llmApiClient`) con timeout alto (250s)

### WebSocket STOMP

- Handshake: `/api/ws`
- Envío: `/app/conversacion/{id}/mensaje`
- Mensajes por usuario: `/user/queue/conversacion/{id}/mensajes`
- Eventos de conversación: `/user/queue/conversacion/{id}/eventos`
- Presencia incremental: `/topic/presencia`
- Presencia snapshot inicial: `/user/queue/presencia/snapshot`

---

## Decisiones técnicas clave

### 1. Cliente HTTP separado para IA

- **Problema:** los endpoints IA pueden tardar mucho más que el resto.
- **Decisión:** aislar el timeout largo en `llmApiClient`.
- **Beneficio:** no degradar el comportamiento del resto de requests.

### 2. Reconexión WS exponencial

- **Decisión:** usar `ReconnectionTimeMode.EXPONENTIAL` con delay inicial y tope configurables vía variables de entorno.
- **Beneficio:** menos presión constante sobre cliente/servidor durante caídas sostenidas.

### 3. Presencia de usuario desacoplada del estado socket

- **Problema:** "socket conectado" no equivale a "usuario online".
- **Decisión:** mantener dos badges independientes: estado del socket local y presencia de usuario remoto.
- **Beneficio:** evita falsos positivos de conectividad y confusión de UX.

### 4. Snapshot + eventos incrementales de presencia

- **Problema:** con solo eventos incrementales, algunos usuarios quedan en "sin estado" al iniciar la app.
- **Decisión:** inicializar el mapa de presencia con `/user/queue/presencia/snapshot` y luego reconciliar con `/topic/presencia` para cambios en vivo.
- **Beneficio:** contexto inicial consistente al abrir o recargar la aplicación.

### 5. Flag `presenceSnapshotReceived` para evitar falsos "offline"

- **Problema:** un timer de bootstrap marcaba la presencia como inicializada antes de que llegara el snapshot real, causando que usuarios activos aparecieran como offline.
- **Decisión:** `hasPresenceInitialized()` retorna `presenceSnapshotReceived`, que solo se activa al recibir el snapshot del servidor.
- **Beneficio:** ningún usuario queda marcado como offline hasta confirmar el estado real.

### 6. Flag `isRealtimeReady` para evitar race condition en el primer mensaje

- **Problema:** al abrir un chat por primera vez, el mensaje podía enviarse antes de que la suscripción WS estuviera confirmada, causando que no apareciera el mensaje recibido.
- **Decisión:** `handleSend` requiere tanto `isConnected()` como `isRealtimeReady` para usar WS; de lo contrario, hace fallback a REST.
- **Beneficio:** garantiza que el primer mensaje de cada sesión de chat se procese correctamente.

### 7. Consistencia de conversaciones vía eventos WS

- **Problema:** eliminar una conversación desde un usuario no se reflejaba en el otro en tiempo real.
- **Decisión:** suscribirse a `/user/queue/conversacion/{id}/eventos` y manejar los tipos `CONVERSATION_DELETED`, `MESSAGE_CREATED`, `MESSAGE_UPDATED`, `MESSAGE_DELETED` y `CONVERSATION_UPDATED`.
- **Beneficio:** consistencia eventual garantizada sin necesidad de polling periódico.

### 8. Sugerencias IA contextuales

- **Decisión:** habilitar el botón de sugerencias solo cuando el último turno del chat es del otro usuario.
- **Beneficio:** sugerencias más útiles y menor fricción de UX al evitar solicitudes redundantes.

---

## Jerarquía de z-index

| Capa               | Valor  | Elemento                         |
|--------------------|--------|----------------------------------|
| Chat options menu  | z-40   | Menú de 3 puntos en header chat  |
| Header global      | z-60   | `<Header>` de la app             |
| User dropdown      | z-80   | Menú desplegable de usuario      |
| Modal              | z-90   | Modal de resumen IA y otros      |
