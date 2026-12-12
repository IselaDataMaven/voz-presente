# VOZ PRESENTE — Demo local

Requisito: Node.js 18 o superior. No necesita `npm install` ni conexión a Internet.

PowerShell:
```
cd VOZ_PRESENTE_DEMO
node serve.mjs
```
Abre http://localhost:4173 (o ejecuta `.\INICIAR_DEMO.ps1`; si PowerShell bloquea scripts, usa `node serve.mjs`).

- Las dos secciones, temas claro/oscuro/baja estimulación y funciones esenciales operan localmente.
- Tras la primera carga, las funciones esenciales funcionan sin Internet (Service Worker; funciona en localhost).
- Recursos LSM: sin videos validados todavía; se muestra el estado "no disponible".
- La simplificación de texto (IA) no está disponible en esta demo (no hay backend).
- Los mensajes nunca se guardan; solo preferencias de accesibilidad en este navegador.
