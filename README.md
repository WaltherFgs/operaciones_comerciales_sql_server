# 🌎 Sistema de Comercio Exterior (CEP) (Prueba Técnica)

Sistema de gestión para operaciones de **Comercio Exterior**, desarrollado con **.NET 8 (Backend)**, **Angular (Frontend)** y **SQL Server 2022 (Base de datos)**.  
La solución está preparada para ejecutarse en **Docker (recomendado)** o en **modo desarrollo local**.

## 📂 Estructura del Proyecto

```
CEP/
├── backend/                          # Backend .NET 8
│   ├── src/                         # Código fuente del backend
│   │   ├── ComercioExterior.API/    # Controladores y configuración API
│   │   ├── ComercioExterior.Business/ # Lógica de negocio
│   │   ├── ComercioExterior.Data/   # Acceso a datos y repositorios
│   │   └── ComercioExterior.Models/ # Modelos y DTOs
│   ├── ComercioExterior.sln         # Solución de Visual Studio
│   └── Dockerfile                   # Dockerfile para el backend
├── frontend/                        # Frontend Angular
│   ├── src/                        # Código fuente del frontend
│   ├── angular.json                # Configuración Angular
│   ├── package.json                # Dependencias NPM
│   ├── nginx.conf                  # Configuración Nginx
│   └── Dockerfile                  # Dockerfile para el frontend
├── database/                       # Scripts de base de datos
│   └── scripts/                   # Scripts SQL
│       ├── 00-tablas.sql          # Creación de tablaså
│       ├── 01-stored-procedures.sql # Procedimientos almacenados
│       └── 02-datos-prueba.sql    # Datos de prueba
├── docker/                        # Configuraciones Docker
│   ├── docker-compose.yml         # Orquestación de servicios
│   └── .dockerignore              # Archivos ignorados por Docker
└── README.md                      # Esta documentación
```

##  📋 Requisitos Previos

Antes de ejecutar el proyecto, asegúrese de tener instalado:

- Docker Desktop
- MacOs: ```https://desktop.docker.com/mac/main/arm64/Docker.dmg?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-mac-arm64&_gl=1*qrfuly*_ga*MTcxMjU2MjA0Mi4xNzU5NTkzNjgw*_ga_XJWPQMJYHQ*czE3NTk1OTM2NzkkbzEkZzEkdDE3NTk1OTM2ODYkajUzJGwwJGgw```

* Windows: ```https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-win-amd64&_gl=1*ycpdac*_ga*MTcxMjU2MjA0Mi4xNzU5NTkzNjgw*_ga_XJWPQMJYHQ*czE3NTk1OTM2NzkkbzEkZzEkdDE3NTk1OTM3NDQkajU5JGwwJGgw```

Si desea correr el proyecto sin docker, debe tener instalado estas herramientas, igualmente recomiendo que use Docker.

- .NET 8 SDK **(solo si corres en modo local)**

- Node.js 20+ y Angular CLI **(solo si corres en modo local)**

- SQL Server 2022 **(solo si corres en modo local)**

- SQL Server Management Studio (SSMS)
 o cualquier cliente SQL para administrar la BD **(Opcional)**

## 🚀 Cómo Ejecutar

### 🔹 Con Docker (Recomendado)

1. Navegar al directorio docker:
   ```bash
   cd docker
   ```

2. Ejecutar el stack completo - tiempo estimado de montaje (20-30 minutos):
   ```bash
   docker-compose up -d
   ```

3. Acceder a la aplicación:
   - Frontend: http://localhost:8081
   - Backend API: http://localhost:8080
   - Base de datos: localhost:1433

### 🔹 Desarrollo Local

#### Backend Disponible en: http://localhost:8080
```bash
cd backend
dotnet restore
dotnet run --project src/ComercioExterior.API
```

#### Frontend Disponible en: http://localhost:4200
```bash
cd frontend
npm install
npm start
```

## 🧩 Servicios Incluidos

- **Frontend**: Angular con Nginx (Puerto 8081)
- **Backend**: .NET 8 Web API (Puerto 8080)
- **Base de datos**: SQL Server 2022 (Puerto 1433)
- **Proxy reverso**: Nginx configurado para /api/*

## Configuraciones de Entorno

- **Desarrollo**: `frontend/src/environments/environment.ts`
- **Docker**: `frontend/src/environments/environment.docker.ts`
- **Producción**: `frontend/src/environments/environment.prod.ts`

## 📖 Scripts de Base de Datos

Los scripts se encuentran en database/scripts y deben ejecutarse en el siguiente orden:

- **00-tablas.sql**: Creación de tablas
- **01-stored-procedures.sql**: Procedimientos almacenados
- **02-datos-prueba.sql**: Datos iniciales de prueba

## 🤝 Scripts de Base de Datos

cualquier inquietud sobre el uso de este proyecto o sugerencia, no dude en contactarme al correo electrónico: <waltherfgs@gmail.com> 
