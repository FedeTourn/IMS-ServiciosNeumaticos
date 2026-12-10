**Requerimiento 35: Modificación de movimientos de cuenta**

**Estado de implementación:** cumplido por el diseño de la consulta de movimientos, sin código de producción adicional, con pruebas de integración (`accountMovement.db.test.js`) aprobadas.

### Resumen del Requerimiento

Cuando se modifica una Orden de Reparación o un Pago, los movimientos de cuenta asociados deben actualizarse de forma automática, sin intervención del usuario y sin alterar el saldo firme del cliente mientras el documento modificado no compute.

Los movimientos de cuenta no se almacenan: se derivan en cada consulta de la vista relacional `MovimientoCuenta`, que une (`UNION ALL`) las tablas `OrdenReparacion` y `Pago`. En consecuencia, no existe una copia del dato que deba sincronizarse, y toda modificación confirmada sobre el documento de origen se refleja en la consulta siguiente.

---

### Backend

* **Datos (`MovimientoCuenta`, `Account.js`):** las lecturas se realizan directamente sobre la vista. No se requieren triggers, procedimientos de reconciliación ni tablas de asientos.
* **Escritura (`PUT /api/payments/:id`, `PUT /api/repair-orders/:id`):** las operaciones de modificación existentes actualizan las tablas de origen. La modificación de una orden se ejecuta en una transacción, por lo que la consulta de movimientos nunca observa un estado parcial.

### Frontend

* **UI (`AccountStatementPage.jsx`, `AccountMovementsGrid.jsx`):** los pagos y las órdenes se modifican en sus propias pantallas (`/pagos/:id`, `/ordenes-reparacion/:id`). Al ingresar nuevamente al estado de cuenta, el resumen de saldo y la grilla de movimientos se vuelven a consultar.

---

### Reglas de Negocio Clave

* **Actualización automática:** toda modificación de una orden o de un pago se refleja en los movimientos del cliente sin ninguna acción adicional.
* **Solo se modifican borradores:** una orden "Cerrada" y un pago fuera del estado "Borrador" no admiten modificaciones (`409`).
* **Saldo firme invariante:** un documento en "Borrador" no computa saldo (`computa_saldo = 0`), por lo que modificar su importe o su fecha cambia el movimiento informado, pero no el saldo del cliente.

---

### Verificación

Las pruebas de integración modifican un documento a través de la API y consultan luego los movimientos del cliente:

| Caso | Resultado esperado |
|---|---|
| Modificar el importe y la fecha de un pago en "Borrador" | El movimiento muestra los valores nuevos y el saldo firme no cambia. |
| Modificar el importe de una orden en "Borrador" | El movimiento muestra el importe nuevo y el saldo firme no cambia. |

---

### Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Caché de movimientos con invalidación explícita | El sistema no almacena los movimientos en caché. |
| Encabezados `Cache-Control` en las operaciones de modificación | No influyen sobre la consulta de movimientos, que es una petición distinta. |
| Disparador de recarga en el estado de cuenta y aviso "Movimientos de cuenta actualizados" | Desde esa pantalla no se modifican documentos; la consulta se repite al volver a ingresar. |

### Limitación conocida

Un estado de cuenta que permanece abierto en otra pestaña o en otro puesto mientras se modifica un documento muestra los datos anteriores hasta que se recarga. Se considera aceptable para el uso previsto, en red interna y con pocos usuarios simultáneos.
