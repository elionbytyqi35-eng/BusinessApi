# BusinessApi

A REST API for managing customers and their invoices, built with ASP.NET Core 8, Entity Framework Core and SQL Server, with an Angular frontend.

## Features

- CRUD endpoints for **customers** and **invoices**
- One-to-many relationship: each invoice belongs to a customer (enforced by a foreign key)
- Request validation with data annotations, errors returned as RFC 9110 problem details
- DTOs separate the API contract from the database models
- Service layer between controllers and `DbContext`
- EF Core code-first migrations
- Swagger UI for exploring the API

## Tech stack

| | |
|---|---|
| Framework | ASP.NET Core 8 (Web API, controllers) |
| ORM | Entity Framework Core 8 |
| Database | SQL Server (Azure SQL Edge in Docker for local development) |
| Docs | Swashbuckle / Swagger UI |
| Frontend | Angular 22 (standalone components, signals) |

## Getting started

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Docker](https://www.docker.com/products/docker-desktop/)
- EF Core CLI: `dotnet tool install --global dotnet-ef`

### 1. Start the database

```bash
docker compose up -d
```

This starts SQL Server on `localhost:1433`. The password in `docker-compose.yml` and `appsettings.Development.json` is for local development only.

### 2. Create the database schema

```bash
cd BusinessApi.Api
dotnet ef database update
```

### 3. Run the API

```bash
dotnet run --launch-profile http
```

Open Swagger UI at **http://localhost:5217/swagger**.

### 4. Run the Angular frontend (optional)

Requires [Node.js](https://nodejs.org/) 22 or newer. With the API running:

```bash
cd BusinessApi.Web
npm install
npm start
```

Open **http://localhost:4200**. The dev server proxies `/api` to the API on port 5217.

You can also send the requests in [`BusinessApi.Api/BusinessApi.Api.http`](BusinessApi.Api/BusinessApi.Api.http) directly from VS Code (REST Client extension), Visual Studio or Rider.

## Endpoints

### Customers

| Method | Route | Description |
|---|---|---|
| GET | `/api/customers` | List all customers |
| GET | `/api/customers/{id}` | Get a customer |
| GET | `/api/customers/{id}/invoices` | List a customer's invoices |
| POST | `/api/customers` | Create a customer |
| PUT | `/api/customers/{id}` | Update a customer |
| DELETE | `/api/customers/{id}` | Delete a customer (`409 Conflict` if it still has invoices) |

### Invoices

| Method | Route | Description |
|---|---|---|
| GET | `/api/invoices?customerId={id}` | List invoices, optionally filtered by customer |
| GET | `/api/invoices/{id}` | Get an invoice |
| POST | `/api/invoices` | Create an invoice (`400` if the customer does not exist) |
| PUT | `/api/invoices/{id}` | Update an invoice's amount |
| DELETE | `/api/invoices/{id}` | Delete an invoice |

### Example

```http
POST /api/customers
Content-Type: application/json

{ "name": "Muster GmbH", "email": "info@muster.de" }
```

```http
POST /api/invoices
Content-Type: application/json

{ "customerId": 1, "amount": 199.99 }
```

## Project structure

```
BusinessApi.Api/
├── Controllers/   HTTP endpoints
├── Services/      Business logic and data access
├── DTOs/          Request and response contracts
├── Models/        EF Core entities
├── Data/          AppDbContext and model configuration
└── Migrations/    EF Core migrations
```
