# Metodología de Refactorización Segura de Código
Fuente: contexto-ia/historial-ia/gemini/2026-05-19_gemini_metodologia-de-refactorizacion-segura-de-codigo.md · Gemini · fecha de importación 2026-05-19 (no la de la charla real)

## De qué trató
Aplicación de la metodología «Saneamiento Estructural Seguro» a la etapa 1: pruebas de caja negra, extracción de servicios y corrección de los módulos de productos, autenticación, usuarios y roles.

## Decisiones tomadas
- Método en pasos: (1) pruebas de integración con Supertest sobre los endpoints, (2) extraer la lógica de controladores y modelos a servicios, (3) regresión con las mismas pruebas, (4) documentar. — así hay una red de seguridad antes de mover código.
- Se empezó por la actualización de estado de productos. Las reglas de transición vivían en el controlador y pasan al servicio (`product.service.js`).
- Reglas de transición del código del autor: Recibido → todos menos sí mismo; En Reparación → Reparado, Entregado, No Reparable o Libre; Reparado → Entregado o Libre; Entregado → ninguno; No Reparable → Entregado o Libre; Libre → todos menos Recibido. (Req. 14)
- El módulo de autenticación, usuarios y roles se pasa a servicios (`auth.service.js`, `user.service.js`, `role`): los controladores ya no usan `bcrypt`/`jwt`, y las reglas (contraseña de al menos 8 caracteres, usuario único o inactivo) están en el servicio. (Req. 1-7)
- Traducción de excepciones: los servicios convierten errores de MySQL como `ER_DUP_ENTRY` en errores de dominio (por ejemplo 409). Los controladores solo mapean el código HTTP.
- Estrategia de pruebas basada en riesgo (80/20): solo `login`, `registerUser` y `createRole`, con mocks de `bcrypt` y de la base.
- Pruebas con base de datos de test aislada: `db.config.js` usa `DB_NAME_TEST` cuando `NODE_ENV=test`; en Windows se usa `cross-env`.
- Los servicios devuelven los datos que espera el frontend: se corrigieron `getAllUsers` y `getAllRoles` para que no devuelvan un objeto envoltorio que rompía los `.map()` del frontend.
- Cada hito se cierra con un commit en formato Conventional Commits.

## Descartado
- Pruebas unitarias e integración para el 100% del módulo (antipatrón según la IA; el autor eligió solo tres funciones).
- Normalizar las capas antes de escribir las pruebas (ver `2026-05-19_gemini_priorizar-pruebas-automatizadas-sobre-documentacion.md`).

## Requisitos y reglas de negocio
- Contraseña de al menos 8 caracteres; el nombre de usuario es único (Req. 1); no se eliminan roles con usuarios asociados (propuesta de la IA).
- Una válvula 'Entregada' no cambia más de estado (coincide con CLAUDE.md).

## Requisitos relacionados
Req. 1-7, Req. 14, Req. 65.

## Archivos y módulos tocados
`product.controller.js`, `product.service.js`, `auth.controller.js`, `auth.service.js`, `user.service.js`, `Role.js`, `User.js`, `app.js`, `__tests__/`, `UserListPage.jsx`, `UpdateUserPage.jsx`.

## Pendientes y dudas
- Resuelto: las reglas de transición vigentes son las de la tabla `DiccionarioEstado` (decisión del autor). El código ya no usa la constante `TRANSITION_RULES`: `product.service.js` y `Product.js` consultan `DiccionarioEstado`. `migracion_taller.sql` solo trae el esquema de esa tabla, sin filas, así que el contenido exacto de las reglas no se puede verificar desde el repo.
- DESVÍO verificado en el código: los errores de dominio usan `.status` en los módulos viejos (auth, user, client, product) y `.statusCode` en los nuevos (payment, receipt, repairOrder). El estándar de CLAUDE.md es `.statusCode`, que nunca se aplicó al módulo 1. Funciona porque cada controlador lee la propiedad de su servicio; `repairOrder.controller.js` acepta ambas. Pendiente decidir si se unifica.
- Solo se auditó hasta el requerimiento 19; los demás quedan fuera de esta charla.

## Calidad de la fuente
Alta: mezcla de decisiones de arquitectura reflejadas en CLAUDE.md y reglas de dominio; la IA propone mucho y el autor confirma con código.
