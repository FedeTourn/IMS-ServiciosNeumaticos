import React from 'react';
import { Link } from 'react-router-dom';
import DataTable from './DataTable';
import Badge from './Badge';
import { formatCurrency, formatDate } from '../../utils/format';

// Color de la etiqueta segun el estado del comprobante (claves literales, igual que los nombres de estado)
const STATE_TONES = {
    'Cerrada': 'success',
    'Aceptado': 'success',
    'Borrador': 'neutral',
    'Pendiente de acreditación': 'warning',
    'Rechazado': 'danger'
};

// Color de fondo de la fila segun el tipo de comprobante
const TYPE_TINTS = {
    'Orden': 'tint-blue',
    'Pago': 'tint-amber'
};

/**
 * Tabla de movimientos de cuenta de un cliente, compartida por la consulta de movimientos (Req. 34)
 * y la liquidacion (Req. 30). Distingue ordenes y pagos por color de fila, enlaza cada comprobante
 * a su pantalla y atenua los movimientos que no computan en el saldo. La primera fila muestra el
 * saldo previo al periodo.
 * @param {Object} props - Propiedades del componente.
 * @param {Array<Object>} props.movements - Movimientos a mostrar (ya filtrados). Cada uno trae
 * `id_movimiento_origen`, `tipo_comprobante` ('Orden'|'Pago'), `id_orden_reparacion`, `id_pago`,
 * `detalle` (texto del pago), `fecha_movimiento` (`YYYY-MM-DD`), `estado`, `tipo_movimiento`
 * ('DEBITO'|'CREDITO'), `monto`, `computa_saldo` y `saldo_acumulado`.
 * @param {number} props.openingBalance - Saldo firme acumulado antes del periodo.
 * @param {string} props.openingDate - Inicio del periodo (`YYYY-MM-DD`), fecha de la fila de saldo previo.
 * @param {string} [props.openingLabel='Saldo anterior'] - Texto de la fila de saldo previo
 * (por ejemplo "Saldo inicial" en una liquidacion).
 */
const MovementsTable = ({ movements, openingBalance, openingDate, openingLabel = 'Saldo anterior' }) => {
    const rows = [
        { kind: 'opening', id_movimiento_origen: 'saldo-previo', fecha_movimiento: openingDate, saldo_acumulado: openingBalance },
        ...movements
    ];

    const columns = [
        { key: 'fecha', label: 'Fecha', render: (row) => formatDate(row.fecha_movimiento) },
        { key: 'tipo', label: 'Tipo', render: (row) => row.kind === 'opening' ? openingLabel : row.tipo_comprobante },
        { key: 'comprobante', label: 'Comprobante', render: renderVoucher },
        { key: 'estado', label: 'Estado', render: (row) => row.kind === 'opening' ? '' : <Badge tone={STATE_TONES[row.estado]}>{row.estado}</Badge> },
        { key: 'debito', label: 'Débito', align: 'right', render: (row) => row.tipo_movimiento === 'DEBITO' ? formatCurrency(row.monto) : '' },
        { key: 'credito', label: 'Crédito', align: 'right', render: (row) => row.tipo_movimiento === 'CREDITO' ? formatCurrency(row.monto) : '' },
        { key: 'saldo', label: 'Saldo progresivo', align: 'right', render: renderBalance }
    ];

    return (
        <DataTable
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.id_movimiento_origen}
            getRowVariant={getRowVariant}
        />
    );
};

/**
 * Celda de comprobante: enlace a la orden (con su numero) o al pago (con su detalle).
 * @param {Object} row - Fila de la tabla.
 * @returns {React.ReactNode} Enlace al comprobante, o vacio en la fila de saldo previo.
 */
function renderVoucher(row) {
    if (row.kind === 'opening') return '';
    if (row.tipo_comprobante === 'Orden') {
        return <Link className="table-link" to={`/ordenes-reparacion/${row.id_orden_reparacion}`}>N° {row.id_orden_reparacion}</Link>;
    }
    return <Link className="table-link" to={`/pagos/${row.id_pago}`}>{row.detalle}</Link>;
}

/**
 * Celda de saldo progresivo: muestra "—" si el movimiento no computa en el saldo.
 * @param {Object} row - Fila de la tabla.
 * @returns {string} Saldo formateado o "—".
 */
function renderBalance(row) {
    if (row.kind === 'opening') return formatCurrency(row.saldo_acumulado);
    return row.computa_saldo ? formatCurrency(row.saldo_acumulado) : '—';
}

/**
 * Variantes visuales de la fila: el saldo previo se resalta; el resto toma el color de su tipo
 * y se atenua si no computa en el saldo.
 * @param {Object} row - Fila de la tabla.
 * @returns {Array<string>|string} Variantes de la fila.
 */
function getRowVariant(row) {
    if (row.kind === 'opening') return 'highlight';
    return row.computa_saldo ? [TYPE_TINTS[row.tipo_comprobante]] : [TYPE_TINTS[row.tipo_comprobante], 'muted'];
}

export default MovementsTable;
