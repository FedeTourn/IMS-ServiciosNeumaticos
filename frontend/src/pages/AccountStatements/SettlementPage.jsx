import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Message from '../../components/common/Message';
import { apiGetSettlement } from '../../services/account.service';
import { formatDate } from '../../utils/format';
import SettlementDocument from './SettlementDocument';
import SettlementWarning from './SettlementWarning';

/**
 * Previsualizacion de la liquidacion de un cliente (Req. 30). El periodo llega en la query
 * (`fecha_desde` y `fecha_hasta`), tomado de la consulta de movimientos. La liquidacion no se
 * guarda: se calcula cada vez que se ingresa.
 */
const SettlementPage = () => {
    const { id_cliente } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const fechaDesde = searchParams.get('fecha_desde');
    const fechaHasta = searchParams.get('fecha_hasta');

    const [settlement, setSettlement] = useState(null);
    const [error, setError] = useState(null);

    // La query se puede editar a mano, por eso se valida aunque la pantalla anterior ya lo haga
    const isRangeValid = Boolean(fechaDesde && fechaHasta && fechaDesde <= fechaHasta);

    useEffect(() => {
        if (!isRangeValid) return undefined;
        // Descarta la respuesta de un periodo anterior que llegue tarde
        let isStale = false;
        const loadSettlement = async () => {
            setSettlement(null);
            setError(null);
            try {
                const response = await apiGetSettlement(id_cliente, fechaDesde, fechaHasta);
                if (!isStale) setSettlement(response);
            } catch (err) {
                if (!isStale) setError(err.message);
            }
        };
        loadSettlement();
        return () => { isStale = true; };
    }, [id_cliente, fechaDesde, fechaHasta, isRangeValid]);

    const subtitle = settlement
        ? `${settlement.cliente.nombre} · ${formatDate(fechaDesde)} al ${formatDate(fechaHasta)}`
        : undefined;

    return (
        <div className="space-y-6">
            {/* Al imprimir solo queda el documento (Req. 30.3) */}
            <div className="no-print">
                <PageHeader title="Liquidación" subtitle={subtitle}>
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/estados-cuenta/${id_cliente}`)}>
                        Volver al estado de cuenta
                    </Button>
                </PageHeader>
            </div>

            {!isRangeValid && <Message variant="error">El período indicado no es válido.</Message>}
            {isRangeValid && !settlement && !error && <Message>Generando liquidación...</Message>}
            {error && <Message variant="error">{error}</Message>}
            {isRangeValid && settlement && (
                <>
                    <div className="no-print">
                        <SettlementWarning excluded={settlement.movimientos_excluidos} periodStart={fechaDesde} />
                    </div>
                    <SettlementDocument settlement={settlement} />
                </>
            )}

            <div className="action-bar no-print">
                <Button disabled={!isRangeValid || !settlement} onClick={() => window.print()}>
                    Imprimir / Exportar PDF
                </Button>
            </div>
        </div>
    );
};

export default SettlementPage;
