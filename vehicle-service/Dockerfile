FROM php:8.2-fpm-alpine
WORKDIR /var/www/html

# Extensões e utilitários
RUN apk add --no-cache git libpq-dev oniguruma-dev curl postgresql-client dos2unix \
  && docker-php-ext-install pdo pdo_pgsql

# Composer (cache-friendly)
COPY composer.json composer.lock* ./
RUN php -r "copy('https://getcomposer.org/installer','composer-setup.php');" \
  && php composer-setup.php --install-dir=/usr/local/bin --filename=composer \
  && composer install --no-interaction --prefer-dist --no-scripts

# Código
COPY . .
RUN chown -R www-data:www-data storage bootstrap/cache \
  && find storage -type d -exec chmod 775 {} \; \
  && find bootstrap/cache -type d -exec chmod 775 {} \;

# Entrypoint robusto (LF + executável)
RUN cat <<'SH' >/usr/local/bin/entrypoint.sh
#!/bin/sh
set -e

[ -f .env ] || cp .env.example .env
php artisan key:generate --force || true

# Espera DB se configurado
if [ -n "$DB_HOST" ] && [ -n "$DB_PORT" ] && [ -n "$DB_USERNAME" ] && [ -n "$DB_DATABASE" ]; then
  echo "Aguardando banco em $DB_HOST:$DB_PORT ..."
  for i in $(seq 1 60); do
    if pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_DATABASE" >/dev/null 2>&1; then
      echo "Banco OK"
      break
    fi
    sleep 2
  done
fi

php artisan migrate --force || true
exec php -S 0.0.0.0:8000 -t public
SH

RUN dos2unix /usr/local/bin/entrypoint.sh && chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8000
CMD ["sh","/usr/local/bin/entrypoint.sh"]
