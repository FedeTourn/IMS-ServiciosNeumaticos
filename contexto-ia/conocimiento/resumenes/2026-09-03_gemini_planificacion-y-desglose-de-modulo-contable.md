# Planificación y Desglose de Módulo Contable
Fuente: contexto-ia/historial-ia/gemini/2026-09-03_gemini_planificacion-y-desglose-de-modulo-contable.md · Gemini · fecha de importación 2026-09-03 (no la de la charla real)

## De qué trató
Pseudo sprint planning del módulo contable: desglose por capa y detalle de cada requerimiento, uno por vez (31, 32.1, 32, 32.2, 33, 33.1, 33.2, 29 y 35).

## Decisiones tomadas
- Formato de trabajo: un requerimiento por respuesta, con el desglose atómico por componente arquitectónico y la documentación académica; el autor reclamó los artefactos que pedían las instrucciones del cuaderno.
- Pago (Req. 31): tabla `Pago` con cliente, estado, medio de pago, monto, fecha, número de comprobante y observaciones; el modelo de inserción recibe una conexión por si hace falta una transacción.
- Estados de pago y medios (Req. 32.1): tablas maestras `EstadoPago` (Borrador, Pendiente de acreditación, Aceptado, Rechazado) y `MedioPago` con el atributo `es_diferido`.
- Modificación y eliminación de pagos solo en 'Borrador'; un pago 'Aceptado' no se toca (Req. 32), con guardas Fail-Fast en el servicio.
- Pagos diferidos (Req. 32.2): un pago 'Pendiente de acreditación' pasa solo a 'Aceptado' o 'Rechazado', con `updateStatus` y SQL condicional.
- Movimientos de cuenta como vista `MovimientoCuenta` (`UNION ALL` de órdenes y pagos) con `computa_saldo`, sin tabla física. (Req. 33)
- Órdenes en borrador sin impacto contable (Req. 33.1); toast al cerrar una orden (Req. 33.2).
- Estado de cuenta (Req. 29) y sincronización de movimientos tras editar borradores (Req. 35).

## Descartado
- Tabla física de movimientos.

## Requisitos y reglas de negocio
- `computa_saldo`: órdenes 'Cerradas' y pagos 'Aceptados'.
- Ver el resumen detallado en `memoria-2026-09-03-modulo-contable.md`.

## Requisitos relacionados
Req. 29, 31, 32, 32.1, 32.2, 33, 33.1, 33.2, 35.

## Archivos y módulos tocados
`Payment.js`, `payment.service.js`, vista `MovimientoCuenta`, `AccountMovement.js`.

## Pendientes y dudas
- Se conserva a pedido del autor como modelo del flujo (pseudo sprint planning y detalle de un requerimiento por vez con artefactos) para definir nuevos requerimientos.
- Es el mismo material que la Memoria del 03/09 y los archivos de `Requirements/Modulo_Contable/`; en caso de diferencia, ganan estos últimos.
- El Req. 29 de esta charla usa funciones de ventana; rige la agregación sin ventana (decisión del autor).

## Calidad de la fuente
Media: casi todo duplicado en la Memoria y en `Requirements/`.
