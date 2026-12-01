import React from 'react';
import Message from '../../components/common/Message';

/**
 * Pantalla general de Estados de Cuenta. Por ahora solo orienta al usuario hacia el
 * listado de clientes, desde donde se accede al estado de cuenta de cada uno.
 */
const AccountStatementsPage = () => (
    <div className="max-w-3xl mx-auto">
        <Message variant="info">
            Para ver el estado de cuenta de un cliente, ingresá desde el listado de clientes con el botón Cuenta.
        </Message>
    </div>
);

export default AccountStatementsPage;
