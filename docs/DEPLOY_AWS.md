# Desplegar VOZ PRESENTE en AWS (≈ 20 min)

Requisitos: cuenta AWS, AWS CLI configurado (`aws configure`), AWS SAM CLI, Node 20+.
Región recomendada: **us-east-1** (Transcribe Streaming, Polly neural y Bedrock disponibles).

## 1. Bedrock (solo una vez)
Consola AWS → Amazon Bedrock → *Model access* → habilita un modelo de texto (p. ej. **Amazon Nova Lite**).
Anota su ID o perfil de inferencia (ej. `us.amazon.nova-lite-v1:0`). Si lo dejas vacío, la simplificación
aparece como "no disponible" y todo lo demás funciona.

## 2. Backend
```
cd infrastructure
sam build --template-file template.yaml
sam deploy --guided --parameter-overrides BedrockModelId=us.amazon.nova-lite-v1:0
```
Al terminar, copia `ApiUrl` de los Outputs. Prueba: `curl <ApiUrl>/health`

## 3. Frontend (Amplify Hosting)
Consola → AWS Amplify → Host web app → conecta tu repositorio (usa `amplify.yml` de la raíz).
Variable de entorno: `VITE_API_BASE_URL=<ApiUrl>`. Luego vuelve a desplegar `sam deploy` con
`AllowedOrigin=https://<tu-app>.amplifyapp.com` para cerrar CORS.

## 4. Local
```
cd frontend && echo VITE_API_BASE_URL=<ApiUrl> > .env.local && npm run dev
```
El micrófono solo funciona en `https://` o `localhost`.

## Pruebas
- Backend: `cd backend && pip install boto3 pytest && pytest`
- Frontend: `npm test` · e2e (necesita Chrome): `npm run build && npx playwright test`
