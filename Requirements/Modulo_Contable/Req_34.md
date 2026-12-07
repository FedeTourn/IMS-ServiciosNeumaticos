**Requerimiento 34: Consulta de movimientos de cuenta (detalle)**

**Estado de implementación:** UI hecha con datos de ejemplo (`AccountMovementsGrid.jsx`, `accountMovements.mock.js`). Pendientes: cliente de la API (`accountMovements.service.js`), ruta, controlador, servicio y modelo, que dependen de la vista `MovimientoCuenta` (Req. 33) y de `AccountMovement.getFirmBalanceBefore` (Req. 30).

### Resumen del Requerimiento

Permitir la consulta cronológica completa de todos los movimientos de un cliente (OR y Pagos, en cualquier estado), sin ocultar operaciones preliminares, con el saldo progresivo calculado fila por fila y un banner que explique el criterio de cómputo contable.

---

### Backend

* **Model (`AccountMovement.js`):** Consulta sobre la vista `MovimientoCuenta`, proyectando `computa_saldo` y calculando el saldo acumulado vía *window function*, ordenado cronológicamente.
* **Service (`accountMovements.service.js`):** Procesa el listado cronológico completo y lo estructura en un DTO con la colección de transacciones.
* **Controller (`accountMovements.controller.js`):** Expone `GET /api/accounts/:clientId/movements?fecha_desde=&fecha_hasta=` (ambos opcionales; por defecto, el último mes).

### Frontend

* **Integración API (`accountMovements.service.js`):** Función `apiGetAccountMovements(clientId)`.
* **UI (`AccountMovementsGrid.jsx`, dentro de `AccountStatementPage.jsx`):** Grilla cronológica con todos los movimientos y su saldo progresivo, más el banner informativo fijo.

---

### Reglas de Negocio Clave

* **Cómputo Selectivo de Balance:** el saldo progresivo solo avanza sobre OR "Cerrada" y Pagos "Aceptado"; el resto se muestra pero no altera la columna de saldo.
* **Movimientos preliminares a pedido (decisión del autor):** el servicio devuelve todos los movimientos del rango, sin filtrar los preliminares (Borrador, Pendiente de acreditación, Rechazado). La UI los oculta por defecto y los muestra con el interruptor "Mostrar movimientos que no afectan el saldo", atenuados y con "—" en el saldo progresivo. Las órdenes en "Borrador" se ubican por su fecha de creación y se muestran solo a modo de consulta ("lo que se viene").
* **Rango de fechas con valor por defecto (decisión del autor):** la consulta acepta `fecha_desde` y `fecha_hasta` opcionales. Si no se informan, se usa por defecto el **último mes**, para no leer siempre el historial completo del cliente. La UI permite ampliar o cambiar el rango.
* **Saldo inicial del rango:** como el rango recorta el historial, el saldo progresivo no puede arrancar en cero. La grilla muestra una fila "Saldo anterior" con el saldo firme acumulado antes de `fecha_desde` (la misma consulta `getFirmBalanceBefore` del Req. 30) y el saldo progresivo arranca desde ese valor. El `SUM(...) OVER (...)` se aplica solo sobre las filas del rango y se le suma el saldo anterior.

* **Presentación de los movimientos (decisión del autor, a partir de una liquidación real del taller):** las órdenes y los pagos se distinguen por color de fila; cada orden se muestra con su número y enlaza a `/ordenes-reparacion/:id`; cada pago enlaza a `/pagos/:id` y muestra su detalle (banco y número de cheque para los medios diferidos, solo el nombre del medio para los demás). Un interruptor "Mostrar movimientos que no afectan el saldo", apagado por defecto, oculta los que no computan; encendidos se ven atenuados. La tabla es el componente común `MovementsTable`, compartido con la liquidación (Req. 30).
* **`detalle` del pago:** lo arma el modelo con un join a `Pago`, `MedioPago` y `Banco` (usa `MedioPago.es_diferido`); la vista `MovimientoCuenta` queda solo para el cálculo contable.

### Contrato de la API (definido por la UI)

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

`tipo_comprobante` ('Orden' | 'Pago') lo deriva el servicio; `estado` es el nombre del estado (el modelo lo resuelve con join, porque la vista solo trae `id_estado`); `detalle` es `null` en las órdenes; los movimientos que no computan conservan el `saldo_acumulado` corrido y la UI muestra "—". Errores: `400` (fecha inválida o `fecha_desde > fecha_hasta`) y `404` (cliente inexistente).

