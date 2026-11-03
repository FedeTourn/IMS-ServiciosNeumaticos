# Refactorización de Órdenes de Reparación
Fuente: contexto-ia/historial-ia/gemini/2026-07-25_gemini_refactorizacion-de-ordenes-de-reparacion.md · Gemini · fecha de importación 2026-07-25 (no la de la charla real)

## De qué trató
Consulta de órdenes de reparación (Req. 26): modelo `RepairOrder.findAll`, servicio, controlador y listado, con el mockup de frontend como guía.

## Decisiones tomadas
- Sin paginación en el modelo (decisión explícita del autor). — «NO vamos a implementar paginación».
- El modelo recibe `queryCriteria` con: id de la orden (filtro parcial), id del cliente (exacto, viene de un select), estado (filtro exacto: Abierta, Cerrada, Entregada o sin filtro), `sort_by` (columna del select) y `sort_order`.
- `findAll` hace JOIN con `Cliente` y `EstadoOrdenReparacion` y usa un mapa de columnas permitidas (`SORT_COLUMN_MAP`); el orden no se parametriza con `?` (MySQL no lo permite), así que se valida con lista blanca. (Req. 26)
- El filtrado del mockup del frontend era provisorio y se pasa al backend.
- El servicio sigue el mismo patrón que el de comprobantes de recepción (filtros, lista blanca, valores por defecto).

## Descartado
- Paginación en el servidor.
- Filtrado en el cliente.

## Requisitos y reglas de negocio
- Filtrado por estado de la orden con un select (Abierta, Cerrada, Entregada).

## Requisitos relacionados
Req. 26.

## Archivos y módulos tocados
`RepairOrder.js` (`findAll`), `repairOrder.service.js` (`getRepairOrders`), `repairOrder.controller.js`, `RepairOrdersPage.jsx`.

## Pendientes y dudas
- WISHLIST: estado «Entregada» para las órdenes. `migracion_taller.sql` define solo Abierta y Cerrada. El autor decidió dejarlo en wishlist: solo se sabrá si hace falta cuando el sistema esté en uso. (`2026-08-01_gemini_planificacion-de-ordenes-de-reparacion.md` también habla de órdenes «cerradas o entregadas».)
- Esta conversación es la única fuente del detalle de filtros de la consulta de órdenes (Req. 26), que no tiene documento en `Requirements/`: se conserva para reconstruirlo.

## Calidad de la fuente
Media: decisiones válidas ya recogidas en `memoria-2026-07-25-refactorizacion-ordenes-de-reparacion.md`.
