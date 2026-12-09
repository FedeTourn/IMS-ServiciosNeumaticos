const AccountMovementService = require('../src/services/account.service');
const Client = require('../src/models/Client');
const AccountMovement = require('../src/models/Account');

jest.mock('../src/models/Client');
jest.mock('../src/models/Account');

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

    describe('getAccountStatement', () => {
        beforeEach(() => {
            AccountMovement.getFirmBalanceBefore.mockResolvedValue(1000);
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it('debe acumular el saldo desde el saldo anterior, avanzando solo con lo que computa', async () => {
            AccountMovement.findByClientAndDateRange.mockResolvedValue([
                { id_orden_reparacion: 1, id_pago: null, tipo_movimiento: 'DEBITO', monto: '500.00', computa_saldo: 1 },
                { id_orden_reparacion: null, id_pago: 2, tipo_movimiento: 'CREDITO', monto: '900.00', computa_saldo: 0 },
                { id_orden_reparacion: null, id_pago: 3, tipo_movimiento: 'CREDITO', monto: '200.00', computa_saldo: 1 }
            ]);

            const result = await AccountMovementService.getAccountStatement(1, {
                fecha_desde: '2026-11-01', fecha_hasta: '2026-11-30'
            });

            expect(result.cliente).toEqual({ id_cliente: 1, nombre: 'Cliente Test' });
            expect(result.periodo).toEqual({ fecha_desde: '2026-11-01', fecha_hasta: '2026-11-30' });
            expect(result.saldo_anterior).toBe(1000);
            expect(result.movimientos.map((m) => m.saldo_acumulado)).toEqual([1500, 1500, 1300]);
            expect(result.movimientos.map((m) => m.tipo_comprobante)).toEqual(['Orden', 'Pago', 'Pago']);
            expect(AccountMovement.getFirmBalanceBefore).toHaveBeenCalledWith(1, '2026-11-01');
        });

        it('debe usar el último mes cuando no se informan fechas, ajustando el fin de mes', async () => {
            jest.useFakeTimers().setSystemTime(new Date(2026, 2, 31, 12));

            const result = await AccountMovementService.getAccountStatement(1);

            expect(result.periodo).toEqual({ fecha_desde: '2026-02-28', fecha_hasta: '2026-03-31' });
        });

        it('debe completar fecha_desde con un mes antes de fecha_hasta', async () => {
            const result = await AccountMovementService.getAccountStatement(1, { fecha_hasta: '2026-11-15' });

            expect(result.periodo).toEqual({ fecha_desde: '2026-10-15', fecha_hasta: '2026-11-15' });
        });

        it('debe lanzar 400 si fecha_hasta es inválida, sin consultar saldos', async () => {
            await expect(AccountMovementService.getAccountStatement(1, { fecha_hasta: 'abc' }))
                .rejects.toMatchObject({ statusCode: 400 });
            expect(AccountMovement.getFirmBalanceBefore).not.toHaveBeenCalled();
        });
    });
});
