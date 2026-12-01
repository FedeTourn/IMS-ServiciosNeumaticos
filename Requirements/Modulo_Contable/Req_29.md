**Requerimiento 29: Estado de cuenta**

**Estado de implementación:** resumen por cliente implementado y verificado en todas sus capas (UI, integración, ruta, controlador, servicio y modelo), con pruebas unitarias (`accountSummary.service.test.js`) y de integración (`accountSummary.api.test.js`) aprobadas. Pendiente solo la extensión "consulta de todos los clientes" (ver más abajo).

### Resumen del Requerimiento

Permitir la consulta del saldo firme actual y los totales agregados (débitos confirmados, créditos confirmados) de un cliente, sin traer el detalle línea por línea de cada movimiento. Es una consulta liviana pensada para alimentar tarjetas de resumen y, potencialmente, el listado de clientes.

---

### Backend

* **Model (`AccountSummary.js`):** Consulta agregada (no fila por fila) sobre `OrdenReparacion` y `Pago`, filtrando por `id_cliente`, sumando montos por estado sin necesidad de window function — es una agregación simple, no una serie cronológica.
* **Service (`accountSummary.service.js`):** Valida existencia del cliente y estructura el DTO con los tres valores agregados.
* **Controller (`accountSummary.controller.js`):** Expone `GET /api/accounts/:clientId/summary`.

### Frontend

* **Integración API (`accountSummary.service.js`):** Función `apiGetAccountSummary(clientId)` vía `fetch`.
* **UI (integrada en `AccountStatementPage.jsx`, bloque superior):** Panel de tarjetas (Total Débitos Confirmados, Total Cobrado, Saldo Firme Actual). Sin grilla, sin banner.

---

### Reglas de Negocio Clave

* **Determinismo e Invariancia Contable:** `Saldo = Total Débitos Confirmados − Total Créditos Confirmados`, considerando únicamente OR "Cerrada" y Pagos "Aceptado".
* **Independencia del detalle:** Esta consulta no debe requerir traer ni procesar el listado completo de movimientos; se calcula directamente vía `SUM(...) WHERE estado = ...`, sin necesidad de ordenar cronológicamente ni de función de ventana.

---

### Desglose Atómico de Tareas (WBS)

#### 1. Capa de Datos (`backend/src/models/AccountSummary.js`) (hecha)
* **Tarea 1.1:** Implementar `getSummaryByClient(id_cliente, { estadoOrden, estadoPago })`, con dos sumas independientes ejecutadas en paralelo: `SUM(importe_total) FROM OrdenReparacion WHERE id_cliente = ?` filtrando por estado "Cerrada", y `SUM(monto) FROM Pago WHERE id_cliente = ?` filtrando por estado "Aceptado". El estado se filtra por descripción (join con `EstadoOrdenReparacion` y `EstadoPago`), no por IDs fijos, y los nombres de estado los define el servicio. La columna de la orden es `importe_total` (según `migracion_taller.sql`). Un cliente sin movimientos devuelve ambos totales en 0 (`COALESCE`).

#### 2. Capa de Lógica de Negocio (`backend/src/services/accountSummary.service.js`) (hecha)
* **Tarea 2.1:** Implementar `getSummary(clientId)`.
* **Tarea 2.2 (Validación de Entidad):** Verificar existencia del cliente vía `Client.findById(clientId)`; si no existe, `HTTP 404 Not Found`. Un cliente dado de baja (inactivo) sigue siendo consultable, porque su historial contable no desaparece al desactivarlo.
* **Tarea 2.3:** Calcular `total_debitos_confirmados`, `total_creditos_confirmados`, `saldo_firme_actual` (redondeado a centavos).
* **Tarea 2.4:** Estructurar el DTO de salida (solo estos tres valores + datos de cabecera del cliente).

#### 3. Capa de Exposición (hecha)
* **Tarea 3.1:** Crear `accountSummary.controller.js`, método `handleGetSummary(req, res)`.
* **Tarea 3.2:** `try/catch` con códigos semánticos (`200`, `400`, `404`, `500`).
* **Tarea 3.3:** Declarar `GET /api/accounts/:clientId/summary` en `accountSummary.routes.js`.
* **Tarea 3.4:** Registrar el router en `app.js`.

#### 4. Capa de Integración Frontend (hecha)
* **Tarea 4.1:** Crear `frontend/src/services/accountSummary.service.js` sobre `frontend/src/services/apiClient.js` (nuevo; por ahora solo `apiGet`). Durante el desarrollo de la UI devolvió datos de ejemplo mediante la constante `USE_MOCK`, hoy en `false`.
* **Tarea 4.2:** Implementar `apiGetAccountSummary(clientId)`.

#### 5. Capa de Presentación (hecha)
* **Tarea 5.1:** Bloque de tarjetas con los tres totales mediante el componente común `SummaryCard` (`components/common/`), reutilizable tanto en `AccountStatementPage.jsx` como en el posible listado de clientes.
* **Tarea 5.2:** Manejo de estado reactivo (`isLoading`, error, cliente sin movimientos => saldo 0).

---

### Contrato de la API

`GET /api/accounts/:clientId/summary` responde `200 { success, data }` con:

```json
{
  "cliente": { "id_cliente": 7, "nombre": "Agroservicios del Litoral S.A." },
  "total_debitos_confirmados": 1480000.00,
  "total_creditos_confirmados": 960000.00,
  "saldo_firme_actual": 520000.00
}
```

Errores: `400` si el identificador no es un entero positivo, `404` si el cliente no existe, `500` con mensaje genérico ante fallas internas.

### Acceso desde la UI (decisión del autor)

El estado de cuenta de un cliente se abre con un botón "Cuenta" en la columna Acciones del listado de clientes, que navega a `/estados-cuenta/:id_cliente`. La ruta `/estados-cuenta` (Sidebar) muestra un banner informativo: "Para ver el estado de cuenta de un cliente, ingresá desde el listado de clientes con el botón Cuenta".

### Extensión pendiente: consulta de todos los clientes

Queda registrada como extensión de este requerimiento, sin implementar y no necesaria por ahora:

* Tarjetas con los totales de todos los clientes (mismo formato que las tarjetas de este requerimiento).
* Tabla que muestre cómo impacta cada cliente en el saldo (mismo formato de grilla que el Req. 34).
* Requiere una consulta agregada por cliente (`GROUP BY id_cliente`) y definir filtros y orden; hoy no existe.

---

### Advertencia de Arquitectura

**Performance despreciable:** al ser una agregación directa (`SUM` con `WHERE`, sin `JOIN` cruzado ni función de ventana), esta consulta es sensiblemente más liviana que la del Req. 34, es la que conviene reutilizar en el listado masivo de clientes, nunca la vista completa de movimientos.