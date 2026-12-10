**Requerimiento 30: Creación de liquidaciones de estado de cuenta (incluye 30.1, 30.2 y 30.3)**

**Estado de implementación:** implementado en todas sus capas, con pruebas de integración (`settlement.db.test.js`) aprobadas.

### Resumen del Requerimiento

Permitir que, desde el estado de cuenta de un cliente, el usuario genere la liquidación del período que está consultando, la previsualice y la imprima o la exporte a PDF. La liquidación es un documento **informativo, no fiscal** (la facturación se hace fuera del sistema), que muestra el saldo inicial del período, los movimientos firmes del período, los totales y el saldo final.

La liquidación **no se persiste**: se calcula y se muestra en el momento, sin número ni historial de liquidaciones emitidas.

---

### Frontend

* **Acceso (`AccountMovementsGrid.jsx`):** el botón "Generar liquidación" toma el período consultado en la grilla de movimientos y abre la ruta `/estados-cuenta/:id_cliente/liquidacion?fecha_desde=&fecha_hasta=`.
* **Pantalla (`SettlementPage.jsx`):** valida el período, consulta la liquidación y muestra el aviso, el documento y el botón "Imprimir / Exportar PDF", deshabilitado hasta que haya datos.
* **Documento (`SettlementDocument.jsx`):**
  * membrete del taller, igual al de las órdenes de reparación, con la fecha de emisión;
  * datos del cliente: nombre, CUIT (solo si lo tiene cargado), domicilio y período;
  * tabla con fecha, tipo, comprobante, débito, crédito y saldo progresivo, que comienza con la fila "Saldo inicial". Las órdenes se identifican por su número; los pagos, por su detalle, y se distinguen con fondo gris;
  * totales de débitos y créditos, saldo final y la leyenda "Documento informativo, no válido como factura".
* **Aviso (`SettlementWarning.jsx`):** movimientos no firmes excluidos, con enlaces a cada comprobante.
* **Impresión:** se usa la impresión del navegador (`@media print`), que deja visible solo el documento.
* **Integración API (`account.service.js`):** `apiGetSettlement(clientId, fechaDesde, fechaHasta)`.

### Backend

* **Controller y ruta (`account.controller.js`, `account.routes.js`):** `handleGetSettlement` expone `GET /api/accounts/:clientId/settlement`.
* **Service (`account.service.js`):** `getSettlement` valida las fechas y el cliente, calcula el saldo progresivo desde el saldo inicial, suma los totales y clasifica los movimientos excluidos.
* **Model (`Account.js`):** sobre la vista `MovimientoCuenta`, `getFirmBalanceBefore` (saldo inicial), `findByClientAndDateRange` (movimientos del período) y `findNonFirmBefore` (no firmes anteriores).
* **Base de datos:** sin cambios.

---

### Reglas de Negocio Clave

* **30.1 – Alcance:** el documento incluye solo órdenes de reparación en estado "Cerrada" y pagos en estado "Aceptado" cuya fecha de movimiento cae dentro del período. El rango es inclusivo en ambos extremos.
* **Fecha de movimiento:** en una orden es la fecha de cierre, cuando la deuda se vuelve exigible; en un pago, la fecha de recepción. Una orden en "Borrador" se ubica por su fecha de creación, solo a efectos del aviso.
* **Saldo inicial:** saldo firme acumulado (débitos menos créditos) anterior a la fecha desde.
* **Identidad contable:** `saldo_final = saldo_inicial + total_débitos − total_créditos`. Sin movimientos en el período, la liquidación se emite igual, con saldo final igual al inicial.
* **30.2 – Aviso de movimientos no firmes:** no impide generar ni imprimir la liquidación.
  * Del período: se listan todos (órdenes en "Borrador"; pagos en "Borrador", "Pendiente de acreditación" o "Rechazado").
  * Anteriores al período: se resumen solo los que todavía pueden resolverse (órdenes en "Borrador"; pagos en "Borrador" o "Pendiente de acreditación"), con el detalle desplegable.
  * Posteriores al período: no se informan.
* **30.3 – Exclusión del aviso:** el aviso se muestra en pantalla y no forma parte del documento impreso.
* **Sin persistencia:** cada liquidación se calcula con los datos vigentes, por lo que dos emisiones del mismo período pueden diferir si entre ambas se cerró una orden o se aceptó un pago.

---

### Contrato de la API

`GET /api/accounts/:clientId/settlement?fecha_desde=YYYY-MM-DD&fecha_hasta=YYYY-MM-DD` (ambas fechas obligatorias) responde `200 { success, data }` con:

```
{
  cliente: { id_cliente, nombre, cuit, direccion },
  periodo: { fecha_desde, fecha_hasta },
  fecha_emision,
  saldo_inicial,
  movimientos: [ { id_movimiento_origen, tipo_comprobante, id_orden_reparacion, id_pago, detalle,
                   fecha_movimiento, estado, tipo_movimiento, monto, computa_saldo, saldo_acumulado } ],
  total_debitos, total_creditos, saldo_final,
  movimientos_excluidos: { en_periodo: [ ... ], anteriores: [ ... ] }
}
```

Errores: `400` (identificador inválido, fechas faltantes, inválidas o invertidas), `404` (cliente inexistente) y `500` (falla interna).

---

### Verificación

Las pruebas de integración cubren: movimientos incluidos y extremos del período; saldo inicial, saldo progresivo, totales y saldo final; coincidencia con el saldo firme actual; clasificación de los movimientos excluidos; clientes sin movimientos y errores `400` y `404`. La interfaz y la impresión se verifican manualmente.

---

### Fuera de alcance

* Persistir las liquidaciones (tabla, numeración, historial).
* Generar el PDF en el servidor.
* Enviar la liquidación por correo electrónico (Req. 38), que requiere definir antes si las liquidaciones se persisten.
