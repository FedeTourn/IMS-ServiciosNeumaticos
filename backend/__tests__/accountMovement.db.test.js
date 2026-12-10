const request = require('supertest');
const app = require('../src/app');
const AccountMovementService = require('../src/services/account.service');
const { pool: db } = require('../src/config/db.config');

// Requiere que la vista `MovimientoCuenta` exista en la base de test (ver script de la vista).
describe('Movimientos de cuenta (vista MovimientoCuenta) - Pruebas contra la base de test', () => {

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
            await db.execute("INSERT INTO MedioPago (id_medio_pago, nombre, es_diferido) VALUES (1, 'Efectivo', 0), (2, 'Cheque', 1)");
            await db.execute("INSERT INTO Banco (id_banco, nombre) VALUES (1, 'Santa Fe')");
            await db.execute(`INSERT INTO Cliente (id_cliente, nombre, cuit, categoria) VALUES
                (1, 'Cliente Con Movimientos', '30-111', 1),
                (2, 'Otro Cliente', '30-222', 1)`);

            // Cliente 1: orden cerrada (cierre 03/11), borrador (20/11) y borrador sin importe (22/11)
            await db.execute(`INSERT INTO OrdenReparacion (id_orden_reparacion, id_cliente, id_estado_orden, importe_total, fecha_creacion, fecha_cierre) VALUES
                (1, 1, 2, 480000, '2026-11-01 08:00:00', '2026-11-03 10:00:00'),
                (2, 1, 1, 190000, '2026-11-20 09:00:00', NULL),
                (3, 1, 1, NULL, '2026-11-22 09:00:00', NULL),
                (4, 2, 2, 70000, '2026-11-02 08:00:00', '2026-11-04 10:00:00')`);

            // Cliente 1: cheque aceptado (07/11) y pago en efectivo pendiente (15/11)
            await db.execute(`INSERT INTO Pago (id_pago, id_cliente, id_estado_pago, id_medio_pago, monto, fecha_recepcion, numero_comprobante, id_banco) VALUES
                (1, 1, 2, 2, 300000, '2026-11-07', '48210', 1),
                (2, 1, 3, 1, 100000, '2026-11-15', NULL, NULL),
                (3, 2, 2, 1, 20000, '2026-11-10', NULL, NULL)`);
        }
    });

    afterAll(async () => {
        await db.end();
    });

    it('debe devolver los movimientos del cliente en orden cronológico ascendente', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);

        expect(result.map((m) => m.id_movimiento_origen)).toEqual(['OR-1', 'PAG-1', 'PAG-2', 'OR-2', 'OR-3']);
    });

    it('debe tratar las órdenes como débitos y los pagos como créditos', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);

        result.forEach((m) => {
            expect(m.tipo_movimiento).toBe(m.id_orden_reparacion ? 'DEBITO' : 'CREDITO');
        });
    });

    it('debe marcar computa_saldo solo para órdenes "Cerrada" y pagos "Aceptado"', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);
        const computa = Object.fromEntries(result.map((m) => [m.id_movimiento_origen, m.computa_saldo]));

        expect(computa).toEqual({ 'OR-1': true, 'PAG-1': true, 'PAG-2': false, 'OR-2': false, 'OR-3': false });
    });

    it('debe ubicar la orden cerrada por su fecha de cierre y el borrador por su fecha de creación', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);
        const fechas = Object.fromEntries(result.map((m) => [m.id_movimiento_origen, m.fecha_movimiento]));

        expect(fechas['OR-1']).toBe('2026-11-03');
        expect(fechas['OR-2']).toBe('2026-11-20');
        expect(fechas['PAG-1']).toBe('2026-11-07');
    });

    it('debe exponer el estado como nombre', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);
        const estados = Object.fromEntries(result.map((m) => [m.id_movimiento_origen, m.estado]));

        expect(estados).toMatchObject({ 'OR-1': 'Cerrada', 'OR-2': 'Borrador', 'PAG-1': 'Aceptado', 'PAG-2': 'Pendiente de acreditación' });
    });

    it('debe armar el detalle del pago: banco y número para cheques, nombre del medio para los demás, null en órdenes', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);
        const detalles = Object.fromEntries(result.map((m) => [m.id_movimiento_origen, m.detalle]));

        expect(detalles).toEqual({ 'OR-1': null, 'PAG-1': 'Santa Fe N° 48210', 'PAG-2': 'Efectivo', 'OR-2': null, 'OR-3': null });
    });

    it('debe tomar como 0 el importe nulo de una orden', async () => {
        const result = await AccountMovementService.getMovementsByClient(1);

        expect(result.find((m) => m.id_movimiento_origen === 'OR-3').monto).toBe(0);
    });

    it('debe incluir completo el día de fecha_hasta y excluir el posterior', async () => {
        const incluida = await AccountMovementService.getMovementsByClient(1, { fecha_hasta: '2026-11-03' });
        const excluida = await AccountMovementService.getMovementsByClient(1, { fecha_hasta: '2026-11-02' });

        expect(incluida.map((m) => m.id_movimiento_origen)).toEqual(['OR-1']);
        expect(excluida).toEqual([]);
    });

    it('debe respetar fecha_desde de forma inclusiva', async () => {
        const result = await AccountMovementService.getMovementsByClient(1, { fecha_desde: '2026-11-07', fecha_hasta: '2026-11-15' });

        expect(result.map((m) => m.id_movimiento_origen)).toEqual(['PAG-1', 'PAG-2']);
    });

    it('no debe incluir movimientos de otros clientes', async () => {
        const result = await AccountMovementService.getMovementsByClient(2);

        expect(result.map((m) => m.id_movimiento_origen)).toEqual(['OR-4', 'PAG-3']);
    });

    describe('GET /api/accounts/:clientId/movements', () => {
        it('debe devolver el saldo anterior y el saldo acumulado de cada movimiento del período', async () => {
            const res = await request(app)
                .get('/api/accounts/1/movements?fecha_desde=2026-11-07&fecha_hasta=2026-11-30');

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.cliente).toEqual({ id_cliente: 1, nombre: 'Cliente Con Movimientos' });
            expect(res.body.data.saldo_anterior).toBe(480000);
            expect(res.body.data.movimientos.map((m) => m.id_movimiento_origen)).toEqual(['PAG-1', 'PAG-2', 'OR-2', 'OR-3']);
            expect(res.body.data.movimientos.map((m) => m.saldo_acumulado)).toEqual([180000, 180000, 180000, 180000]);
        });

        it.each([
            ['/api/accounts/abc/movements', 400],
            ['/api/accounts/1/movements?fecha_desde=2026-11-10&fecha_hasta=2026-11-01', 400],
            ['/api/accounts/9999/movements', 404]
        ])('debe rechazar %s con %i', async (url, status) => {
            const res = await request(app).get(url);

            expect(res.statusCode).toBe(status);
            expect(res.body.success).toBe(false);
        });
    });

    // Req. 35. Debe quedar al final del archivo: modifica los datos que usan las pruebas anteriores.
    describe('Actualización de movimientos al modificar un borrador', () => {
        const URL_MOVIMIENTOS = '/api/accounts/1/movements?fecha_desde=2026-11-01&fecha_hasta=2026-11-30';
        const SALDO_FIRME = 180000; // OR-1 cerrada (480000) - PAG-1 aceptado (300000)

        beforeAll(async () => {
            if (process.env.NODE_ENV === 'test') {
                await db.execute('SET FOREIGN_KEY_CHECKS = 0;');
                await db.execute('TRUNCATE TABLE Producto;');
                await db.execute('SET FOREIGN_KEY_CHECKS = 1;');

                // Catálogos que exige la válvula: se insertan solo si la base de test no los tiene.
                // El estado 3 ("Reparado") es el que asigna la edición de la orden.
                await db.execute("INSERT IGNORE INTO EstadoProducto (id_estado, nombre) VALUES (1, 'Recibido'), (3, 'Reparado')");
                await db.execute("INSERT IGNORE INTO TipoProducto (id_tipo, nombre) VALUES (1, 'Tipo Test')");
                await db.execute("INSERT IGNORE INTO ModeloProducto (id_modelo, nombre, tipo) VALUES (1, 'Modelo Test', 1)");

                await db.execute('INSERT INTO Producto (id_producto, id_cliente, estado, modelo, id_orden_reparacion) VALUES (10, 1, 1, 1, 2)');
                await db.execute(`INSERT INTO Pago (id_pago, id_cliente, id_estado_pago, id_medio_pago, monto, fecha_recepcion) VALUES
                    (4, 1, 1, 1, 50000, '2026-11-25')`);
            }
        });

        /** Consulta los movimientos del cliente y devuelve el indicado junto con el saldo final. */
        const consultarMovimiento = async (idOrigen) => {
            const res = await request(app).get(URL_MOVIMIENTOS);
            const { movimientos } = res.body.data;

            return {
                movimiento: movimientos.find((m) => m.id_movimiento_origen === idOrigen),
                saldoFinal: movimientos[movimientos.length - 1].saldo_acumulado
            };
        };

        it('debe reflejar el nuevo importe y fecha de un pago en "Borrador" sin alterar el saldo firme', async () => {
            const res = await request(app)
                .put('/api/payments/4')
                .send({ monto: 65000, fecha_recepcion: '2026-11-26' });
            expect(res.statusCode).toBe(200);

            const { movimiento, saldoFinal } = await consultarMovimiento('PAG-4');

            expect(movimiento).toMatchObject({ monto: 65000, fecha_movimiento: '2026-11-26', computa_saldo: false });
            expect(saldoFinal).toBe(SALDO_FIRME);
        });

        it('debe reflejar el nuevo importe de una orden en "Borrador" sin alterar el saldo firme', async () => {
            const res = await request(app)
                .put('/api/repair-orders/2')
                .send({ items: [{ id_producto: 10, precio_final: 250000 }], es_cerrada: false });
            expect(res.statusCode).toBe(200);

            const { movimiento, saldoFinal } = await consultarMovimiento('OR-2');

            expect(movimiento).toMatchObject({ monto: 250000, computa_saldo: false });
            expect(saldoFinal).toBe(SALDO_FIRME);
        });
    });
});
