# Priorizar Pruebas Automatizadas Sobre Documentación
Fuente: contexto-ia/historial-ia/gemini/2026-05-19_gemini_priorizar-pruebas-automatizadas-sobre-documentacion.md · Gemini · fecha de importación 2026-05-19 (no la de la charla real)

## De qué trató
Si conviene priorizar pruebas automatizadas sobre documentar todas las funciones, y configuración de Jest y Supertest con una base de datos de pruebas.

## Decisiones tomadas
- Primero pruebas automatizadas (red de seguridad), después refactorizar: refactorizar sin pruebas es «cambiar cosas de lugar». — el autor preguntó si convenía normalizar las capas antes y la IA respondió que no; se siguió esa recomendación.
- Jest + Supertest en el backend para pruebas de integración de caja negra.
- Base de datos de pruebas aparte en el mismo contenedor MySQL: `taller_db_test` creada a mano, no hardcodeada en el código sino en `.env` como `DB_NAME_TEST`; `db.config.js` elige el esquema según `NODE_ENV`. (CLAUDE.md lo describe)
- Un contenedor = un motor MySQL; varias bases (esquemas) dentro del mismo motor.
- La validación de transiciones de estado debe salir del controlador al servicio, para poder probarla de forma unitaria.

## Descartado
- Documentar todas las funciones antes de probar (la IA propuso postergarlo).
- Normalizar las capas antes de escribir las pruebas.

## Requisitos y reglas de negocio
Ninguno nuevo; reglas de transición ya recogidas en `2026-05-19_gemini_metodologia-de-refactorizacion-segura-de-codigo.md`.

## Requisitos relacionados
Req. 14.

## Archivos y módulos tocados
`db.config.js`, `.env`, `backend/package.json` (Jest, Supertest), contenedor `mysql-taller` (esquema de test), `product.controller.js`.

## Pendientes y dudas
- La infraestructura de desarrollo quedó como «deuda»: `mysql-taller` se levantó a mano (`docker run`) y solo el stack de producción local usa Compose.
- CHECKLIST.md exige JSDoc en cada función: la prioridad de las pruebas no lo reemplaza.

## Calidad de la fuente
Media-alta: sus decisiones están reflejadas en CLAUDE.md (base de test), aunque parte del texto es genérica.
