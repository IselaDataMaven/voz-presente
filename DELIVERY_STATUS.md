# DELIVERY_STATUS — VOZ PRESENTE (actualizado 2026-12-12)

**Estado: MVP de frontend compilado, probado y con demo ejecutable verificada. Backend, infraestructura AWS, documentación completa e integración Groq/LSM-IA NO están hechos todavía.**

## Implementado (verificado)
Frontend React + TypeScript + Vite modular (`frontend/src/`), refactorizado desde el `App.tsx` monolítico de Figma Make:
- 15 pantallas con rutas por hash, título y foco accesibles; navegación completa entre "Mi comunicación" y "Estoy recibiendo atención".
- Temas claro / oscuro / baja estimulación / sistema, aplicados a `<html>`; texto Normal/Grande/Muy grande (rem), contraste alto, botones grandes, interfaz simple, movimiento reducido. Preferencias persistidas en localStorage (solo ajustes, nunca mensajes).
- Biblioteca de mensajes con filtro real por 6 categorías; compositor; síntesis de voz (Web Speech: reproducir, pausar, continuar, detener, velocidad); 17 pictogramas en 5 categorías; mapa corporal frontal/posterior con lateralidad corregida e intensidad 1–5.
- Atención: "Necesito ayuda", 7 mensajes principales, Sí/No/No lo sé/Espera, "Más mensajes", vista ampliada (foco atrapado, Esc), recepción **simulada** con estados preparado/mostrado/recepción local (sin mensaje inventado).
- Módulo LSM: catálogo con vocabulario *pendiente* (sin señas ni traducciones), regla `isResourceAvailable`, reproductor para material validado, estado "no disponible". Contratos de cámara LSM (Fase 2) solo como interfaces, cámara desactivada.
- Simplificación opcional (cliente): consentimiento, original vs. propuesta; aparece "no disponible" sin servicio.
- PWA: manifest, iconos, Service Worker generado en build (precaché de 17 archivos, actualización controlada), avisos offline/actualización.
- Inter se sirve localmente (sin Google Fonts).

## Correcciones sobre el export de Figma
Tamaño de texto que no escalaba; fuentes <12 px subidas a 12 px; indicador de selección ambiguo en Preferencias; contador de caracteres con posición fija; lateralidad invertida del mapa corporal; recepción mostraba un mensaje por defecto inventado; filtros de biblioteca inertes; botones de tema sin etiqueta; `<main>` anidados; contrastes insuficientes (`.panel-index`, banner de simulación, texto del panel de bienvenida).

## Pruebas ejecutadas realmente
| Prueba | Resultado |
|---|---|
| `npm install` | Pasó |
| `npx tsc --noEmit` | Pasó |
| `npm run build` (typecheck + vite build + generación de sw.js + `verify-dist`) | Pasó |
| Vitest: 52 pruebas (lógica, rutas, preferencias, LSM, cámara, cliente API, mapa corporal, flujos de componentes) | 52/52 pasaron |
| Playwright en Chrome, 11 pruebas: sin desbordamiento horizontal en 15 rutas a 1440/768/390 px; axe WCAG 2.2 A/AA en 15 rutas × 3 temas; cambio y persistencia de temas; texto grande realmente escala; flujo de atención en móvil; la app nunca pide cámara/micrófono; **offline** tras primera carga | 11/11 pasaron |
| Demo empaquetada (`serve.mjs`) en Chrome: carga, Service Worker, offline, vista ampliada, 0 errores de consola | Pasó |

Fallos iniciales corregidos durante la sesión: axe (contrastes reales y lecturas a mitad de transición), y offline (el SW no coincidía por `Vary`; se usa `ignoreVary`).
Notas: `.choice-number` (numeral decorativo `aria-hidden`) se excluye de axe por ser decoración pura. No se probó voz real (depende del navegador) ni lectores de pantalla reales, ni iOS/Android/Safari/Firefox.

