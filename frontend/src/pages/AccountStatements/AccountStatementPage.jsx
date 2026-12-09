import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiGetAccountSummary } from '../../services/account.service';
import PageHeader from '../../components/common/PageHeader';
import SummaryCard from '../../components/common/SummaryCard';
import Message from '../../components/common/Message';
import Button from '../../components/common/Button';
import AccountMovementsGrid from './AccountMovementsGrid';
import { formatCurrency } from '../../utils/format';

/**
 * Estado de cuenta de un cliente: resumen de saldo firme con los totales confirmados.
 * Solo computan las ordenes de reparacion "Cerrada" y los pagos "Aceptado" (Req. 29).
 */
const AccountStatementPage = () => {
    const { id_cliente } = useParams();
    const navigate = useNavigate();
    const [summary, setSummary] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadSummary = async () => {
            setIsLoading(true);
            try {
                setSummary(await apiGetAccountSummary(id_cliente));
                setError(null);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        loadSummary();
    }, [id_cliente]);

    return (
        <div className="space-y-6">
            <PageHeader title="Estado de cuenta" subtitle={summary?.cliente?.nombre}>
                <Button variant="secondary" size="sm" onClick={() => navigate('/clientes')}>
                    Volver a clientes
                </Button>
            </PageHeader>

            {isLoading && <Message>Cargando estado de cuenta...</Message>}
            {error && <Message variant="error">{error}</Message>}
            {summary && !isLoading && <SummaryCards summary={summary} />}
            {summary && !isLoading && <AccountMovementsGrid clientId={id_cliente} />}
        </div>
    );
};

/** Panel con los tres totales del resumen. */
const SummaryCards = ({ summary }) => (
    <div className="summary-card-grid">
        <SummaryCard
            label="Total débitos confirmados"
            value={formatCurrency(summary.total_debitos_confirmados)}
            caption="Órdenes de reparación cerradas"
        />
        <SummaryCard
            label="Total cobrado"
            value={formatCurrency(summary.total_creditos_confirmados)}
            caption="Pagos aceptados"
        />
        <SummaryCard
            variant="highlight"
            label="Saldo firme actual"
            value={formatCurrency(summary.saldo_firme_actual)}
            caption="Débitos confirmados − cobrado"
        />
    </div>
);

export default AccountStatementPage;
