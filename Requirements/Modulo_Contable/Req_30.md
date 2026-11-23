**Requerimiento 30: Creación de liquidaciones de estado de cuenta (incluye 30.1, 30.2 y 30.3)**

### Resumen del Requerimiento

Permitir que, desde la pantalla de estado de cuenta de un cliente, el usuario elija un rango de fechas, previsualice la liquidación de ese período y luego la imprima o la exporte a PDF con el mismo contenido que ve en pantalla. La liquidación es un documento **informativo, no fiscal** (la facturación se hace fuera del sistema), que muestra el saldo inicial del período, los movimientos firmes del período y el saldo final.

En esta iteración la liquidación **no se persiste**: se calcula y se muestra en el momento, sin número ni historial de liquidaciones emitidas. Guardarlas queda como mejora futura (ver "Fuera de alcance").

---

### Frontend

* **UI (`SettlementPreview.jsx`, dentro de `AccountStatementPage.jsx`):** selector de rango de fechas, botón "Previsualizar", banner de movimientos excluidos (solo en pantalla), documento de liquidación y botón "Imprimir / Exportar PDF". La impresión usa `@media print` (mismo mecanismo que los comprobantes de recepción y las órdenes de reparación); no se genera PDF en el servidor.
* **Integración API (`settlement.service.js`):** función `apiGetSettlement(clientId, fechaDesde, fechaHasta)` vía `fetch`.

### Backend

* **Controller (`settlement.controller.js`):** expone `GET /api/account-statements/:clientId/settlement?fecha_desde=YYYY-MM-DD&fecha_hasta=YYYY-MM-DD`.
* **Service (`settlement.service.js`):** valida cliente y rango, arma el saldo inicial, calcula el saldo progresivo fila por fila y devuelve el DTO de la liquidación con el listado de movimientos excluidos para el banner.
* **Model (`AccountMovement.js`, ya definido en el Req. 33):** se agregan consultas sobre la vista `MovimientoCuenta` para (a) el saldo firme acumulado anterior a una fecha, (b) los movimientos firmes dentro de un rango y (c) todos los movimientos no firmes del cliente, que el servicio clasifica para el banner.

---

### Reglas de Negocio Clave

* **30.1 – Alcance de la liquidación:** solo incluye órdenes de reparación en estado "Cerrada" y pagos en estado "Aceptado" cuya `fecha_movimiento` esté dentro del período. Se deben cumplir las dos condiciones a la vez: `computa_saldo = true` **y** fecha dentro del rango. El rango es inclusivo en ambos extremos (`fecha_hasta` abarca hasta las 23:59:59 de ese día).
* **Saldo inicial del período:** es el saldo firme acumulado de todos los movimientos con `computa_saldo = true` y `fecha_movimiento` **anterior** a `fecha_desde` (débitos menos créditos). El saldo progresivo de la liquidación arranca desde ese valor, no desde cero. Un cliente con historial previo y sin movimientos en el período obtiene igualmente una liquidación con saldo inicial = saldo final.
* **Identidad contable:** `saldo_final = saldo_inicial + total_débitos_del_período − total_créditos_del_período`. Si no hay movimientos en el período, `saldo_final = saldo_inicial`. Con `fecha_hasta` igual a hoy, `saldo_final` coincide con el saldo firme actual del Req. 29.
* **Fecha de movimiento de una orden:** es la fecha de cierre (`OrdenReparacion.fecha_cierre`), porque es el momento en que la deuda se vuelve exigible (el cliente ya puede retirar o ya retiró lo que debe pagar). `OrdenReparacion` no tiene un campo de fecha de entrega; esa fecha existe solo a nivel `Producto`, por lo que no se usa. Una orden en "Borrador" no genera un movimiento firme: se muestra solo a modo de consulta ("lo que se viene") y no se asienta en la liquidación. Como no tiene fecha de cierre, para ubicarla en un período (solo a efectos de la consulta y del banner de 30.2) se usa `COALESCE(fecha_cierre, fecha_creacion)`.
* **Fecha de movimiento de un pago:** `Pago.fecha_recepcion`, igual que en el Req. 33.
* **30.2 – Advertencia de movimientos no firmes:** la pantalla de previsualización muestra un banner con dos partes. Ninguna impide generar ni imprimir la liquidación.
  * **Dentro del período:** enumera los pagos en estado "Borrador", "Pendiente de acreditación" o "Rechazado" y las órdenes en estado "Borrador" cuya fecha de movimiento cae en el rango (tipo, identificador, fecha, estado e importe).
  * **Anteriores al período:** resume los movimientos accionables con fecha anterior a `fecha_desde` (por ejemplo: "Hay 3 movimientos en borrador o pendientes anteriores al 01/03/2026: 2 órdenes, la más antigua del 12/01/2026, y 1 pago del 05/02/2026"), con el detalle desplegable. Solo se consideran **accionables**: órdenes en "Borrador" y pagos en "Borrador" o "Pendiente de acreditación". Un pago "Rechazado" es un estado final y solo se informa si cae dentro del período.
  * No se avisa de los movimientos no firmes **posteriores** a `fecha_hasta`: la liquidación es un corte a una fecha y tampoco se informan los movimientos firmes posteriores.