---

### Desglose Atómico de Tareas (WBS)

#### 0. Base de Datos
* *(Sin tareas nuevas)*. Se apoya en la vista `MovimientoCuenta` e índices ya definidos.

#### 1. Capa de Datos (`backend/src/models/AccountMovement.js`)
* **Tarea 1.1:** Implementar `getAccountMovementsByClient(id_cliente)` consultando sobre la vista `MovimientoCuenta`.
* **Tarea 1.2:** Proyectar: identificador de comprobante, fecha, tipo (Orden/Pago), descripción/comprobante, estado, importe, `computa_saldo` y saldo progresivo:

```sql
SUM(CASE 
      WHEN computa_saldo = true AND tipo_movimiento = 'DEBITO' THEN monto 
      WHEN computa_saldo = true AND tipo_movimiento = 'CREDITO' THEN -monto 
      ELSE 0 
    END) OVER (ORDER BY fecha_movimiento ASC, id_movimiento_origen ASC) AS saldo_acumulado
```

* **Tarea 1.3:** Ordenar cronológicamente (`ORDER BY fecha_movimiento ASC`).

#### 2. Capa de Lógica de Negocio (`backend/src/services/accountMovements.service.js`)
* **Tarea 2.1:** Implementar `getMovements(clientId)`.
* **Tarea 2.2 (Validación de Entidad):** `Client.findById(clientId)`; si no existe, `HTTP 404 Not Found`.
* **Tarea 2.3:** Estructurar el DTO con la colección ordenada de transacciones e indicadores contables (no incluye totales agregados — eso lo resuelve el Req. 29).

#### 3. Capa de Exposición
* **Tarea 3.1:** Crear `accountMovements.controller.js`, método `handleGetAccountMovements(req, res)`.
* **Tarea 3.2:** `try/catch` con códigos semánticos.
* **Tarea 3.3:** Declarar `GET /api/accounts/:clientId/movements`.
* **Tarea 3.4:** Registrar el router en `app.js`.

#### 4. Capa de Integración Frontend
* **Tarea 4.1:** Crear `frontend/src/services/accountMovements.service.js`.
* **Tarea 4.2:** Implementar `apiGetAccountMovements(clientId)`.

#### 5. Capa de Presentación (hecha, con datos de ejemplo)
* **Tarea 5.1:** Grilla con componentes comunes (`MovementsTable`, `DataTable`, `Badge`, `Input`, `Checkbox`): Fecha, Tipo, Comprobante, Estado (Badge), Débito, Crédito, Saldo Progresivo, más selector de rango (último mes por defecto), fila "Saldo anterior" e interruptor de movimientos que no afectan el saldo.
* **Tarea 5.2:** Banner informativo fijo: *"El saldo de cuenta corriente contempla únicamente Órdenes de Reparación en estado 'Cerrada' y Pagos en estado 'Aceptado'. Los movimientos en borrador o pendientes se muestran con fines informativos."*
* **Tarea 5.3:** Formato condicional en "Saldo Progresivo": si `computa_saldo = false`, mostrar `—` y aplicar `opacity-60` a la fila.
* **Tarea 5.4:** Manejo de estado reactivo (`isLoading`, error, cliente sin movimientos).

---

### ⚠️ Gestión de Riesgos y Advertencias de Arquitectura

1. **Riesgo de Confusión de Saldos Proyectados vs. Firmes:** el banner y la diferenciación visual por fila son indispensables para evitar reclamos administrativos por parte de clientes que vean movimientos no confirmados.
2. **Reutilización con el Req. 30 (liquidaciones):** el saldo anterior al rango (`AccountMovement.getFirmBalanceBefore`, definido en `Req_30.md`) lo comparten el Req. 34 y el Req. 30. Conviene implementarlo una sola vez, en el primero de los dos que se construya, y validar el rango (formato y `fecha_desde <= fecha_hasta`, 400) igual que en el Req. 30. Esta decisión **modifica las tareas 1.1, 1.2, 2.1, 4.1 y 5.x de este documento** (parámetros de rango, fila de saldo anterior, selector de fechas en `AccountMovementsGrid.jsx` con el último mes preseleccionado y contrato con `saldo_anterior`); se ajustan al implementar el Req. 34, empezando por la UI.
3. **Impacto en el Rendimiento por Window Functions:** verificar que `WHERE id_cliente = ?` se aplique antes de evaluar la función de ventana, para que el cálculo corra solo sobre la partición del cliente consultado.