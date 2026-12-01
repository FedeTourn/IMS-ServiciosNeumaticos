const request = require('supertest');
const app = require('../src/app');
const { pool: db } = require('../src/config/db.config');

describe('Módulo de Estado de Cuenta (Resumen) - Pruebas de Integración', () => {

    beforeAll(async () => {
        // NOTA: Asegúrate de que NODE_ENV sea 'test' para no borrar producción.
        if (process.env.NODE_ENV === 'test') {
            await db.execute('SET FOREIGN_KEY_CHECKS = 0;');
            for (const tabla of ['Pago', 'OrdenReparacion', 'Cliente', 'CategoriaCliente', 'EstadoOrdenReparacion', 'EstadoPago', 'MedioPago']) {
                await db.execute(`TRUNCATE TABLE ${tabla};`);
            }
            await db.execute('SET FOREIGN_KEY_CHECKS = 1;');

            await db.execute("INSERT INTO CategoriaCliente (id_categoria, nombre_categoria) VALUES (1, 'Categoria Test')");
            await db.execute("INSERT INTO EstadoOrdenReparacion (id_estado_orden, nombre) VALUES (1, 'Borrador'), (2, 'Cerrada')");
            await db.execute("INSERT INTO EstadoPago (id_estado_pago, nombre) VALUES (1, 'Borrador'), (2, 'Aceptado'), (3, 'Pendiente de acreditación'), (4, 'Rechazado')");
            await db.execute("INSERT INTO MedioPago (id_medio_pago, nombre, es_diferido) VALUES (1, 'Efectivo', 0)");

            // Cliente 1: con movimientos; 2: sin movimientos; 3: inactivo con movimientos
            await db.execute(`INSERT INTO Cliente (id_cliente, nombre, cuit, categoria, activo) VALUES
                (1, 'Cliente Con Movimientos', '30-111', 1, 1),
                (2, 'Cliente Sin Movimientos', '30-222', 1, 1),
                (3, 'Cliente Inactivo', '30-333', 1, 0)`);

            // Cliente 1: cerradas 480000 + 215000 (computan); borrador 190000 (no computa)
            await db.execute(`INSERT INTO OrdenReparacion (id_cliente, id_estado_orden, importe_total) VALUES
                (1, 2, 480000), (1, 2, 215000), (1, 1, 190000), (3, 2, 50000)`);

            // Cliente 1: aceptado 300000 (computa); borrador, pendiente y rechazado no computan
            await db.execute(`INSERT INTO Pago (id_cliente, id_estado_pago, id_medio_pago, monto, fecha_recepcion) VALUES
                (1, 2, 1, 300000, '2026-11-07'),
                (1, 1, 1, 70000, '2026-11-08'),
                (1, 3, 1, 100000, '2026-11-15'),
                (1, 4, 1, 50000, '2026-11-18'),
                (3, 2, 1, 20000, '2026-11-10')`);
        }
    });

    afterAll(async () => {
        await db.end();
    });

    it('debe devolver los totales confirmados y el saldo firme considerando solo OR Cerrada y Pagos Aceptado', async () => {
        const res = await request(app).get('/api/accounts/1/summary');

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toEqual({
            cliente: { id_cliente: 1, nombre: 'Cliente Con Movimientos' },
            total_debitos_confirmados: 695000,
            total_creditos_confirmados: 300000,
            saldo_firme_actual: 395000
        });
    });

    it('debe devolver los tres valores en 0 para un cliente sin movimientos', async () => {
        const res = await request(app).get('/api/accounts/2/summary');

        expect(res.statusCode).toBe(200);
        expect(res.body.data).toMatchObject({
            total_debitos_confirmados: 0,
            total_creditos_confirmados: 0,
            saldo_firme_actual: 0
        });
    });

    it('debe permitir consultar a un cliente inactivo', async () => {
        const res = await request(app).get('/api/accounts/3/summary');

        expect(res.statusCode).toBe(200);
        expect(res.body.data.saldo_firme_actual).toBe(30000);
    });

    it('debe retornar 404 si el cliente no existe', async () => {
        const res = await request(app).get('/api/accounts/9999/summary');

        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
    });

    it('debe retornar 400 si el identificador del cliente no es un entero positivo', async () => {
        const res = await request(app).get('/api/accounts/abc/summary');

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });
});
