import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MovementsTable from '../../components/common/MovementsTable';
import Input from '../../components/common/Input';
import Checkbox from '../../components/common/Checkbox';
import Button from '../../components/common/Button';
import Message from '../../components/common/Message';
import { apiGetAccountMovements } from '../../services/account.service';

const BANNER_TEXT = "El saldo de cuenta corriente contempla únicamente Órdenes de Reparación en estado 'Cerrada' y Pagos en estado 'Aceptado'. Los movimientos en borrador o pendientes se muestran con fines informativos.";

/**
 * Consulta de movimientos de cuenta de un cliente (Req. 34): selector de rango, interruptor para
 * mostrar los movimientos que no afectan el saldo (apagado por defecto) y la tabla de movimientos.
 * @param {Object} props - Propiedades del componente.
 * @param {number|string} props.clientId - Cliente cuyos movimientos se consultan.
 */
const AccountMovementsGrid = ({ clientId }) => {
    const navigate = useNavigate();
    const [range, setRange] = useState(getLastMonthRange);
    const [appliedRange, setAppliedRange] = useState(range);
    const [showNonComputing, setShowNonComputing] = useState(false);

    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Descarta la respuesta de un rango anterior que llegue tarde
        let isStale = false;
        const loadMovements = async () => {
            try {
                const response = await apiGetAccountMovements(clientId, appliedRange);
                if (isStale) return;
                setData(response);
                setError(null);
            } catch (err) {
                if (!isStale) setError(err.message);
            }
        };
        loadMovements();
        return () => { isStale = true; };
    }, [clientId, appliedRange]);

    const movements = data?.movimientos ?? [];
    const visibleMovements = showNonComputing ? movements : movements.filter((m) => m.computa_saldo);

    const handleRangeChange = (field) => (event) =>
        setRange((prev) => ({ ...prev, [field]: event.target.value }));

    const isRangeValid = range.fecha_desde && range.fecha_hasta && range.fecha_desde <= range.fecha_hasta;

    return (
        <section className="section-stack">
            <h2 className="section-title">Movimientos</h2>

            <div className="filter-bar">
                <Input label="Desde" type="date" value={range.fecha_desde} onChange={handleRangeChange('fecha_desde')} />
                <Input label="Hasta" type="date" value={range.fecha_hasta} onChange={handleRangeChange('fecha_hasta')} />
                <Button disabled={!isRangeValid} onClick={() => setAppliedRange(range)}>Consultar</Button>
                {/* Liquida el período consultado (el que muestra la tabla), no lo que se esté editando */}
                <Button variant="secondary" onClick={() => navigate(buildSettlementPath(clientId, appliedRange))}>
                    Generar liquidación
                </Button>
            </div>

            <Checkbox
                label="Mostrar movimientos que no afectan el saldo"
                checked={showNonComputing}
                onChange={(event) => setShowNonComputing(event.target.checked)}
            />

            <Message>{BANNER_TEXT}</Message>

            {error && <Message variant="error">{error}</Message>}
            {!data && !error && <Message>Cargando movimientos...</Message>}

            {data && !error && (
                <MovementsTable
                    movements={visibleMovements}
                    openingBalance={data.saldo_anterior}
                    openingDate={data.periodo.fecha_desde}
                />
            )}

            {data && !error && visibleMovements.length === 0 && (
                <p className="section-hint">{buildEmptyHint(data.movimientos.length)}</p>
            )}
        </section>
    );
};

/**
 * Ruta de la liquidacion de un cliente para un periodo (Req. 30).
 * @param {number|string} clientId - Identificador del cliente.
 * @param {{fecha_desde: string, fecha_hasta: string}} range - Periodo a liquidar.
 * @returns {string} Ruta con las fechas en la query.
 */
function buildSettlementPath(clientId, range) {
    return `/estados-cuenta/${clientId}/liquidacion?${new URLSearchParams(range)}`;
}

/**
 * Texto cuando no hay movimientos visibles: distingue un periodo vacio de uno con movimientos ocultos.
 * @param {number} totalCount - Cantidad de movimientos del periodo, sin filtrar.
 * @returns {string} Aviso para el usuario.
 */
function buildEmptyHint(totalCount) {
    return totalCount === 0
        ? 'No hay movimientos en el período seleccionado.'
        : 'No hay movimientos que afecten el saldo en el período. Activá la opción de arriba para ver los demás.';
}

/**
 * Rango por defecto: desde hace un mes hasta hoy, en formato `YYYY-MM-DD`.
 * @returns {{fecha_desde: string, fecha_hasta: string}} Rango del ultimo mes.
 */
function getLastMonthRange() {
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    // Si ese dia no existe en el mes anterior (31 de marzo), usa el ultimo dia de ese mes
    if (monthAgo.getDate() !== today.getDate()) monthAgo.setDate(0);
    return { fecha_desde: toIsoDate(monthAgo), fecha_hasta: toIsoDate(today) };
}

/**
 * Convierte una fecha a `YYYY-MM-DD` usando la fecha local (no UTC).
 * @param {Date} date - Fecha a convertir.
 * @returns {string} Fecha en formato ISO sin hora.
 */
function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

export default AccountMovementsGrid;
