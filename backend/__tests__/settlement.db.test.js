const request = require('supertest');
const app = require('../src/app');
const { pool: db } = require('../src/config/db.config');

// Requiere que la vista `MovimientoCuenta` exista en la base de test.
describe('Liquidación de cuenta (Req. 30) - Pruebas contra la base de test', () => {

    beforeAll(async () => {
        // NOTA: Asegúrate de que NODE_ENV sea 'test' para no borrar producción.
        if (process.env.NODE_ENV === 'test') {
            await db.execute('SET FOREIGN_KEY_CHECKS = 0;');
            for (const tabla of ['Pago', 'OrdenReparacion', 'Cliente', 'CategoriaCliente', 'EstadoOrdenReparacion', 'EstadoPago', 'MedioPago', 'Banco']) {
                await db.execute(`TRUNCATE TABLE ${tabla};`);
            }
            await db.execute('SET FOREIGN_KEY_CHECKS = 1;');

            await db.execute("INSERT INTO CategoriaCliente (id_categoria, nombre_categoria) VALUES (1, 'Categoria Test')");
            await db.execute("INSERT INTO EstadoOrdenReparacion (id_estado_orden, nombre) VALUES (1, 'Borrador'), (2, 'Cerrada')");
            await db.execute("INSERT INTO EstadoPago (id_estado_pago, nombre) VALUES (1, 'Borrador'), (2, 'Aceptado'), (3, 'Pendiente de acreditación'), (4, 'Rechazado')");
            await db.execute("INSERT INTO MedioPago (id_medio_pago, nombre, es_diferido) VALUES (1, 'Efectivo', 0)");
            await db.execute(`INSERT INTO Cliente (id_cliente, nombre, cuit, direccion, categoria) VALUES
                (1, 'Cliente Completo', '30-111', 'Calle 123', 1),
                (2, 'Cliente Solo Historial', '30-222', NULL, 1),
                (3, 'Cliente Sin Movimientos', '30-333', NULL, 1)`);

            // El período de las pruebas es noviembre de 2026
            await db.execute(`INSERT INTO OrdenReparacion (id_orden_reparacion, id_cliente, id_estado_orden, importe_total, fecha_creacion, fecha_cierre) VALUES
                (1, 1, 2, 100000, '2026-10-20 08:00:00', '2026-10-25 10:00:00'),
                (2, 1, 2, 200000, '2026-10-28 08:00:00', '2026-11-01 00:00:00'),
                (3, 1, 2, 50000.50, '2026-11-29 08:00:00', '2026-11-30 23:59:59'),
                (4, 1, 2, 999, '2026-11-29 08:00:00', '2026-12-01 00:00:00'),
                (5, 1, 1, 7000, '2026-10-10 08:00:00', NULL),
                (6, 1, 1, 8000, '2026-11-10 08:00:00', NULL),
                (7, 1, 1, 9000, '2026-12-05 08:00:00', NULL),
                (8, 2, 2, 5000, '2026-09-01 08:00:00', '2026-09-02 10:00:00')`);

            await db.execute(`INSERT INTO Pago (id_pago, id_cliente, id_estado_pago, id_medio_pago, monto, fecha_recepcion) VALUES
                (1, 1, 2, 1, 30000, '2026-10-31'),
                (2, 1, 2, 1, 120000, '2026-11-15'),
                (3, 1, 4, 1, 1000, '2026-10-05'),
                (4, 1, 3, 1, 2000, '2026-10-06'),
                (5, 1, 4, 1, 3000, '2026-11-12'),
                (6, 1, 1, 1, 4000, '2026-10-07')`);
        }
    });

    afterAll(async () => {
        await db.end();
    });

    /** Pide la liquidación de un cliente; por defecto, de noviembre de 2026. */
    const pedirLiquidacion = (clientId, query = 'fecha_desde=2026-11-01&fecha_hasta=2026-11-30') =>
        request(app).get(`/api/accounts/${clientId}/settlement?${query}`);

    const ids = (movimientos) => movimientos.map((m) => m.id_movimiento_origen);

    it('debe incluir solo los movimientos firmes del período, con los dos extremos completos', async () => {
        const res = await pedirLiquidacion(1);

        expect(res.statusCode).toBe(200);
        expect(ids(res.body.data.movimientos)).toEqual(['OR-2', 'PAG-2', 'OR-3']);
    });

    it('debe calcular saldo inicial, saldo progresivo, totales y saldo final', async () => {
        const { data } = (await pedirLiquidacion(1)).body;

        expect(data.saldo_inicial).toBe(70000);
        expect(data.movimientos.map((m) => m.saldo_acumulado)).toEqual([270000, 150000, 200000.5]);
        expect(data.total_debitos).toBe(250000.5);
        expect(data.total_creditos).toBe(120000);
        expect(data.saldo_final).toBe(200000.5);
    });

    it('debe devolver los datos del cliente y el período', async () => {
        const { data } = (await pedirLiquidacion(1)).body;

        expect(data.cliente).toEqual({ id_cliente: 1, nombre: 'Cliente Completo', cuit: '30-111', direccion: 'Calle 123' });
        expect(data.periodo).toEqual({ fecha_desde: '2026-11-01', fecha_hasta: '2026-11-30' });
    });

    it('debe informar todos los movimientos no firmes del período, incluidos los rechazados', async () => {
        const { data } = (await pedirLiquidacion(1)).body;

        expect(ids(data.movimientos_excluidos.en_periodo)).toEqual(['OR-6', 'PAG-5']);
    });

    it('debe informar de los anteriores solo los accionables, sin los rechazados ni los posteriores', async () => {
        const { data } = (await pedirLiquidacion(1)).body;

        expect(ids(data.movimientos_excluidos.anteriores)).toEqual(['PAG-4', 'PAG-6', 'OR-5']);
    });

    it('debe coincidir con el saldo firme actual cuando el período llega hasta el final', async () => {
        const liquidacion = await pedirLiquidacion(1, 'fecha_desde=2026-11-01&fecha_hasta=2099-12-31');
        const resumen = await request(app).get('/api/accounts/1/summary');

        expect(liquidacion.body.data.saldo_final).toBe(resumen.body.data.saldo_firme_actual);
    });

    it.each([
        ['con historial previo y sin movimientos en el período', 2, 5000],
        ['sin ningún movimiento', 3, 0]
    ])('debe emitir la liquidación de un cliente %s', async (_caso, clientId, saldo) => {
        const { data } = (await pedirLiquidacion(clientId)).body;

        expect(data.movimientos).toEqual([]);
        expect(data.saldo_inicial).toBe(saldo);
        expect(data.saldo_final).toBe(saldo);
    });

    it.each([
        ['sin fechas', 1, '', 400],
        ['sin fecha_hasta', 1, 'fecha_desde=2026-11-01', 400],
        ['con una fecha inexistente', 1, 'fecha_desde=2026-13-40&fecha_hasta=2026-11-30', 400],
        ['con las fechas invertidas', 1, 'fecha_desde=2026-11-30&fecha_hasta=2026-11-01', 400],
        ['de un cliente inexistente', 9999, 'fecha_desde=2026-11-01&fecha_hasta=2026-11-30', 404]
    ])('debe rechazar el pedido %s', async (_caso, clientId, query, status) => {
        const res = await pedirLiquidacion(clientId, query);

        expect(res.statusCode).toBe(status);
        expect(res.body.success).toBe(false);
    });
});
