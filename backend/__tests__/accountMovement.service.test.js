const AccountMovementService = require('../src/services/accountMovement.service');
const Client = require('../src/models/Client');
const AccountMovement = require('../src/models/AccountMovement');

jest.mock('../src/models/Client');
jest.mock('../src/models/AccountMovement');

describe('AccountMovementService Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        Client.findById.mockResolvedValue({ id_cliente: 1, nombre: 'Cliente Test', is_active: 1 });
        AccountMovement.findByClientAndDateRange.mockResolvedValue([]);
    });

    it('debe lanzar 404 si el cliente no existe y no consultar los movimientos', async () => {
        Client.findById.mockResolvedValue(null);

        await expect(AccountMovementService.getMovementsByClient(999)).rejects.toMatchObject({ statusCode: 404 });
        expect(AccountMovement.findByClientAndDateRange).not.toHaveBeenCalled();
    });

    it('debe permitir consultar a un cliente inactivo', async () => {
        Client.findById.mockResolvedValue({ id_cliente: 9, nombre: 'De Baja', is_active: 0 });

        await expect(AccountMovementService.getMovementsByClient(9)).resolves.toEqual([]);
    });

    it.each(['2026-13-40', 'abc', '2026-2-3', '2026-02-30'])(
        'debe lanzar 400 si fecha_desde tiene un formato o valor inválido (%s)',
        async (invalidDate) => {
            await expect(AccountMovementService.getMovementsByClient(1, { fecha_desde: invalidDate }))
                .rejects.toMatchObject({ statusCode: 400 });
            expect(AccountMovement.findByClientAndDateRange).not.toHaveBeenCalled();
        }
    );

    it('debe lanzar 400 si fecha_hasta es inválida', async () => {
        await expect(AccountMovementService.getMovementsByClient(1, { fecha_hasta: '2026-13-40' }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it('debe lanzar 400 si fecha_desde es posterior a fecha_hasta', async () => {
        await expect(AccountMovementService.getMovementsByClient(1, { fecha_desde: '2026-11-10', fecha_hasta: '2026-11-01' }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it('debe aceptar fecha_desde igual a fecha_hasta (período de un solo día)', async () => {
        await AccountMovementService.getMovementsByClient(1, { fecha_desde: '2026-11-10', fecha_hasta: '2026-11-10' });

        expect(AccountMovement.findByClientAndDateRange).toHaveBeenCalledWith(1, {
            fecha_desde: '2026-11-10',
            fecha_hasta_exclusiva: '2026-11-11'
        });
    });

    it.each([
        ['2026-11-30', '2026-12-01'],
        ['2026-12-31', '2027-01-01'],
        ['2028-02-28', '2028-02-29']
    ])('debe pasar al modelo el día siguiente a fecha_hasta como límite exclusivo (%s -> %s)', async (hasta, expected) => {
        await AccountMovementService.getMovementsByClient(1, { fecha_hasta: hasta });

        expect(AccountMovement.findByClientAndDateRange).toHaveBeenCalledWith(1, {
            fecha_desde: null,
            fecha_hasta_exclusiva: expected
        });
    });

    it('debe consultar sin límites cuando no se informan fechas', async () => {
        await AccountMovementService.getMovementsByClient(1);

        expect(AccountMovement.findByClientAndDateRange).toHaveBeenCalledWith(1, {
            fecha_desde: null,
            fecha_hasta_exclusiva: null
        });
    });

    it('debe convertir monto a número y computa_saldo a booleano', async () => {
        AccountMovement.findByClientAndDateRange.mockResolvedValue([
            { id_movimiento_origen: 'OR-1', monto: '480000.00', computa_saldo: 1 },
            { id_movimiento_origen: 'PAG-1', monto: '100000.00', computa_saldo: 0 }
        ]);

        const result = await AccountMovementService.getMovementsByClient(1);

        expect(result).toEqual([
            { id_movimiento_origen: 'OR-1', monto: 480000, computa_saldo: true },
            { id_movimiento_origen: 'PAG-1', monto: 100000, computa_saldo: false }
        ]);
    });
});
