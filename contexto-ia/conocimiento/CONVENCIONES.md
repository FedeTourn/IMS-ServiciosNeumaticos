# Convenciones

Fuentes: ver `FUENTES.md`. [repo] indica verificado en el código.

## Nombres

- Base de datos: tablas en PascalCase y columnas en snake_case (`OrdenReparacion`, `id_orden_reparacion`). [CL, SQL]
- Los nombres de funciones y archivos de código van en inglés (`RepairOrder`, `getRepairOrders`); la base y los textos al usuario, en español. [C13]
- Archivos: `<entidad>.routes.js`, `<entidad>.controller.js`, `<entidad>.service.js` y `models/<Entidad>.js` (PascalCase). [CL, repo]
- Los modelos exportan funciones con `exports.metodo`; los servicios son clases con métodos estáticos. [repo, M1]
- Evitar IDs de estado fijos en el código; usar constantes semánticas por nombre. [M6]

## Documentación

- Toda función lleva JSDoc en español con propósito, parámetros y retorno. [CL]
- Los documentos académicos de la memoria van en español formal (UTN FRSF). [CL]
- Los documentos de `docs/` los genera JSDoc (`npm run gen-docs`) y no se editan a mano. [CL]

## Estilo de código

- Separación estricta de capas: sin lógica de negocio en controladores ni SQL fuera de los modelos. [CL, C08]
- Funciones pequeñas (sin monolitos de más de 20-30 líneas) y principio de responsabilidad única. [CL]
- Consultas parametrizadas (`?`); el orden dinámico va con lista blanca de columnas, porque MySQL no admite `?` en `ORDER BY`. [C14, C08]
- Transacciones: el servicio abre la conexión y los modelos la reciben; el modelo nunca hace `commit`, `rollback` ni `begin`. `release()` en `finally`. [CL, M2, M3]
- Mass assignment: el controlador desestructura solo los campos autorizados, nunca pasa `req.body` entero. [M2]
- Orden dentro de un archivo: primero lo público y principal, después lo privado y auxiliar. [CL]
- Linter: ESLint en backend y frontend (`npm run lint` en el raíz ejecuta ambos). [repo]
- Frontend: servicios con `fetch` y `API_BASE_URL`; estilos como clases semánticas en `index.css` sin prefijos por página; los elementos de UI salen de `components/common/` (ver D34); estilo sobrio, sin emojis. [CL, autor]
- Se construye de afuera hacia adentro (UI y mockup primero) y, por capa, de arriba hacia abajo (servicio primero). [CL]

## API

- Rutas bajo `/api/<recurso>` (`/api/repair-orders`, `/api/payments`, `/api/receipts`, etc.). [repo]
- Excepción del módulo contable: las consultas de cuenta corriente cuelgan del cliente, `/api/accounts/:clientId/{summary,movements,settlement}`. La convención general de rutas queda para revisar más adelante (D36). [autor]
- Códigos: 200/201 éxito, 400 datos inválidos, 404 no encontrado, 409 conflicto de estado, 500 error interno con mensaje genérico (sin exponer trazas). [M1, M2, M4]
- Forma de respuesta: `{ success, message, data }` en los controladores nuevos (payment, receipt, repairOrder, account); los de auth, client y product devuelven otras formas. [CL, repo]
- Validar la forma de la entrada en el controlador (Fail-Fast) y las reglas de negocio en el servicio. [CL, M3]
- Listados (D43): `search` para texto libre, un parámetro por filtro exacto, `_desde`/`_hasta` y `_min`/`_max` para rangos, y `sort_by` y `sort_order` (`ASC`/`DESC`). El filtro y el orden se resuelven en SQL; el servicio valida contra una lista permitida y un valor no permitido cae al orden por defecto. Los listados viejos se migran de a uno. [autor]

## Manejo de errores

- Los errores de negocio son `Error` con una propiedad de estado HTTP que el controlador lee. [CL]
- Estándar actual: `.statusCode`. Los módulos nuevos (payment, receipt, repairOrder, account) lo usan; los viejos (auth, user, client, product) siguen con `.status`; `repairOrder.controller.js` acepta ambos. Unificar está pendiente. [repo, CL, C08]
- Los servicios traducen errores de base de datos (por ejemplo `ER_DUP_ENTRY`) a errores de dominio; el controlador no conoce MySQL. [C08]
- Frontend: los servicios convierten el cuerpo de error del backend en `Error` que la interfaz atrapa y muestra (toast o alerta). [CL, C12]
- Frontend, servicios nuevos: usan `services/apiClient.js` (`apiGet`, `apiPost` y `apiPut`), que lanza `Error` con el mensaje del backend y `statusCode`, y desempaqueta `data` por defecto (D32). Los servicios viejos se migran de a uno. [autor]

## Pruebas

- Jest para servicios (con mocks, incluido el rollback ante fallas) y Supertest para endpoints, contra la base de test (`NODE_ENV=test`, `DB_NAME_TEST`). [CL, C09]
- Pruebas por riesgo (80/20), no del 100% del código. [C08]
- Los tests de integración comparten la base; correrlos con `--runInBand`. [repo, autor]

## Git

- Ramas: `main` (protegida), `develop`, `feature/<tema>`. [C07, repo]
- Commits en formato Conventional Commits: `tipo(alcance): descripción breve en español` y cuerpo con viñetas por capa. [CL]

## Datos

- Validar CUIT y email con el módulo duplicado en frontend y backend (`utils/validation.js`). [C10, repo]
- Los montos viajan como `Number(...)` porque los `DECIMAL` de MySQL llegan como texto. [M4]
- Zona horaria del contenedor: `America/Argentina/Buenos_Aires`. [repo]
