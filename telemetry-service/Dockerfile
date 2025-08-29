# -------- deps --------
FROM node:20-alpine AS deps
WORKDIR /app

# Copia manifestos
COPY package.json package-lock.json* ./

# Instala de forma resiliente:
# - se existir package-lock.json e não for vazio: npm ci
# - senão: npm install
RUN set -eux; \
  if [ -f package-lock.json ] && [ -s package-lock.json ]; then \
    npm ci --ignore-scripts; \
  else \
    npm install --no-audit --no-fund; \
  fi

# -------- build --------
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# -------- runtime --------
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY package.json package-lock.json* ./
# em prod instalamos só as deps:
RUN set -eux; \
  if [ -f package-lock.json ] && [ -s package-lock.json ]; then \
    npm ci --omit=dev --ignore-scripts; \
  else \
    npm install --omit=dev --no-audit --no-fund; \
  fi
EXPOSE 3000
CMD ["node","dist/main.js"]
