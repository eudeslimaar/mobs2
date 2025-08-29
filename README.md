# MOBS2 – Painel de Veículos (Laravel + NestJS + Vue 3 + Postgres + Nginx)

## Visão geral

Este projeto entrega um painel de acompanhamento de veículos com:
- Backend Laravel para autenticação e CRUD de veículos.
- Backend NestJS para telemetria simulada.
- Frontend Vue 3 (TypeScript + Sass) renderizado no navegador, servido por Nginx.
- Banco de dados PostgreSQL.
- Orquestração via Docker Compose.

Arquitetura por serviço:
- db: Postgres 15.
- vehicle-service: Laravel (API REST, autenticação via token Bearer).
- telemetry-service: NestJS (telemetria em snapshot e opcional WebSocket).
- nginx: entrega do frontend e proxy para os backends quando aplicável.

## Pré-requisitos

- Docker 24+ e Docker Compose.
- Portas livres: 5432, 8001 (opcional para acesso direto ao Laravel), 3002 (opcional para acesso direto ao Nest), 8080 (Nginx com o front).

## Estrutura de pastas

```
mobs2/
  docker-compose.yml
  nginx/
    Dockerfile
    nginx.conf
  vehicle-service/     # Laravel
    Dockerfile
    ...
  telemetry-service/   # NestJS
    Dockerfile
    ...
  frontend/            # Vue 3
    package.json
    ...
```

## Variáveis de ambiente

### vehicle-service (.env)
```
APP_NAME=MOBS2
APP_ENV=local
APP_KEY=base64:gerada_automaticamente
APP_DEBUG=true
APP_URL=http://vehicle-service:8000

LOG_CHANNEL=stack

DB_CONNECTION=pgsql
DB_HOST=db
DB_PORT=5432
DB_DATABASE=mobs2_db
DB_USERNAME=mobs2_user
DB_PASSWORD=mobs2_pass

SANCTUM_STATEFUL_DOMAINS=localhost,frontend,nginx
SESSION_DOMAIN=localhost
```

### telemetry-service (.env)
```
PORT=3000
SOCKET_PATH=/telemetry/socket.io
CORS_ORIGINS=http://localhost:8080,http://localhost:5173
TICK_MS=5000
```

### frontend (.env)
```
VITE_API_BASE=http://vehicle-service:8000/api
VITE_TELEMETRY_HTTP=http://telemetry-service:3000
VITE_TELEMETRY_SOCKET_PATH=/telemetry/socket.io
VITE_GOOGLE_MAPS_API_KEY=SUA_CHAVE
```

## Subir o projeto

```
docker compose up -d --build
```

Acesse:
- Frontend (Nginx): http://localhost:8080
- Laravel direto (opcional): http://localhost:8001
- NestJS direto (opcional): http://localhost:3002

## Endpoints principais

### Autenticação (Laravel)
```
POST /api/register
POST /api/login
GET /api/me
```

### Vehicles (Laravel, autenticado)
```
GET /api/vehicles
POST /api/vehicles
PUT /api/vehicles/:id
DELETE /api/vehicles/:id
```

### Telemetria (NestJS)
```
GET /health
GET /api/v1/telemetry/positions
POST /api/v1/telemetry/events
WebSocket: /telemetry/socket.io
```

## Testes

### Laravel
```
docker compose exec vehicle-service php artisan test
```

### NestJS
```
docker compose exec telemetry-service npm test
```


## Fluxo de uso esperado

1) Subir containers com `docker compose up -d --build`.
2) Registrar usuário e logar no Laravel para obter token.
3) Criar veículos.
4) Acessar frontend em http://localhost:8080.
5) Acompanhar telemetria em tempo real.



## Entrega

- Repositório público no GitHub.
- README com passos de execução, variáveis, endpoints e testes.
