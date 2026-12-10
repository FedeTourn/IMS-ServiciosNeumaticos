import React from 'react';
import MovementsTable from '../../components/common/MovementsTable';
import { formatCurrency, formatDate } from '../../utils/format';

/**
 * Documento de la liquidacion (Req. 30): encabezado, movimientos firmes del periodo con su saldo
 * progresivo, totales y saldo final. Es la parte de la pantalla que se imprime.
 * @param {Object} props - Propiedades del componente.
 * @param {Object} props.settlement - Liquidacion devuelta por `apiGetSettlement`.
 */
const SettlementDocument = ({ settlement }) => {
    const { cliente, periodo, fecha_emision, movimientos } = settlement;

    return (
        <article className="document">
            <header className="document-header">
                <div>
                    <h2 className="document-title">Liquidación de Cuenta Corriente</h2>
                    <p>Fecha: {formatDate(fecha_emision)}</p>
                </div>
                <div className="document-issuer">
                    <strong>SERVICIOS NEUMÁTICOS</strong>
                    <p>Ing. Mauricio Tourn - CUIT: 20-23240839-2</p>
                    <p>CEL. 0342 155 422425 - Email: ingmtourn@yahoo.com.ar</p>
                    <p>IVA RESPONSABLE INSCRIPTO - Inicio de Act.: 01/03/2008</p>
                </div>
            </header>

            <section>
                <h3 className="section-title">Datos del Cliente</h3>
                <dl className="document-fields">
                    <dt>Cliente:</dt>
                    <dd>{cliente.nombre}</dd>
                    {cliente.cuit && (
                        <>
                            <dt>CUIT:</dt>
                            <dd>{cliente.cuit}</dd>
                        </>
                    )}
                    <dt>Domicilio:</dt>
                    <dd>{cliente.direccion || 'No especificado'}</dd>
                    <dt>Período:</dt>
                    <dd>{formatDate(periodo.fecha_desde)} al {formatDate(periodo.fecha_hasta)}</dd>
                </dl>
            </section>

            <MovementsTable
                movements={movimientos}
                openingBalance={settlement.saldo_inicial}
                openingDate={periodo.fecha_desde}
                variant="document"
            />

            {movimientos.length === 0 && <p className="section-hint">Sin movimientos en el período.</p>}

            <dl className="document-totals">
                <dt>Total débitos</dt>
                <dd>{formatCurrency(settlement.total_debitos)}</dd>
                <dt>Total créditos</dt>
                <dd>{formatCurrency(settlement.total_creditos)}</dd>
                <dt className="document-total--final">Saldo final</dt>
                <dd className="document-total--final">{formatCurrency(settlement.saldo_final)}</dd>
            </dl>

            <footer className="document-footnote">Documento informativo, no válido como factura.</footer>
        </article>
    );
};

export default SettlementDocument;
