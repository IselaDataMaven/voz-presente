# VOZ PRESENTE

\<p align="center"> \<strong>Tu voz no tiene que sonar para ser escuchada.\</strong> \</p>

\<p align="center"> Comunicación accesible para personas Sordas y personas con barreras de comunicación en hospitales y servicios de salud. \</p>

\<p align="center"> \<a href="[https://voz-presente.amplify.app/](https://voz-presente.amplify.app/)">🚀 PROBAR APLICACIÓN\</a> · \<a href="[https://vimeo.com/1255060648/079dc9f138](https://vimeo.com/1255060648/079dc9f138)">🎥 VER DEMOSTRACIÓN\</a> · \<a href="[https://github.com/IselaDataMaven/voz-presente](https://github.com/IselaDataMaven/voz-presente)">💻 CÓDIGO FUENTE\</a> \</p>

---

## 🎥 Demo funcional

**VOZ PRESENTE — Hackathon Código Facilito × AWS 2026**

[Ver demostración completa en Vimeo](https://vimeo.com/1255060648/079dc9f138)

---

## 🏗️ Arquitectura

```mermaid
flowchart TB
    subgraph CLIENTE["📱 Experiencia del usuario"]
        U["Persona / Personal de salud"]
        PWA["React + TypeScript + PWA"]
        MP["MediaPipe<br/>Procesamiento local de manos"]
        U --> PWA
        PWA --> MP
    end

    subgraph AWS["☁️ AWS Cloud"]
        AMP["AWS Amplify<br/>Hosting"]
        API["Amazon API Gateway"]
        L["AWS Lambda<br/>Python 3.12"]
        BR["Amazon Bedrock<br/>Lenguaje claro"]
        PO["Amazon Polly<br/>Voz es-MX"]
        TR["Amazon Transcribe<br/>Streaming"]

        API --> L
        L --> BR
        L --> PO
        L --> TR
    end

    PWA --> AMP
    PWA <-->|HTTPS| API
    PWA <-->|Audio y texto en tiempo real| TR
    PWA -.->|Gestos procesados localmente| MP

    style CLIENTE fill:#17152c,stroke:#9b7ede,color:#ffffff
    style AWS fill:#182b3d,stroke:#55b8d9,color:#ffffff
```

La arquitectura sigue un enfoque _serverless_: no requiere administrar servidores y permite escalar los componentes según su utilización.

El procesamiento de gestos se realiza localmente en el dispositivo. El audio se transmite directamente desde el navegador a Transcribe mediante una URL firmada generada por Lambda.

---

**Demo en vivo:** [https://voz-presente.amplify.app/](https://voz-presente.amplify.app/)

**Video:** [https://vimeo.com/1255060648/079dc9f138](https://vimeo.com/1255060648/079dc9f138)

**Repositorio:** [https://github.com/IselaDataMaven/voz-presente](https://github.com/IselaDataMaven/voz-presente)