* **30.3 – Exclusión de la advertencia del documento:** el banner de 30.2 es solo informativo y no forma parte del documento impreso/exportado; debe quedar oculto en `@media print`.
* **Validaciones:** `fecha_desde` y `fecha_hasta` son obligatorias, con formato de fecha válido y `fecha_desde <= fecha_hasta`; cliente inexistente devuelve 404.
* **Naturaleza del documento:** la liquidación es informativa; no se numera ni se guarda. Cada previsualización recalcula todo desde los datos vigentes, por lo que dos previsualizaciones del mismo rango en momentos distintos pueden diferir si entre ambas se cerró una orden o se aceptó un pago con fecha dentro del rango.

---

### Desglose Atómico de Tareas (WBS)

*(Orden de **afuera hacia adentro**: primero la UI, que define el contrato que necesita el backend; después la integración, controlador, servicio, modelo y base de datos. Dentro de la UI, cada tarea es una funcionalidad acotada que se construye en el orden JSX → helpers → llamada a la API.)*

#### 1. Capa de Presentación (`frontend/src/pages/...`)
* **Tarea 1.1 (Selector de rango y previsualización):** `SettlementPreview.jsx` con campos desde/hasta y botón "Previsualizar"; validación de que desde ≤ hasta antes de llamar a la API; estados reactivos (`isLoading`, error).
* **Tarea 1.2 (Documento de liquidación):** encabezado (taller, cliente, período, fecha de emisión), fila "Saldo inicial", grilla de movimientos (fecha, tipo, identificador, débito, crédito, saldo progresivo) y pie con totales y saldo final. Leyenda "Documento informativo, no válido como factura". Período sin movimientos: se muestra el documento con saldo inicial = saldo final y el texto "Sin movimientos en el período".
* **Tarea 1.3 (Banner de movimientos no firmes, 30.2):** parte "dentro del período" con la lista de excluidos, y parte "anteriores al período" con el resumen (cantidad por tipo y fecha más antigua) y detalle desplegable; visible solo en pantalla; no bloquea la impresión.
* **Tarea 1.4 (Impresión, 30.3):** botón "Imprimir / Exportar PDF" (`window.print()`), deshabilitado hasta que exista una previsualización. Estilos como clases semánticas en `index.css`; `@media print` oculta menú, selector de fechas, botones y banner.

**Contrato que la UI exige al backend (respuesta de `data`):**

```
{
  cliente: { id_cliente, nombre/razón social, cuit },
  periodo: { fecha_desde, fecha_hasta },
  fecha_emision,
  saldo_inicial,
  movimientos: [ { fecha_movimiento, tipo_movimiento, id_movimiento_origen, descripcion, debito, credito, saldo_progresivo } ],
  total_debitos, total_creditos, saldo_final,
  movimientos_excluidos: {
    en_periodo: [ { fecha_movimiento, tipo_movimiento, id_movimiento_origen, estado, monto } ],
    anteriores: [ { fecha_movimiento, tipo_movimiento, id_movimiento_origen, estado, monto } ]
  }
}
```

*(Los nombres exactos se terminan de fijar al implementar la Tarea 1.1; este es el punto de partida derivado de lo que cada bloque de la UI necesita mostrar.)*

#### 2. Capa de Integración Frontend
* **Tarea 2.1:** crear `frontend/src/services/settlement.service.js`.
* **Tarea 2.2:** implementar `apiGetSettlement(clientId, fechaDesde, fechaHasta)`, con el token `Authorization: Bearer` y normalización de errores del backend.

