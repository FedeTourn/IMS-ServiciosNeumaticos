# Planificación y desglose de Módulo Contable
Fuente: contexto-ia/referencia/Memoria de proyecto.md, líneas 821-873 · proveedor no indicado (texto de memoria redactado con asistencia de IA) · 03/09/2026

## De qué trató
Diseño del módulo contable: pagos, su máquina de estados, cuenta corriente derivada y estado de cuenta, con riesgos de arquitectura. Es planificación: los Req. 29, 33 y 35 están pendientes de implementar (confirmado por el autor), así que lo dicho sobre ellos es diseño, no código existente.

## Decisiones tomadas
- Pagos (Req. 31): invariantes de dominio en el servicio (monto positivo, cliente existente) antes de persistir; el DAO acepta `connection` para transacciones futuras.
- Catálogos de estados y medios de pago separados; atributo `es_diferido` en el medio de cobro. (Req. 32.1)
- Consulta de pagos con SQL parametrizado dinámico; el servicio normaliza parámetros y arma DTO; UI con debounce. (Req. 31.1)
- Inmutabilidad: 'Borrador' es mutable o descartable; un pago 'Aceptado' no se modifica ni se elimina (Fail-Fast). (Req. 32)
- Pagos diferidos: 'Pendiente de acreditación' solo evoluciona a 'Aceptado' o 'Rechazado' (terminales), vía `PATCH` con SQL condicional contra condiciones de carrera. (Req. 32.2)
- Cuenta corriente: sin tabla física de saldos ni triggers; vista SQL `MovimientoCuenta` (`UNION ALL` de `OrdenReparacion` y `Pago`) con columna `computa_saldo`. (Req. 33)
- Solo suman al saldo las órdenes 'Cerradas' y los pagos 'Aceptados'; borradores y abiertas no. (Req. 33.1)
- Al cerrar una orden se muestra un Toast; no hace falta registrar nada porque el movimiento deriva de la vista. (Req. 33.2)
- Estado de cuenta: saldo calculado en consulta (no almacenado), filtrando por `computa_saldo`, sin función de ventana: agregación simple que suma montos por estado (decisión del autor; rige `Req_29.md`). La UI distingue el saldo exigible de lo pendiente. (Req. 29, pendiente de implementar)
- Req. 35: sin cambios de backend (la vista se actualiza sola); el cliente refetch tras guardar.
- Advertencia aceptada: no usar IDs de estado fijos; centralizar constantes por nombre semántico.

## Descartado
- Tablas físicas de saldos acumulados y triggers de sincronización — desincronización y acoplamiento.
- Consolidar saldo con pagos en 'Borrador' o 'Pendiente de acreditación'.
- Funciones de ventana (`OVER ORDER BY`) para el estado de cuenta (Req. 29): el texto de la memoria las menciona, pero el autor confirmó que rige la agregación sin ventana.

## Requisitos y reglas de negocio
- `computa_saldo` verdadero solo para OR 'Cerrada' y Pago 'Aceptado'.
- Transiciones de pago: Pendiente de acreditación → Aceptado | Rechazado; Aceptado es inmutable.
- Un cheque emitido no es un fondo acreditado.

## Requisitos relacionados
Req. 29, 31, 31.1, 32, 32.1, 32.2, 33, 33.1, 33.2, 35.

## Archivos y módulos tocados
Vista `MovimientoCuenta`, `Pago`, `OrdenReparacion`, `AccountMovement.js`, `payment.service.js`, `accountMovement.service.js`, `AccountStatementPage`.

## Pendientes y dudas
- Resuelto: el texto de memoria usa funciones de ventana para el Req. 29, pero rige la agregación sin ventana de `Req_29.md` (decisión del autor). `Req_29_viejo.md` es una versión previa.
- Resuelto: Hecho=FALSE en las filas 29, 33 y 35 es correcto (pendientes de implementar); el texto de memoria es diseño. Los subrequisitos (31.1, 32.1, 32.2, 33.1, 33.2) no tienen fila en el backlog y su detalle está en `sprints.txt` y en `Requirements/Modulo_Contable/`.
- Las filas 29 y 33 del backlog no mencionan 'Borrador' (el spec de Req. 35 sí).
- No verificado contra el repo.

## Calidad de la fuente
Media: texto académico y listas de riesgos de la IA, sin diálogo. Req. 31 y 32 (con sus subrequisitos) figuran como Hecho; lo de los Req. 29, 33 y 35 es diseño sin implementar.
