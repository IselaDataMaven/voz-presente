# VOZ PRESENTE

**Comunicación accesible para personas Sordas y con barreras de comunicación en hospitales y servicios de salud.**
Web y celular (PWA instalable, funciona sin conexión) · Hackathon Código Facilito × AWS 2026

🔗 **Demo en línea:**

# VOZ PRESENTE

Aplicación de accesibilidad y comunicación asistida.

🚀 **Demo en vivo:** https://voz-presente.amplify.app/

☁️ **Despliegue:** AWS Amplify

💻 **Repositorio:** https://github.com/IselaDataMaven/voz-presente

· 🎥 **Video:** https://vimeo.com/1255060648/079dc9f138

## El problema

En urgencias y consultas, una persona Sorda que usa Lengua de Señas Mexicana (LSM) muchas veces no puede decir qué le duele ni entender al médico, y casi nunca hay intérprete disponible. El resultado: diagnósticos tardíos, consentimientos sin entender y miedo.

## La solución

Una app que funciona en cualquier teléfono o navegador, sin instalar nada ni crear cuenta, y que cubre **los dos sentidos** de la conversación:

| Dirección                   | Función                                                                               | AWS                                      |
| --------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------- |
| Personal de salud → persona | **Subtítulos en vivo**: lo que dice el médico aparece como texto grande               | Amazon Transcribe Streaming              |
| Persona → personal de salud | **Mensajes rápidos, mapa de dolor y pictogramas** leídos en voz natural (es-MX)       | Amazon Polly                             |
| Persona → personal de salud | **Gestos a voz** con la cámara: pulgar arriba "Sí", pulgar abajo "No", palma "Espera" | Polly + análisis 100 % en el dispositivo |
| Ambos                       | **Lenguaje claro**: reescribe indicaciones médicas complejas en frases simples        | Amazon Bedrock                           |

## Arquitectura

```mermaid
flowchart LR
  U[Persona / Personal de salud<br/>PWA en navegador o celular] -->|HTTPS| AMP[AWS Amplify Hosting<br/>frontend React + PWA]
  U -->|API HTTPS| APIGW[Amazon API Gateway<br/>HTTP API + throttling + CORS]
  APIGW --> L[AWS Lambda<br/>Python 3.12]
  L -->|Converse| BR[Amazon Bedrock<br/>lenguaje claro]
  L -->|SynthesizeSpeech| PO[Amazon Polly<br/>voz es-MX neural]
  L -->|URL WebSocket firmada SigV4| U
  U <-->|audio PCM / texto en tiempo real| TR[Amazon Transcribe Streaming]
  U -.->|MediaPipe en el navegador<br/>el video NUNCA sale del dispositivo| U
```

Todo es _serverless_: no hay servidores que mantener y el costo es por uso (centavos durante la demo).
El audio va **directo del navegador a Transcribe** con una URL firmada de 5 minutos que genera la Lambda; la Lambda no ve el audio.

## Privacidad por diseño

- La cámara solo se enciende tras una acción explícita y un aviso de consentimiento; hay un botón visible para apagarla.
- El seguimiento de manos (MediaPipe, Apache-2.0) corre **en el dispositivo**. **No se graba, no se guarda y no se envía video, imágenes ni puntos de las manos.** No se almacenan datos biométricos.
- El texto y el audio no se guardan ni se registran en logs (ver `backend/src/app.py`).
- Los gestos solo generan una _propuesta_: la persona decide si se dice en voz alta.

## Alcance honesto

- **No traduce Lengua de Señas Mexicana.** Los gestos a voz son tres gestos universales y la pantalla lo dice. El reconocimiento real de LSM requiere datos, modelos y validación con la comunidad Sorda; está en la hoja de ruta (`docs/`).
- Los videos de LSM del catálogo solo se publican si están validados por personas calificadas; hoy no hay ninguno y la app lo indica.
- No es un dispositivo médico ni sustituye a un intérprete certificado.

## Ejecutar en local

```bash
cd frontend
npm install
# descarga el modelo de manos (ver frontend/public/models/README.md)
npm run dev          # http://localhost:5173
```

Con API (opcional): `echo VITE_API_BASE_URL=<ApiUrl> > .env.local`

## Desplegar en AWS

Ver [`docs/DEPLOY_AWS.md`](docs/DEPLOY_AWS.md) (SAM para el backend, Amplify para el frontend).

## Pruebas

- Frontend: `cd frontend && npm test` (Vitest) · `npm run build && npx playwright test` (e2e, requiere Chrome)
- Backend: `cd backend && pip install boto3 pytest && pytest`

## Estructura

`frontend/` React + Vite + PWA · `backend/` Lambda (Python) · `infrastructure/` plantilla SAM · `docs/` guías

## Créditos y licencias

MediaPipe Tasks Vision y modelo Hand Landmarker © Google, Apache-2.0.
