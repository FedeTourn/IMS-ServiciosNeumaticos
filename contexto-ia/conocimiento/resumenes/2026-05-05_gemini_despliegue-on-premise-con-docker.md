# Despliegue On-Premise con Docker
Fuente: contexto-ia/historial-ia/gemini/2026-05-05_gemini_despliegue-on-premise-con-docker.md · Gemini · fecha de importación 2026-05-05 (no la de la charla real)

## De qué trató
Cómo desplegar una versión temprana del sistema en la PC del cliente con Docker, probarlo desde otros dispositivos, migrar la base de datos y actualizar versiones a distancia.

## Decisiones tomadas
- Despliegue on-premise (red local del cliente) con Docker Compose: MySQL 8.0, backend (puerto 3001) y frontend en producción servido con Nginx (build multi-etapa). (CLAUDE.md lo refleja)
- El backend arranca con `server.js` (en `/backend`) y `app.js` (en `/backend/src`), no con `index.js`.
- Dentro de Docker, `DB_HOST` es el nombre del servicio de la base y no `localhost`.
- El frontend debe apuntar a la IP local del servidor para que funcione desde celulares.
- Migración de datos: exportar con DBeaver (`mysqldump`) a `migracion_taller.sql` y cargarlo en el contenedor (carpeta de inicio `docker-entrypoint-initdb.d` o redirección de entrada).
- Los cambios de esquema se aplican a mano con scripts SQL (sin ORM ni migraciones automáticas).
- Backups: script con `mysqldump` (el Informe de Avance 1 prometió backups semanales).
- Se prueba el entorno de producción en la PC propia antes de llevarlo al cliente.

## Descartado
- Release remoto con Docker Hub y GitHub Actions (CI/CD), AnyDesk o Portainer: propuesto al final, sin decisión del autor. Queda en WISHLIST (el despliegue no se usa; esta parte no se decidió).
- Nube pública (AWS, Render): por la restricción de red local.

## Requisitos y reglas de negocio
- Debe poder usarse desde smartphones del taller en la red local.
- Persistencia de datos en un volumen de Docker.

## Requisitos relacionados
ninguno identificado (requisitos no funcionales de despliegue).

## Archivos y módulos tocados
`docker-compose.yml`, `Dockerfile` de backend y frontend, `.env`, `migracion_taller.sql`, `server.js`, `src/app.js`.

## Pendientes y dudas
- DESVÍO (gana el repo): la guía usa `VITE_API_URL`; el repo usa Create React App y `src/config.js` con `API_BASE_URL`.
- Falla de login desde otra PC: la causa era la base vacía; se resolvió migrando datos.
- PENDIENTE: el script de backup (`mysqldump`) no existe (confirmado por el autor).
- WISHLIST: cómo actualizar remotamente el servidor del cliente (sin decidir).
- [SENSIBLE] La contraseña root usada en la conversación no se copia.

## Calidad de la fuente
Media: guía correcta y consistente con el repo; parte del texto es mentoring genérico.
