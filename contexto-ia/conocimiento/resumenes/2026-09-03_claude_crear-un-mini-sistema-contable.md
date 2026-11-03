# Crear un mini sistema contable
Fuente: contexto-ia/historial-ia/claude/2026-09-03_claude_crear-un-mini-sistema-contable.md · Claude · 2026-09-03

## De qué trató
Revisión y refinamiento del diseño contable del taller (estado de cuenta, pagos, movimientos y liquidaciones) y de sus requerimientos 29-35.

## Decisiones tomadas
- El estado del documento define si impacta la cuenta corriente: las órdenes 'Cerradas' y los pagos 'Aceptados' computan; los borradores, los pagos pendientes y los rechazados no. (Req. 29, 33)
- Un pago solo se modifica o elimina en 'Borrador'; uno publicado o aceptado no. (Req. 32)
- La orden 'Cerrada' es un estado final y no se puede anular por ahora (anular queda pendiente). (Req. 28, 33)
- Los cheques exigen estados adicionales (pendiente de acreditación). (Req. 32.1, 32.2)
- Movimientos de cuenta como vista derivada, no como tabla física: se volvió a la vista porque, sin anulaciones, la trazabilidad no es un problema (YAGNI). (Req. 33)
- `computa_saldo` no se guarda: se calcula en cada consulta.
- Liquidación: PDF equivalente a imprimir la página; solo incluye pagos 'Aceptados' y órdenes 'Cerradas' («no puedo liquidar sobre plata que no me llegó o productos que no entregué»). Las condiciones son dos a la vez: que el movimiento compute y que esté en el rango de fechas. (Req. 30)
- Pantalla de estados de cuenta por cliente: muestra todo (borradores, pendientes y rechazados), con un banner de que el saldo solo avanza con lo que computa; previsualizar la liquidación muestra otro banner con lo que queda afuera. (Req. 29, 34)
- Estado de cuenta general: tabla con el saldo de cada cliente y la cantidad de movimientos por revisar, con enlace al detalle del cliente.
- División del Req. 29 viejo en un 29 nuevo (resumen por cliente) y el 34 (movimientos del cliente), sin solapamiento.
- Se agrega un requerimiento para consultar pagos (31.1), porque faltaba.
- Las órdenes en borrador se muestran en movimientos y en la advertencia.

## Descartado
- Tabla física `MovimientoCuenta` (propuesta intermedia de la IA).
- Anular órdenes de reparación por ahora (pendiente).
- Reutilizar `computa_saldo` tal cual para la liquidación (no alcanza: se suma el rango de fechas).

## Requisitos y reglas de negocio
- Ver arriba: documentos que computan, edición de pagos solo en borrador y liquidación solo con lo firme.

## Requisitos relacionados
Req. 29, 30, 31, 31.1, 32, 32.1, 32.2, 33, 33.1, 33.2, 34, 35.

## Archivos y módulos tocados
Vista `MovimientoCuenta`, tablas `Pago`, `OrdenReparacion`, `EstadoPago`, `MedioPago`.

## Pendientes y dudas
- Anular órdenes queda como wishlist (pendiente del autor).
- El detalle de los requerimientos está en `Requirements/Modulo_Contable/`, que manda.

## Calidad de la fuente
Alta: conversación con muchas decisiones del autor, que explican el diseño del módulo.
