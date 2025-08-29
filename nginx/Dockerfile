# stage 1: build do Vue
FROM node:20-alpine AS ui
WORKDIR /app

# Copie o projeto inteiro de uma vez (sem tentar copiar locks inexistentes isoladamente)
COPY ./frontend ./frontend

# Instala conforme o lock disponível; se nenhum lock, usa npm install
RUN set -eux; \
  cd ./frontend; \
  if [ -f pnpm-lock.yaml ]; then \
    npm i -g pnpm && pnpm i --frozen-lockfile; \
  elif [ -f yarn.lock ]; then \
    yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then \
    npm ci; \
  else \
    npm install; \
  fi

# Build da app
RUN cd ./frontend && npm run build

# stage 2: nginx servindo SPA + proxy
FROM nginx:1.27-alpine
COPY --from=ui /app/frontend/dist /usr/share/nginx/html
COPY ./nginx/nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx","-g","daemon off;"]
