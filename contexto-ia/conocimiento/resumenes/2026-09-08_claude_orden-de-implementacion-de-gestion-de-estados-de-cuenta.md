# Orden de implementación de gestión de estados de cuenta
Fuente: contexto-ia/historial-ia/claude/2026-09-08_claude_orden-de-implementacion-de-gestion-de-estados-de-cuenta.md · Claude · 2026-09-08

## De qué trató
Orden de implementación de los requerimientos contables (29-35 y sus subrequisitos), primero por dependencia funcional y luego con el detalle técnico de cada uno.

## Decisiones tomadas
- Orden por dependencias de esquema (propuesta de la IA, a pedido del autor): (0) catálogos `EstadoPago` y `MedioPago` (32.1), porque `Pago` tiene claves foráneas a ambos; (1) pagos: 31, 31.1 (consulta de pagos), 32 y 32.2; (2) motor contable: 33, 33.1, 33.2, 33.3 y 32.3; (3) consulta y saldo: 29, 34 y 35; (4) liquidaciones: 30.1, 30.2 y 30 (30 va al final porque es sobre todo plantilla de impresión). — el autor siguió este orden: los pagos ya están implementados.
- El módulo de órdenes de reparación es un prerrequisito de todo el motor contable (33 tiene una FK a `id_orden_reparacion`).
- Reglas de contenido de los requerimientos que se discutieron: la liquidación (30.1) incluye solo órdenes 'Cerradas' y pagos 'Aceptados' del período; una advertencia (30.2) muestra los borradores sin bloquear; un pago 'Rechazado' no computa (32.3); 'Cerrada' es final y no se anula (33.3, con la anulación pendiente).
- El requerimiento 31.1 (consulta de pagos con filtros por número, cliente, estado, medio, monto, fechas y comprobante) se ubica después del 31 y antes del 32.

## Descartado
- Orden por simple numeración (sin atender dependencias de esquema).

## Requisitos y reglas de negocio
- Ver `2026-09-03_claude_crear-un-mini-sistema-contable.md` para las reglas de impacto contable.

## Requisitos relacionados
Req. 29, 30 (con 30.1 y 30.2), 31, 31.1, 32 (32.1, 32.2, 32.3), 33 (33.1, 33.2, 33.3), 34, 35.

## Archivos y módulos tocados
Tablas `Pago`, `EstadoPago`, `MedioPago`, `OrdenReparacion`; vista `MovimientoCuenta`; endpoints `/api/payments` y de liquidaciones.

## Pendientes y dudas
- El orden depende del documento de requerimientos de la época (con la tabla `MovimientoCuenta`), que luego pasó a ser una vista.
- Los subrequisitos de 30 y 33 (30.1, 30.2, 32.3, 33.3) no figuran en el backlog; su detalle está en `sprints.txt` y en `Requirements/Modulo_Contable/`.

## Calidad de la fuente
Alta: explica por qué se implementó en ese orden.