#### 3. Capa de Exposición (`backend`)
* **Tarea 3.1:** `settlement.controller.js`, método `handleGetSettlement(req, res)`: lee `clientId` y los query params, llama al servicio y responde `{ success, message, data }`.
* **Tarea 3.2:** `try/catch` con códigos semánticos (`200`, `400`, `404`, `500`).
* **Tarea 3.3:** declarar `GET /api/account-statements/:clientId/settlement` en `settlement.routes.js` (o en el router de `account-statements` si el Req. 29 ya lo creó).
* **Tarea 3.4:** registrar el router en `app.js`.

#### 4. Capa de Lógica de Negocio (`backend/src/services/settlement.service.js`)
* **Tarea 4.1:** implementar `getSettlement(clientId, fechaDesde, fechaHasta)`.
* **Tarea 4.2 (Validaciones):** verificar existencia del cliente vía `Client.findById(clientId)` (404); validar presencia, formato y orden de las fechas (400).
* **Tarea 4.3:** obtener el saldo inicial y los movimientos firmes del período, y calcular el saldo progresivo de cada fila a partir del saldo inicial.
* **Tarea 4.4:** obtener los movimientos no firmes del cliente y clasificarlos por fecha en `en_periodo` y `anteriores` para el banner de 30.2; en `anteriores` conservar solo los accionables (órdenes "Borrador", pagos "Borrador" o "Pendiente de acreditación") y descartar los posteriores a `fecha_hasta`.
* **Tarea 4.5:** estructurar el DTO según el contrato definido en la UI.

#### 5. Capa de Datos (`backend/src/models/AccountMovement.js`)
* **Tarea 5.1:** `getFirmBalanceBefore(id_cliente, fecha)`: `SUM(CASE WHEN tipo_movimiento = 'DEBITO' THEN monto ELSE -monto END)` sobre `MovimientoCuenta` con `computa_saldo = true` y `fecha_movimiento < ?`; devuelve 0 si no hay filas.
* **Tarea 5.2:** `findFirmByClientAndDateRange(id_cliente, fechaDesde, fechaHasta)`: `computa_saldo = true` y `fecha_movimiento >= ?` y `fecha_movimiento < fechaHasta + 1 día`, ordenado por `fecha_movimiento ASC, id_movimiento_origen ASC`.
* **Tarea 5.3:** `findNonFirmByClient(id_cliente)`: `computa_saldo = false`, sin filtro de fechas, ordenado por `fecha_movimiento ASC`; el servicio los clasifica (período / anteriores).

#### 6. Base de Datos
* **Tarea 6.1:** sin tablas nuevas. Depende de la vista `MovimientoCuenta` del Req. 33 con la salvedad indicada en "Advertencia de Arquitectura" (definición de `fecha_movimiento` para órdenes).

---

### Advertencia de Arquitectura

1. **Dependencia del Req. 33 (ya aplicada en `Req_33.md`):** la vista `MovimientoCuenta` define para las órdenes `COALESCE(fecha_cierre, fecha_creacion) AS fecha_movimiento` y sus índices contemplan `fecha_cierre`. El Req. 34 y el Req. 35 heredan este cambio: una orden en "Borrador" se ubica por su fecha de creación y, al cerrarse, salta a su fecha de cierre.
2. **El saldo progresivo del Req. 34 no sirve tal cual:** su `SUM(...) OVER (...)` acumula solo sobre las filas que devuelve la consulta, así que filtrar por fechas deja de arrancar en el saldo real. Por eso este requerimiento calcula el saldo inicial aparte y el progresivo en el servicio.
3. **Impacto en el Req. 38 (envío por mail de liquidaciones):** al no persistirse la liquidación, el Req. 38 no tendría un documento "creado" al cual engancharse. Se resuelve cuando se decida persistir las liquidaciones; hasta entonces el 38 queda bloqueado.

---

### Estrategia de Tests (Backend)

Siguiendo las dos modalidades de prueba establecidas en `backend/__tests__/` (pruebas unitarias de servicio con mocks vía `jest.mock`, y pruebas de integración con `supertest` contra la base de datos real `DB_NAME_TEST`), se cubren los siguientes casos para la liquidación. Los de integración requieren que la vista `MovimientoCuenta` (Req. 33) exista en `DB_NAME_TEST`.

