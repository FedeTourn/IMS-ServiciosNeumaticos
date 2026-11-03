# Refactorización de órdenes de reparación
Fuente: contexto-ia/referencia/Memoria de proyecto.md, líneas 773-806 · proveedor no indicado (texto de memoria redactado con asistencia de IA) · 25/07/2026 (el título original dice "25/27/2026"; el autor confirmó 2026-07-25)

## De qué trató
Consulta de órdenes de reparación (listado y detalle maestro-detalle), homogeneizada con el patrón ya usado en comprobantes.

## Decisiones tomadas
- Servicios homogéneos: whitelist de `sort_by`/`sort_order` y desestructuración con valores por defecto en el servicio (igual que en comprobantes); `try/catch` que propaga los errores. (Req. 26)
- Controlador `getRepairOrders`: solo extrae `req.query`; responde 200 con JSON uniforme, o 500 con mensaje genérico (sin exponer trazas) y log interno.
- Búsqueda por número de orden tolerante a ceros a la izquierda: el servicio normaliza con RegEx al entero. (Req. 26)
- DTO de detalle (Data Mapper en el servicio): la fila [0] arma la cabecera (orden + cliente) y `.map()` arma `productos`; el DAO ejecuta cabecera y productos en paralelo con `Promise.all`. (Req. 27)
- Orden vacía → 404 (Fail-Fast). Los montos se envuelven con `Number(importe_total)` para que los DECIMAL de MySQL no lleguen como string.
- Se consolida el DTO como paso previo a la impresión (remito) y a la modificación controlada.
- Tests: unitarios del Data Mapper y Type Safety, e integración con Supertest para parámetros inválidos.

## Descartado
- Multi-JOIN con redundancia de filas (cliente repetido por producto).

## Requisitos y reglas de negocio
- Las órdenes cerradas son un estado terminal: el DTO se prepara para respetarlo.
- Ceros a la izquierda en el ID de búsqueda equivalen al número sin ceros.

## Requisitos relacionados
Req. 26. Req. 27.0 (consulta de detalle; la memoria lo llama "Requerimiento 27"). El Req. 27 del backlog es la impresión, que necesita el detalle: de ahí surgió el 27.0, definido en `sprints.txt` (confirmado por el autor). Preparación de Req. 28.

## Archivos y módulos tocados
Servicio y controlador de `RepairOrder` (`getRepairOrders`), `RepairOrderController`, DAO `RepairOrder` (consulta con `Promise.all`).

## Pendientes y dudas
- Resuelto: la numeración "27" de la memoria corresponde al Req. 27.0 (detalle), no a la fila 27 del backlog (impresión). El 27.0 no tiene fila en el backlog; vive en `sprints.txt`.
- No verificado contra el repo.

## Calidad de la fuente
Media: texto académico y notas de la IA mezcladas ("tu RepairOrderController"), sin diálogo; se toma como lo implementado.
