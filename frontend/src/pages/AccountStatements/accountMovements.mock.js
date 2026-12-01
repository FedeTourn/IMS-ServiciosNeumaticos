// TEMPORAL: datos de ejemplo para ver la grilla de movimientos sin backend.
// Se borra cuando exista `accountMovements.service.js` (cliente del Req. 34).

// Movimientos con la forma de la vista `MovimientoCuenta`; `estado` es el nombre del estado.
// `detalle` solo existe en los pagos: banco y numero para cheques (medio diferido) o el nombre del medio.
const MOCK_MOVEMENTS = [
    { id_movimiento_origen: 'OR-401', tipo_comprobante: 'Orden', id_orden_reparacion: 401, id_pago: null, detalle: null, fecha_movimiento: '2026-10-05', estado: 'Cerrada', tipo_movimiento: 'DEBITO', monto: 310000, computa_saldo: true },
    { id_movimiento_origen: 'PAG-080', tipo_comprobante: 'Pago', id_orden_reparacion: null, id_pago: 80, detalle: 'Bco Santa Fe N° 48210', fecha_movimiento: '2026-10-14', estado: 'Aceptado', tipo_movimiento: 'CREDITO', monto: 185000, computa_saldo: true },
    { id_movimiento_origen: 'OR-412', tipo_comprobante: 'Orden', id_orden_reparacion: 412, id_pago: null, detalle: null, fecha_movimiento: '2026-11-03', estado: 'Cerrada', tipo_movimiento: 'DEBITO', monto: 480000, computa_saldo: true },
    { id_movimiento_origen: 'PAG-088', tipo_comprobante: 'Pago', id_orden_reparacion: null, id_pago: 88, detalle: 'Transferencia', fecha_movimiento: '2026-11-07', estado: 'Aceptado', tipo_movimiento: 'CREDITO', monto: 300000, computa_saldo: true },
    { id_movimiento_origen: 'OR-419', tipo_comprobante: 'Orden', id_orden_reparacion: 419, id_pago: null, detalle: null, fecha_movimiento: '2026-11-12', estado: 'Cerrada', tipo_movimiento: 'DEBITO', monto: 215000, computa_saldo: true },
    { id_movimiento_origen: 'PAG-091', tipo_comprobante: 'Pago', id_orden_reparacion: null, id_pago: 91, detalle: 'Bco Nación N° 77123', fecha_movimiento: '2026-11-15', estado: 'Pendiente de acreditación', tipo_movimiento: 'CREDITO', monto: 100000, computa_saldo: false },
    { id_movimiento_origen: 'PAG-093', tipo_comprobante: 'Pago', id_orden_reparacion: null, id_pago: 93, detalle: 'Bco Santander N° 30955', fecha_movimiento: '2026-11-18', estado: 'Rechazado', tipo_movimiento: 'CREDITO', monto: 50000, computa_saldo: false },
    { id_movimiento_origen: 'OR-423', tipo_comprobante: 'Orden', id_orden_reparacion: 423, id_pago: null, detalle: null, fecha_movimiento: '2026-11-20', estado: 'Borrador', tipo_movimiento: 'DEBITO', monto: 190000, computa_saldo: false }
];

/**
 * Simula la respuesta del endpoint de movimientos para un rango de fechas: filtra los
 * movimientos del rango, calcula el saldo anterior (solo movimientos que computan, previos a
 * `fecha_desde`) y el saldo acumulado de cada fila, partiendo de ese saldo anterior.
 * @param {{fecha_desde: string, fecha_hasta: string}} range - Rango en formato `YYYY-MM-DD`.
 * @returns {{saldo_anterior: number, movimientos: Array<Object>}} Datos de ejemplo.
 */
export const getMockAccountMovements = ({ fecha_desde, fecha_hasta }) => {
    const signedAmount = (m) => (m.tipo_movimiento === 'DEBITO' ? m.monto : -m.monto);

    const saldo_anterior = MOCK_MOVEMENTS
        .filter((m) => m.computa_saldo && m.fecha_movimiento < fecha_desde)
        .reduce((total, m) => total + signedAmount(m), 0);

    let running = saldo_anterior;
    const movimientos = MOCK_MOVEMENTS
        .filter((m) => m.fecha_movimiento >= fecha_desde && m.fecha_movimiento <= fecha_hasta)
        .map((m) => {
            if (m.computa_saldo) running += signedAmount(m);
            return { ...m, saldo_acumulado: running };
        });

    return { saldo_anterior, movimientos };
};