* **`settlement.service.test.js` (unitario, mockeando `AccountMovement` y `Client` con `jest.mock`):**
  * `getSettlement` debe lanzar `404` si `Client.findById` no encuentra el cliente.
  * `getSettlement` debe lanzar `400` si falta `fecha_desde` o `fecha_hasta`, si alguna tiene un formato inválido (por ejemplo `2026-13-40` o `abc`) y si `fecha_desde` es posterior a `fecha_hasta`.
  * `getSettlement` debe aceptar `fecha_desde` igual a `fecha_hasta` (período de un solo día).
  * `getSettlement` debe tomar el `saldo_inicial` de `AccountMovement.getFirmBalanceBefore` invocado con `fecha_desde`, y arrancar el saldo progresivo desde ese valor (por ejemplo: saldo inicial 1000, una orden de 500 y un pago de 200 deben producir saldos progresivos 1500 y 1300).
  * `getSettlement` debe calcular `total_debitos`, `total_creditos` y `saldo_final = saldo_inicial + total_debitos − total_creditos`.
  * `getSettlement` debe devolver `saldo_final` igual a `saldo_inicial` y `movimientos` vacío cuando el período no tiene movimientos firmes.
  * `getSettlement` debe usar `saldo_inicial = 0` cuando el modelo no devuelve saldo previo (cliente sin historial).
  * `getSettlement` debe evitar errores de punto flotante al sumar importes decimales (por ejemplo `0.1 + 0.2` produce `0.30`).
  * `getSettlement` debe clasificar los movimientos no firmes cuya fecha cae en el rango dentro de `movimientos_excluidos.en_periodo`, incluyendo los pagos "Rechazado".
  * `getSettlement` debe clasificar en `movimientos_excluidos.anteriores` solo los accionables con fecha anterior a `fecha_desde`: órdenes en "Borrador" y pagos en "Borrador" o "Pendiente de acreditación".
  * `getSettlement` debe descartar de `anteriores` un pago "Rechazado" anterior al período.
  * `getSettlement` debe descartar los movimientos no firmes posteriores a `fecha_hasta`.
  * `getSettlement` no debe incluir ningún movimiento no firme dentro de `movimientos` ni sumarlo a los totales.

* **`settlement.controller.test.js` (integración REST con `supertest`, mockeando `SettlementService`):**
  * `GET /api/account-statements/:clientId/settlement` debe responder `200` con la estructura `{ success, message, data }` y pasar `clientId`, `fecha_desde` y `fecha_hasta` al servicio.
  * Debe mapear al código HTTP el `statusCode` de los errores de negocio del servicio (`400` y `404`) y responder `500` ante un error inesperado.

* **`settlement.api.test.js` (integración end-to-end contra `DB_NAME_TEST`, sin mocks; siembra un cliente, órdenes "Cerrada" y "Borrador", y pagos "Aceptado", "Borrador", "Pendiente de acreditación" y "Rechazado" con fechas dentro, antes y después del período):**
  * Debe retornar `400` si faltan las fechas o `fecha_desde > fecha_hasta`, y `404` ante un cliente inexistente.
  * Debe retornar `200` con solo las órdenes "Cerrada" y los pagos "Aceptado" del período, ordenados cronológicamente.
  * Debe incluir los movimientos cuya fecha coincide con `fecha_desde` y con `fecha_hasta` (hasta las 23:59:59 de ese día) y excluir los del día anterior y posterior.
  * Debe calcular `saldo_inicial` solo con los movimientos firmes anteriores a `fecha_desde`.
  * Debe ubicar una orden cerrada dentro del período por su `fecha_cierre` aunque haya sido creada antes: aparece en el período y no en el saldo inicial.
  * Debe informar en `movimientos_excluidos.anteriores` una orden en "Borrador" creada antes del período y no incluirla en `movimientos` ni en el saldo.
  * Debe retornar `200` con `saldo_final` igual a `saldo_inicial` para un cliente con historial previo y sin movimientos en el período.
  * Debe retornar `200` con saldos en cero y listas vacías para un cliente sin ningún movimiento.
  * Cuando exista el Req. 29: con `fecha_hasta` igual a hoy, `saldo_final` debe coincidir con `saldo_firme_actual` de `GET /api/account-statements/:clientId/summary`.

* **Cobertura diferida:** la UI no tiene pruebas automatizadas en el proyecto. Se verifican manualmente la validación del rango en `SettlementPreview.jsx`, el desplegable del banner de "anteriores" y que, al imprimir, el banner (30.3), el selector de fechas y los botones queden ocultos.

### Fuera de alcance (decidido)

* Persistir liquidaciones (tabla, numeración, historial). Se evaluará más adelante.
* Generación de PDF en el servidor.
* Envío por correo electrónico (Req. 38).
