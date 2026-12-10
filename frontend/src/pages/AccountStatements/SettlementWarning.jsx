import React from 'react';
import { Link } from 'react-router-dom';
import Message from '../../components/common/Message';
import Disclosure from '../../components/common/Disclosure';
import DataTable from '../../components/common/DataTable';
import { formatCurrency, formatDate } from '../../utils/format';

const COLUMNS = [
    { key: 'fecha', label: 'Fecha', render: (row) => formatDate(row.fecha_movimiento) },
    { key: 'comprobante', label: 'Comprobante', render: renderVoucher },
    { key: 'estado', label: 'Estado', render: (row) => row.estado },
    { key: 'importe', label: 'Importe', align: 'right', render: (row) => formatCurrency(row.monto) }
];

/**
 * Aviso de los movimientos que la liquidacion no incluye por no ser firmes: los del
 * periodo, listados, y los anteriores todavia accionables, resumidos con el detalle desplegable.
 * Es solo informativo y no forma parte del documento. Sin movimientos excluidos no muestra nada.
 * @param {Object} props - Propiedades del componente.
 * @param {{en_periodo: Array<Object>, anteriores: Array<Object>}} props.excluded - Movimientos
 * excluidos, cada grupo en orden cronologico.
 * @param {string} props.periodStart - Inicio del periodo (`YYYY-MM-DD`).
 */
const SettlementWarning = ({ excluded, periodStart }) => {
    const { en_periodo: inPeriod, anteriores: previous } = excluded;
    if (inPeriod.length === 0 && previous.length === 0) return null;

    return (
        <Message variant="warning">
            <div className="section-stack">
                {inPeriod.length > 0 && (
                    <div>
                        <p className="font-bold">Movimientos del período que no se incluyen en la liquidación:</p>
                        <ExcludedTable movements={inPeriod} />
                    </div>
                )}

                {previous.length > 0 && (
                    <div>
                        <p>{buildPreviousSummary(previous, periodStart)}</p>
                        <Disclosure label="Ver detalle">
                            <ExcludedTable movements={previous} />
                        </Disclosure>
                    </div>
                )}
            </div>
        </Message>
    );
};

/** Detalle de un grupo de movimientos excluidos. */
const ExcludedTable = ({ movements }) => (
    <DataTable columns={COLUMNS} rows={movements} getRowKey={(row) => row.id_movimiento_origen} />
);

/**
 * Resumen de los movimientos anteriores al periodo: cantidad por tipo y fecha mas antigua.
 * @param {Array<Object>} movements - Movimientos anteriores, en orden cronologico.
 * @param {string} periodStart - Inicio del periodo (`YYYY-MM-DD`).
 * @returns {string}
 */
function buildPreviousSummary(movements, periodStart) {
    const orders = movements.filter((m) => m.tipo_comprobante === 'Orden');
    const payments = movements.filter((m) => m.tipo_comprobante === 'Pago');
    const groups = [
        describeGroup(orders, 'orden', 'órdenes', 'la más antigua'),
        describeGroup(payments, 'pago', 'pagos', 'el más antiguo')
    ].filter(Boolean);
    const noun = movements.length === 1 ? 'movimiento' : 'movimientos';

    return `Hay ${movements.length} ${noun} en borrador o pendientes anteriores al ${formatDate(periodStart)}: ${groups.join(' y ')}.`;
}

/**
 * Describe un grupo de movimientos del mismo tipo.
 * @param {Array<Object>} group - Movimientos del tipo, en orden cronologico.
 * @param {string} singular - Nombre del tipo en singular.
 * @param {string} plural - Nombre del tipo en plural.
 * @param {string} oldestLabel - Expresion para el mas antiguo, segun el genero del tipo.
 * @returns {string|null} Descripcion, o `null` si el grupo esta vacio.
 */
function describeGroup(group, singular, plural, oldestLabel) {
    if (group.length === 0) return null;
    const oldestDate = formatDate(group[0].fecha_movimiento);

    return group.length === 1
        ? `1 ${singular} (del ${oldestDate})`
        : `${group.length} ${plural} (${oldestLabel} del ${oldestDate})`;
}

/**
 * Celda de comprobante: enlace a la orden o al pago, para poder resolverlo.
 * @param {Object} row - Movimiento excluido.
 * @returns {React.ReactNode} Enlace al comprobante.
 */
function renderVoucher(row) {
    return row.tipo_comprobante === 'Orden'
        ? <Link className="table-link" to={`/ordenes-reparacion/${row.id_orden_reparacion}`}>Orden N° {row.id_orden_reparacion}</Link>
        : <Link className="table-link" to={`/pagos/${row.id_pago}`}>Pago · {row.detalle}</Link>;
}

export default SettlementWarning;
