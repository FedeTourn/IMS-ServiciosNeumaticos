import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGetAccountsSummary } from '../../services/accountSummary.service';
import PageHeader from '../../components/common/PageHeader';
import SummaryCard from '../../components/common/SummaryCard';
import SearchInput from '../../components/common/SearchInput';
import DataTable from '../../components/common/DataTable';
import Message from '../../components/common/Message';
import Button from '../../components/common/Button';
import { formatCurrency } from '../../utils/format';

// Orden por defecto: los clientes que mas deben primero
const DEFAULT_SORT = { sortBy: 'saldo', sortOrder: 'DESC' };

/**
 * Estados de cuenta de todos los clientes (extension del Req. 29): totales generales y cuanto
 * aporta cada cliente al saldo. Los totales no cambian con la busqueda.
 */
const AccountStatementsPage = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [{ sortBy, sortOrder }, setSort] = useState(DEFAULT_SORT);
    const [accounts, setAccounts] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Descarta la respuesta de una busqueda anterior que llegue tarde
        let isStale = false;
        const loadAccounts = async () => {
            try {
                const data = await apiGetAccountsSummary({ search, sort_by: sortBy, sort_order: sortOrder });
                if (isStale) return;
                setAccounts(data);
                setError(null);
            } catch (err) {
                if (!isStale) setError(err.message);
            }
        };
        loadAccounts();
        return () => { isStale = true; };
    }, [search, sortBy, sortOrder]);

    // Invierte el sentido si la columna ya es la activa; si no, ordena por ella en forma ascendente
    const toggleSort = (column) => setSort((current) => ({
        sortBy: column,
        sortOrder: current.sortBy === column && current.sortOrder === 'ASC' ? 'DESC' : 'ASC'
    }));

    const columns = buildColumns((id) => navigate(`/estados-cuenta/${id}`));

    return (
        <div className="space-y-6">
            <PageHeader title="Estados de cuenta" subtitle="Todos los clientes" />

            {error && <Message variant="error">{error}</Message>}
            {!accounts && !error && <Message>Cargando estados de cuenta...</Message>}
            {accounts && <TotalCards totals={accounts.totales} />}

            <SearchInput
                label="Buscar cliente"
                placeholder="Nombre del cliente"
                defaultValue={search}
                onSearch={setSearch}
            />

            {accounts && (
                <DataTable
                    columns={columns}
                    rows={accounts.clientes}
                    getRowKey={(row) => row.id_cliente}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={toggleSort}
                    emptyMessage="No hay clientes con movimientos para mostrar."
                />
            )}
        </div>
    );
};

/** Panel con los totales de todos los clientes. */
const TotalCards = ({ totals }) => (
    <div className="summary-card-grid">
        <SummaryCard
            label="Total débitos confirmados"
            value={formatCurrency(totals.total_debitos_confirmados)}
            caption="Órdenes de reparación cerradas"
        />
        <SummaryCard
            label="Total cobrado"
            value={formatCurrency(totals.total_creditos_confirmados)}
            caption="Pagos aceptados"
        />
        <SummaryCard
            variant="highlight"
            label="Saldo firme total"
            value={formatCurrency(totals.saldo_firme_actual)}
            caption="Débitos confirmados − cobrado"
        />
    </div>
);

/**
 * Columnas de la grilla de clientes. Las `key` de las columnas ordenables son los valores
 * de `sort_by` que acepta la API.
 * @param {function(number)} onOpenAccount - Abre el estado de cuenta de un cliente.
 * @returns {Array<Object>} Definicion de columnas para `DataTable`.
 */
const buildColumns = (onOpenAccount) => [
    { key: 'nombre', label: 'Cliente', sortable: true, render: (row) => row.nombre },
    {
        key: 'total_debitos', label: 'Débitos', align: 'right', sortable: true,
        render: (row) => formatCurrency(row.total_debitos_confirmados)
    },
    {
        key: 'total_creditos', label: 'Cobrado', align: 'right', sortable: true,
        render: (row) => formatCurrency(row.total_creditos_confirmados)
    },
    {
        key: 'saldo', label: 'Saldo', align: 'right', sortable: true,
        render: (row) => formatCurrency(row.saldo_firme_actual)
    },
    {
        key: 'acciones', label: 'Acciones', align: 'right',
        render: (row) => (
            <Button variant="secondary" size="sm" onClick={() => onOpenAccount(row.id_cliente)}>
                Ver
            </Button>
        )
    }
];

export default AccountStatementsPage;
