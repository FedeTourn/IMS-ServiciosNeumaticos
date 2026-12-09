**Requerimiento 34: Consulta de movimientos de cuenta (detalle)**

**Estado de implementación:** implementado en todas sus capas, con pruebas unitarias (`accountMovement.service.test.js`) y de integración (`accountMovement.db.test.js`) aprobadas.

### Resumen del Requerimiento

Permitir la consulta cronológica completa de todos los movimientos de un cliente (OR y Pagos, en cualquier estado), sin ocultar operaciones preliminares, con el saldo progresivo calculado fila por fila y un banner que explique el criterio de cómputo contable.

---

### Backend

* **Model (`Account.js`):** `findByClientAndDateRange` lee los movimientos del rango sobre la vista `MovimientoCuenta`, en orden cronológico; `getFirmBalanceBefore` calcula el saldo firme anterior a una fecha.
* **Service (`account.service.js`):** `getAccountStatement` completa el período, valida las fechas y el cliente, y calcula el saldo progresivo a partir del saldo anterior.
* **Controller y rutas (`account.controller.js`, `account.routes.js`):** `handleGetAccountMovements` expone `GET /api/accounts/:clientId/movements`.

### Frontend

* **Integración API (`account.service.js`):** `apiGetAccountMovements(clientId, range)`.
* **UI (`AccountMovementsGrid.jsx`, dentro de `AccountStatementPage.jsx`):** selector de rango, fila "Saldo anterior", grilla con `MovementsTable`, interruptor de movimientos que no afectan el saldo, banner informativo y estados de carga y error.

---

### Reglas de Negocio Clave

* **Cómputo Selectivo de Balance:** el saldo progresivo solo avanza sobre OR "Cerrada" y Pagos "Aceptado"; el resto se muestra pero no altera la columna de saldo.
* **Movimientos preliminares a pedido (decisión del autor):** el servicio devuelve todos los movimientos del rango, sin filtrar los preliminares (Borrador, Pendiente de acreditación, Rechazado). La UI los oculta por defecto y los muestra con el interruptor "Mostrar movimientos que no afectan el saldo", atenuados y con "—" en el saldo progresivo. Las órdenes en "Borrador" se ubican por su fecha de creación y se muestran solo a modo de consulta ("lo que se viene").
* **Rango de fechas con valor por defecto (decisión del autor):** `fecha_desde` y `fecha_hasta` son opcionales. Sin `fecha_hasta` se usa hoy y sin `fecha_desde` un mes antes de `fecha_hasta`.
* **Saldo inicial del rango:** el saldo progresivo arranca en el saldo firme acumulado antes de `fecha_desde`, que se muestra en la fila "Saldo anterior".
* **Sin orden por columna:** la grilla es siempre cronológica, porque el saldo depende de ese orden.
* **Presentación de los movimientos (decisión del autor, a partir de una liquidación real del taller):** las órdenes y los pagos se distinguen por color de fila; cada orden se muestra con su número y enlaza a `/ordenes-reparacion/:id`; cada pago enlaza a `/pagos/:id` y muestra su detalle (banco y número de cheque para los medios diferidos, solo el nombre del medio para los demás). La tabla es el componente común `MovementsTable`, compartido con la liquidación (Req. 30).

### Contrato de la API

`GET /api/accounts/:clientId/movements?fecha_desde=YYYY-MM-DD&fecha_hasta=YYYY-MM-DD` (fechas opcionales; por defecto, último mes) responde `200 { success, data }` con:

```json
{
  "cliente": { "id_cliente": 7, "nombre": "Agroservicios del Litoral S.A." },
  "periodo": { "fecha_desde": "2026-10-24", "fecha_hasta": "2026-11-23" },
  "saldo_anterior": 125000,
  "movimientos": [
    { "id_movimiento_origen": "PAG-091", "tipo_comprobante": "Pago",
      "id_orden_reparacion": null, "id_pago": 91, "detalle": "Bco Nación N° 77123",
      "fecha_movimiento": "2026-11-15", "estado": "Pendiente de acreditación",
      "tipo_movimiento": "CREDITO", "monto": 100000,
      "computa_saldo": false, "saldo_acumulado": 520000 }
  ]
}
```

`tipo_comprobante` ('Orden' | 'Pago') lo deriva el servicio; `estado` es el nombre del estado; `detalle` es `null` en las órdenes; los movimientos que no computan conservan el `saldo_acumulado` corrido y la UI muestra "—". Errores: `400` (identificador o fecha inválidos, o `fecha_desde > fecha_hasta`), `404` (cliente inexistente) y `500` (falla interna).

---

### Advertencia

**Saldos proyectados vs. firmes:** el banner y la diferenciación visual por fila son indispensables para evitar reclamos de clientes que vean movimientos no confirmados.
