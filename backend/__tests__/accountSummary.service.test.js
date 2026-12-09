const AccountSummaryService = require('../src/services/accountSummary.service');
const Client = require('../src/models/Client');
const AccountSummary = require('../src/models/AccountSummary');

jest.mock('../src/models/Client');
jest.mock('../src/models/AccountSummary');

describe('AccountSummaryService Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('debe calcular el saldo firme como débitos confirmados menos créditos confirmados', async () => {
        Client.findById.mockResolvedValue({ id_cliente: 7, nombre: 'Cliente Test', is_active: 1 });
        AccountSummary.getSummaryByClient.mockResolvedValue({ total_debitos: 1480000, total_creditos: 960000 });

        const result = await AccountSummaryService.getSummary(7);

        expect(result).toEqual({
            cliente: { id_cliente: 7, nombre: 'Cliente Test' },
            total_debitos_confirmados: 1480000,
            total_creditos_confirmados: 960000,
            saldo_firme_actual: 520000
        });
    });

    it('debe pedir al modelo solo los estados que computan: orden "Cerrada" y pago "Aceptado"', async () => {
        Client.findById.mockResolvedValue({ id_cliente: 7, nombre: 'Cliente Test', is_active: 1 });
        AccountSummary.getSummaryByClient.mockResolvedValue({ total_debitos: 0, total_creditos: 0 });

        await AccountSummaryService.getSummary(7);

        expect(AccountSummary.getSummaryByClient).toHaveBeenCalledWith(7, {
            estadoOrden: 'Cerrada',
            estadoPago: 'Aceptado'
        });
    });

    it('debe devolver saldo 0 para un cliente sin movimientos', async () => {
        Client.findById.mockResolvedValue({ id_cliente: 8, nombre: 'Sin Movimientos', is_active: 1 });
        AccountSummary.getSummaryByClient.mockResolvedValue({ total_debitos: 0, total_creditos: 0 });

        const result = await AccountSummaryService.getSummary(8);

        expect(result.saldo_firme_actual).toBe(0);
    });

    it('debe redondear el saldo a centavos para evitar residuos de punto flotante', async () => {
        Client.findById.mockResolvedValue({ id_cliente: 7, nombre: 'Cliente Test', is_active: 1 });
        AccountSummary.getSummaryByClient.mockResolvedValue({ total_debitos: 0.3, total_creditos: 0.1 });

        const result = await AccountSummaryService.getSummary(7);

        // 0.3 - 0.1 = 0.19999999999999998 en punto flotante
        expect(result.saldo_firme_actual).toBe(0.2);
    });

    it('debe lanzar un error 404 si el cliente no existe y no consultar los totales', async () => {
        Client.findById.mockResolvedValue(null);

        await expect(AccountSummaryService.getSummary(999)).rejects.toMatchObject({ statusCode: 404 });
        expect(AccountSummary.getSummaryByClient).not.toHaveBeenCalled();
    });

    it('debe permitir consultar el estado de cuenta de un cliente inactivo', async () => {
        Client.findById.mockResolvedValue({ id_cliente: 9, nombre: 'Cliente de Baja', is_active: 0 });
        AccountSummary.getSummaryByClient.mockResolvedValue({ total_debitos: 1000, total_creditos: 400 });

        const result = await AccountSummaryService.getSummary(9);

        expect(result.saldo_firme_actual).toBe(600);
    });

    describe('getAllSummaries', () => {
        beforeEach(() => {
            AccountSummary.getTotals.mockResolvedValue({ total_debitos: 1500, total_creditos: 500 });
            AccountSummary.findAllByClient.mockResolvedValue([
                { id_cliente: 7, nombre: 'Cliente Test', total_debitos: 0.3, total_creditos: 0.1 }
            ]);
        });

        it('debe armar los totales y el saldo de cada cliente redondeado a centavos', async () => {
            const result = await AccountSummaryService.getAllSummaries({});

            expect(result).toEqual({
                totales: {
                    total_debitos_confirmados: 1500,
                    total_creditos_confirmados: 500,
                    saldo_firme_actual: 1000
                },
                clientes: [{
                    id_cliente: 7,
                    nombre: 'Cliente Test',
                    total_debitos_confirmados: 0.3,
                    total_creditos_confirmados: 0.1,
                    saldo_firme_actual: 0.2
                }]
            });
        });

        it.each([
            ['sin criterios', {}, { search: null, sortBy: 'saldo', sortOrder: 'DESC' }],
            ['con valores no permitidos', { search: '   ', sort_by: 'cuit', sort_order: 'X' },
                { search: null, sortBy: 'saldo', sortOrder: 'DESC' }],
            ['con valores válidos', { search: ' agro ', sort_by: 'nombre', sort_order: 'asc' },
                { search: 'agro', sortBy: 'nombre', sortOrder: 'ASC' }]
        ])('debe normalizar los criterios %s', async (_, criteria, esperado) => {
            await AccountSummaryService.getAllSummaries(criteria);

            expect(AccountSummary.findAllByClient).toHaveBeenCalledWith(esperado);
        });
    });
});