## NO implementado / pendiente
- Backend Python (FastAPI/Lambda), `GET /health`, `POST /messages/simplify`, `infrastructure/` (SAM), `amplify.yml`.
- Documentación `docs/*.md` (arquitectura, AWS, privacidad, LSM_ROADMAP, etc.), README, `.env` del backend.
- **Prompt de evolución Groq + asistente conversacional + reconocimiento experimental LSM (`/api/assistant/chat`, módulos assistant/lsm_recognition/providers/groq, GROQ_INTEGRATION.md, LSM_RECOGNITION_ROADMAP.md, PRIVACY_AND_CONSENT.md)**: no iniciado. Pendiente por orden acordado (primero estabilizar MVP).
- Referencias móviles de Figma: no venían en los archivos; el diseño móvil se basa en el CSS responsive existente y se validó con capturas a 390 px (`frontend/e2e/screenshots/`).
- Recursos LSM validados (videos, subtítulos): ninguno; por diseño.

## Archivos modificados / creados
Todo `frontend/` (src/, public/, scripts/, e2e/, config) es nuevo o reescrito; `frontend/src/styles/index.css` = CSS de Figma transformado + extensiones. Originales conservados en `figma-source/` y `docs/initial-state/`. `demo-tools/` contiene el servidor y scripts de la demo.

## Ejecutar localmente (PowerShell, Node 20+)
```
cd VOZ_PRESENTE\frontend
npm install
npm run dev            # http://localhost:5173
npm test               # Vitest
npm run build          # build de producción + verificación
npm run preview        # http://localhost:4173
npx playwright test    # e2e (requiere Chrome instalado y build previo)
```
Demo sin instalar nada (solo Node 18+): descomprime `VOZ_PRESENTE_DEMO.zip`, `cd VOZ_PRESENTE_DEMO`, `node serve.mjs`, abre http://localhost:4173.

## Limitaciones
Sin backend ni IA; sin traducción LSM (ni la habrá sin dataset, modelo y validación comunitaria); recepción hospitalaria es simulación local; despliegue AWS no realizado ni probado.

## Actualización 2026-12-12 (hackathon AWS)
- **Backend** (`backend/src/app.py`, Lambda): `/health`, `/messages/simplify` (Bedrock), `/speech/synthesize` (Polly es-MX), `/transcribe/presign` (Transcribe Streaming). 9/9 pruebas pytest con clientes simulados.
- **Infraestructura**: `infrastructure/template.yaml` (SAM, HTTP API con throttling y CORS) y `amplify.yml`. Guía: `docs/DEPLOY_AWS.md`.
- **Frontend**: pantalla "Subtítulos en vivo" (`#/subtitulos-en-vivo`) con consentimiento previo, Amazon Transcribe por WebSocket y respaldo con reconocimiento del navegador. Codec event-stream con 7 pruebas. Vitest 59/59, typecheck y build OK.
- **NO verificado**: despliegue real en AWS (no hay acceso desde aquí), Transcribe/Polly/Bedrock contra servicios reales, e2e/axe de la nueva pantalla (sin Chrome en este entorno), móviles reales.
- Seguimiento de manos (MediaPipe): no incluido en este zip; reconocimiento de LSM sigue sin existir.

## Actualización: cámara y gestos a voz (LSM → página "Lengua de Señas Mexicana")
- Botón **Activar cámara para comunicación LSM** → consentimiento de privacidad → cámara + seguimiento de manos (MediaPipe, 100 % local) → botón **Apagar cámara** (detiene todas las pistas, el modelo y el bucle).
- Gestos UNIVERSALES (no LSM): pulgar arriba = "Sí", pulgar abajo = "No", palma abierta = "Espera, por favor". Son una *propuesta*: la persona pulsa "Decir en voz alta" o "Descartar".
- Privacidad: sin grabación, sin envío de imágenes ni puntos a servidores, sin almacenamiento. Motor WASM servido desde el propio dominio (`scripts/copy-mediapipe.mjs`).
- **REQUIERE** colocar `frontend/public/models/hand_landmarker.task` (ver README en esa carpeta). Sin él, la cámara funciona y el seguimiento aparece como "no disponible".
- Pruebas: Vitest 72/72 (gestos, estabilizador, flujo del panel). NO probado con una cámara ni manos reales, ni en navegador real (sin Chrome en este entorno).
- Reconocimiento de LSM real: NO existe (requiere dataset, modelo y validación con la comunidad Sorda).
