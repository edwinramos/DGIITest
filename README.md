# DGII — Sistema de Gestión de Contribuyentes y Resumen de ITBIS (Prueba Técnica)

[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![CQRS & MediatR](https://img.shields.io/badge/Pattern-CQRS%20%2B%20MediatR-purple)](https://github.com/jbogard/MediatR)
[![Angular 19](https://img.shields.io/badge/Angular-19.0-DD0031?logo=angular)](https://angular.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?logo=docker)](https://www.docker.com/)
[![Build & Test](https://img.shields.io/badge/Tests-100%25%20Passing-brightgreen)]()

Solución integral de producción desarrollada bajo **Clean Architecture**, **Patrón CQRS con MediatR**, **.NET 10** y **Angular 19** para la **Dirección General de Impuestos Internos (DGII)** de la República Dominicana.

El sistema permite a los directores de la DGII consultar el catálogo de contribuyentes (personas físicas y jurídicas) junto con la suma consolidada del **18% del ITBIS reportado** a través de sus comprobantes fiscales (NCF).

---

## 📋 Tabla de Contenidos

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [Cumplimiento de Especificaciones](#-cumplimiento-de-especificaciones)
- [Arquitectura de Software (Clean Architecture + CQRS & MediatR)](#-arquitectura-de-software-clean-architecture--cqrs--mediatr)
- [Guía de Instalación de Docker](#-guía-de-instalación-de-docker)
- [Guía de Ejecución y Prueba de Casos](#-guía-de-ejecución-y-prueba-de-casos)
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
| **Backend en .NET Core** | **CUMPLIDO** | ASP.NET Core Web API en **.NET 10**. |
| **Frontend en Framework Moderno** | **CUMPLIDO** | Aplicación web interactiva en **Angular 19** con Standalone Components. |
| **Patrón CQRS & MediatR** | **CUMPLIDO** | Desacoplamiento total de la lógica de aplicación utilizando la librería **MediatR (v14)**. |
| **Uso de Librerías de Terceros** | **CUMPLIDO** | MediatR 14, EF Core 10, Npgsql PostgreSQL, Swashbuckle OpenAPI, xUnit, Moq, FluentAssertions. |
| **Clean Architecture (Capas Separadas)** | **CUMPLIDO** | Proyectos desacoplados: `Domain`, `Application`, `Infrastructure`, `Api`, `Web`. |
| **Log de Errores y Excepciones** | **CUMPLIDO** | `ILogger<T>` en cada capa y middleware centralizado (`GlobalExceptionHandlerMiddleware`) que retorna RFC7807 ProblemDetails. |
| **Principios SOLID** | **CUMPLIDO** | Separación estricta de responsabilidades (SRP), inyección de dependencias (DIP), e interfaces segregadas (ISP). |
| **Inyección de Dependencias** | **CUMPLIDO** | Contenedor de IoC en `Program.cs` e inyección mediante constructor / `inject()` en Angular. |
| **Pruebas Unitarias e Integración** | **CUMPLIDO** | 7/7 pruebas automatizadas aprobadas (100% éxito) con xUnit, WebApplicationFactory y EF Core InMemory. |
| **Persistencia Relacional (Extra)** | **CUMPLIDO** | Base de datos relacional **PostgreSQL 16** administrada con EF Core Migrations. |
| **Dockerización (Extra)** | **CUMPLIDO** | `Dockerfile` multi-etapa y `docker-compose.yml` listos para entorno de producción. |

---

## 🏗️ Arquitectura de Software (Clean Architecture + CQRS & MediatR)

### Estructura de Proyectos

```text
d:\Projects\DGIITest\
├── src/
│   ├── DGII.Domain/          # Entidades (Taxpayer, FiscalReceipt), Enums (TaxpayerType, TaxpayerStatus)
│   ├── DGII.Application/     # CQRS Queries & Handlers (MediatR), DTOs & Interfaces de Servicios
│   ├── DGII.Infrastructure/  # DbContext EF Core, Mapeos, Migraciones, PostgreSQL y Seed Data
│   ├── DGII.Api/             # Controladores REST delgados con IMediator, Middleware de Excepciones y Swagger UI
│   └── DGII.Web/             # Aplicación Frontend Angular 19 (Dashboard de Directores)
├── tests/
│   ├── DGII.UnitTests/       # Pruebas Unitarias de Servicios y CQRS Handlers
│   └── DGII.IntegrationTests/# Pruebas de Integración HTTP de los Endpoints API
├── Dockerfile
├── docker-compose.yml
└── DGII.slnx
```

### Flujo de Ejecución CQRS con MediatR

```text
[Cliente HTTP / Frontend Angular]
              │
              ▼
    [ContribuyentesController] ──(Injecta IMediator)
              │
              ▼ (envía GetTaxpayerItbisSummaryQuery)
     [MediatR Mediator Pipeline]
              │
              ▼
 [GetTaxpayerItbisSummaryQueryHandler] ──(Ejecuta consulta LINQ agregada en PostgreSQL)
              │
              ▼
   [Respuesta TaxpayerItbisSummaryDto]
```

### Ejemplo de Controlador Delgado (*Thin Controller*)

```csharp
[ApiController]
[Route("api/contribuyentes")]
public class ContribuyentesController : ControllerBase
{
    private readonly IMediator _mediator;

    public ContribuyentesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("resumen-itbis")]
    public async Task<ActionResult<IEnumerable<TaxpayerItbisSummaryDto>>> GetTaxpayerItbisSummary(CancellationToken cancellationToken)
    {
        var summary = await _mediator.Send(new GetTaxpayerItbisSummaryQuery(), cancellationToken);
        return Ok(summary);
    }
}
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

### Instalación en macOS

1. Descarga el instalador desde [Docker Desktop para Mac](https://www.docker.com/products/docker-desktop/).
2. Arrastra la aplicación Docker a la carpeta `Applications`.
3. Abre Docker Desktop y completa el asistente inicial.

### Instalación en Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

---

## 🧪 Guía de Ejecución y Prueba de Casos

### Caso 1: Despliegue Completo con Docker Compose

Abre una terminal en el directorio raíz del proyecto (`d:\Projects\DGIITest`) y ejecuta:

```bash
docker compose up --build -d
```

---

### Caso 2: Probar Endpoint Principal de Resumen ITBIS (`GET /api/contribuyentes/resumen-itbis`)

```bash
curl -X GET "http://localhost:5000/api/contribuyentes/resumen-itbis"
```

**Respuesta JSON esperada**:

```json
[
  {
    "rncCedula": "98754321012",
    "nombre": "JUAN PEREZ",
    "tipo": "PERSONA_FISICA",
    "estatus": "ACTIVO",
    "totalItbis": 216.00
  },
  {
    "rncCedula": "123456789",
    "nombre": "FARMACIA CENTRAL SRL",
    "tipo": "PERSONA_JURIDICA",
    "estatus": "INACTIVO",
    "totalItbis": 540.00
  },
  {
    "rncCedula": "101001111",
    "nombre": "CONSTRUCTORA DOMINICANA SA",
    "tipo": "PERSONA_JURIDICA",
    "estatus": "ACTIVO",
    "totalItbis": 11700.00
  },
  {
    "rncCedula": "40212345678",
    "nombre": "MARIA RODRIGUEZ",
    "tipo": "PERSONA_FISICA",
    "estatus": "ACTIVO",
    "totalItbis": 0.00
  },
  {
    "rncCedula": "130998877",
    "nombre": "SUPERMERCADO TROPICAL SRL",
    "tipo": "PERSONA_JURIDICA",
    "estatus": "ACTIVO",
    "totalItbis": 1350.00
  }
]
```

---

### Caso 3: Verificar Cálculo Específico de ITBIS ($216.00 para RNC `98754321012`)

El contribuyente **JUAN PEREZ (`98754321012`)** posee 2 comprobantes registrados en la semilla:
- Comprobante 1 (`E310000000001`): Monto $200.00 | ITBIS 18% = **$36.00**
- Comprobante 2 (`E310000000002`): Monto $1,000.00 | ITBIS 18% = **$180.00**

**Cálculo Total**: $36.00 + $180.00 = **$216.00**.

---

### Caso 4: Verificar Contribuyente Sin Comprobantes ($0.00 para RNC `40212345678`)

La contribuyente **MARIA RODRIGUEZ (`40212345678`)** no registra comprobantes fiscales.
El sistema retorna correctamente: **`totalItbis: 0.00`**.

---

### Caso 5: Exploración con Swagger / OpenAPI UI

Abre en tu navegador:
👉 [http://localhost:5000/swagger](http://localhost:5000/swagger)

---

### Caso 6: Probar la Aplicación Web en Angular (Dashboard e Interacción Modal)

1. En una terminal, navega al proyecto web e inicia el servidor de desarrollo:
   ```bash
   cd src/DGII.Web
   npm install
   npm start
   ```
2. Abre en tu navegador:
   👉 [http://localhost:4200](http://localhost:4200)

3. **Prueba Interactiva de Selección**:
   - En la tabla de contribuyentes, haz clic en la fila de **JUAN PEREZ (`98754321012`)** o en el botón **"Ver Comprobantes"**.
   - Se desplegará la **modal de detalle** mostrando sus 2 comprobantes fiscales y la tarjeta de resumen indicando la suma acumulada: **`RD$216.00`**.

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

- **Ver logs en vivo de la API en Docker**:
  ```bash
  docker compose logs -f api
  ```

- **Reiniciar contenedores y limpiar base de datos**:
  ```bash
  docker compose down -v
  docker compose up --build -d
  ```

- **Detener contenedores**:
  ```bash
  docker compose down
  ```
