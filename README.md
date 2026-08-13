# DGII — Sistema de Gestión de Contribuyentes y Resumen de ITBIS (Prueba Técnica)

[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![Minimal APIs](https://img.shields.io/badge/API-Minimal%20APIs-blue)](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/minimal-apis)
[![CQRS & MediatR](https://img.shields.io/badge/Pattern-CQRS%20%2B%20MediatR-purple)](https://github.com/jbogard/MediatR)
[![Angular 19](https://img.shields.io/badge/Angular-19.0-DD0031?logo=angular)](https://angular.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![NGINX](https://img.shields.io/badge/Web-NGINX%20Alpine-009639?logo=nginx)](https://www.nginx.com/)
[![Docker](https://img.shields.io/badge/Docker-3%20Containers-2496ED?logo=docker)](https://www.docker.com/)
[![Build & Test](https://img.shields.io/badge/Tests-100%25%20Passing-brightgreen)]()

Solución integral de producción completamente **contenerizada con Docker Compose** (PostgreSQL 16, .NET 10 Minimal API y Angular 19 sobre NGINX Alpine) para la **Dirección General de Impuestos Internos (DGII)** de la República Dominicana.

El sistema permite a los directores de la DGII consultar el catálogo de contribuyentes (personas físicas y jurídicas) junto con la suma consolidada del **18% del ITBIS reportado** a través de sus comprobantes fiscales (NCF).

---

## 📋 Tabla de Contenidos

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [Cumplimiento de Especificaciones](#-cumplimiento-de-especificaciones)
- [Arquitectura de Software (Minimal APIs + CQRS & MediatR)](#-arquitectura-de-software-minimal-apis--cqrs--mediatr)
- [Guía de Instalación de Docker](#-guía-de-instalación-de-docker)
- [Guía de Ejecución y Prueba de Casos](#-guía-de-ejecución-y-prueba-de-casos)
- [Solución de Conflictos Comunes en Docker](#-solución-de-conflictos-comunes-en-docker)
- [Ejecución de Pruebas Automatizadas](#-ejecución-de-pruebas-automatizadas)
- [Comandos Útiles de Mantenimiento](#-comandos-útiles-de-mantenimiento)

---

## 🚀 Descripción del Proyecto

El sistema administra las relaciones entre dos entidades principales:

1. **Contribuyentes**: Personas físicas o jurídicas identificadas por su RNC o Cédula (`RncCedula`, `Nombre`, `Tipo`, `Estatus`).
2. **Comprobantes Fiscales (NCF)**: Registros de facturación asociados a un contribuyente (`NCF`, `Monto`, `Itbis18`).

### Regla Principal de Negocio

- El cálculo del ITBIS acumulado (`TotalItbis`) se realiza **dinámicamente en la base de datos (PostgreSQL)** mediante la suma agregada (`COALESCE(SUM(fr.Itbis18), 0)`).
- **No se persiste un campo `TotalItbis` en la tabla de contribuyentes**, garantizando la normalización del modelo relacional.
- Los contribuyentes sin comprobantes asociados retornan un ITBIS acumulado de **`0.00`**.

---

## ✅ Cumplimiento de Especificaciones

| Requisito Solicitado | Estado | Implementación Técnica |
| :--- | :---: | :--- |
| **Backend en .NET Core** | **CUMPLIDO** | Web API moderna basada en **Minimal APIs (.NET 10)**. |
| **Frontend en Framework Moderno** | **CUMPLIDO** | Aplicación web interactiva en **Angular 19** con Standalone Components. |
| **Patrón CQRS & MediatR** | **CUMPLIDO** | Desacoplamiento total de la lógica de aplicación utilizando la librería **MediatR (v14)**. |
| **Clean Architecture (Capas Separadas)** | **CUMPLIDO** | Proyectos desacoplados: `Domain`, `Application`, `Infrastructure`, `Api`, `Web`. |
| **Log de Errores y Excepciones** | **CUMPLIDO** | `ILogger<T>` en cada capa y middleware centralizado (`GlobalExceptionHandlerMiddleware`) que retorna RFC7807 ProblemDetails. |
| **Principios SOLID** | **CUMPLIDO** | Separación estricta de responsabilidades (SRP), inyección de dependencias (DIP), e interfaces segregadas (ISP). |
| **Inyección de Dependencias** | **CUMPLIDO** | Contenedor de IoC en `Program.cs` e inyección mediante constructor / `inject()` en Angular. |
| **Pruebas Unitarias e Integración** | **CUMPLIDO** | 7/7 pruebas automatizadas aprobadas (100% éxito) con xUnit, WebApplicationFactory y EF Core InMemory. |
| **Persistencia Relacional (Extra)** | **CUMPLIDO** | Base de datos relacional **PostgreSQL 16** administrada con EF Core Migrations. |
| **Dockerización Completa (Extra)** | **CUMPLIDO** | **3 Contenedores Orquestados**: PostgreSQL 16, .NET 10 API y Frontend Angular 19 servido por **NGINX Alpine** en el puerto `80`. |

---

## 🏗️ Arquitectura de Software (Minimal APIs + CQRS & MediatR)

### Estructura de Proyectos

```text
d:\Projects\DGIITest\
├── src/
│   ├── DGII.Domain/          # Entidades (Taxpayer, FiscalReceipt), Enums (TaxpayerType, TaxpayerStatus)
│   ├── DGII.Application/     # CQRS Queries & Handlers (MediatR), DTOs & Interfaces de Servicios
│   ├── DGII.Infrastructure/  # DbContext EF Core, Mapeos, Migraciones, PostgreSQL y Seed Data
│   ├── DGII.Api/             # Endpoints Minimal APIs, Middleware & Swagger UI
│   └── DGII.Web/             # Aplicación Frontend Angular 19 (Dockerfile + nginx.conf)
├── tests/
│   ├── DGII.UnitTests/       # Pruebas Unitarias de Servicios y CQRS Handlers
│   └── DGII.IntegrationTests/# Pruebas de Integración HTTP de los Endpoints API
├── Dockerfile                # Multi-stage Dockerfile para .NET 10 API
├── docker-compose.yml        # Orquestación de 3 contenedores (db, api, web)
└── DGII.slnx
```

---

## 🐳 Guía de Instalación de Docker

Para ejecutar el proyecto en contenedores, asegúrate de contar con Docker instalado en tu sistema operativo.

### Instalación en Windows

1. **Descargar Docker Desktop**:
   Descarga el instalador oficial desde [Docker Desktop para Windows](https://www.docker.com/products/docker-desktop/).
2. **Requisitos de Sistema**:
   - Windows 10/11 64-bit Home, Pro, Enterprise o Education.
   - Habilitar la característica **WSL 2 (Windows Subsystem for Linux)** o **Hyper-V**.
3. **Paso de Instalación**:
   - Ejecuta `Docker Desktop Installer.exe`.
   - Asegúrate de marcar la opción **"Use WSL 2 instead of Hyper-V"** durante la instalación.
   - Reinicia el equipo al finalizar la instalación.
4. **Verificación de Instalación**:
   Abre una consola (PowerShell o CMD) y ejecuta:
   ```bash
   docker --version
   docker compose version
   ```

---

## 🧪 Guía de Ejecución y Prueba de Casos

### Caso 1: Despliegue Completo de los 3 Contenedores con Docker Compose

Abre una terminal en el directorio raíz del proyecto (`d:\Projects\DGIITest`) y ejecuta:

```bash
docker compose down
docker compose up --build -d
```

Este comando iniciará:
1. **`dgii_postgres`**: Base de datos PostgreSQL 16 Alpine (puerto `5432`).
2. **`dgii_api`**: Backend .NET 10 Minimal API (puerto `5000` / `8080`).
3. **`dgii_web`**: Frontend Angular 19 servido por **NGINX Alpine** (puerto `80`).

 Una vez ejecutado, abre la aplicación en tu navegador:
👉 **Frontend Web Angular**: [http://localhost](http://localhost) (puerto 80)
👉 **Swagger / OpenAPI**: [http://localhost:5000/swagger](http://localhost:5000/swagger)

---

### Caso 2: Probar Endpoint Principal de Resumen ITBIS (`GET /api/contribuyentes/resumen-itbis`)

```bash
curl -X GET "http://localhost:5000/api/contribuyentes/resumen-itbis"
```

---

### Caso 3: Verificar Cálculo Específico de ITBIS ($216.00 para RNC `98754321012`)

El contribuyente **JUAN PEREZ (`98754321012`)** posee 2 comprobantes registrados en la semilla:
- Comprobante 1 (`E310000000001`): Monto $200.00 | ITBIS 18% = **$36.00**
- Comprobante 2 (`E310000000002`): Monto $1,000.00 | ITBIS 18% = **$180.00**

**Cálculo Total**: $36.00 + $180.00 = **$216.00**.

---

### Caso 4: Probar la Aplicación Web Contenerizada (Dashboard e Interacción Modal)

1. Abre en tu navegador:
   👉 [http://localhost](http://localhost)

2. **Prueba Interactiva de Selección**:
   - En la tabla de contribuyentes, haz clic en la fila de **JUAN PEREZ (`98754321012`)** o en el botón **"Ver Comprobantes"**.
   - Se desplegará la **modal de detalle** mostrando sus 2 comprobantes fiscales y la tarjeta de resumen indicando la suma acumulada: **`RD$216.00`**.

---

## 🛠️ Solución de Conflictos Comunes en Docker

Si al ejecutar `docker compose up` recibes un mensaje indicando que el nombre del contenedor ya está en uso (*Conflict. The container name "/dgii_postgres" is already in use*):

1. **Detener y remover los contenedores existentes**:
   ```bash
   docker compose down
   ```

2. **Si el contenedor sigue persistiendo en segundo plano, forzar eliminación**:
   ```bash
   docker rm -f dgii_postgres dgii_api dgii_web
   ```

3. **Volver a construir y desplegar**:
   ```bash
   docker compose up --build -d
   ```

---

## 🚦 Ejecución de Pruebas Automatizadas

```bash
dotnet test
```

**Resultado Esperado**:
```text
Passed! - Failed: 0, Passed: 4, Skipped: 0, Total: 4 — DGII.UnitTests.dll (net10.0)
Passed! - Failed: 0, Passed: 3, Skipped: 0, Total: 3 — DGII.IntegrationTests.dll (net10.0)

Total: 7 / 7 Pruebas Aprobadas (100% éxito)
```

---

## ⚙️ Comandos Útiles de Mantenimiento

- **Ver logs en vivo de todos los contenedores**:
  ```bash
  docker compose logs -f
  ```

- **Reiniciar contenedores y resetear base de datos**:
  ```bash
  docker compose down -v
  docker compose up --build -d
  ```

- **Detener contenedores**:
  ```bash
  docker compose down
  ```
