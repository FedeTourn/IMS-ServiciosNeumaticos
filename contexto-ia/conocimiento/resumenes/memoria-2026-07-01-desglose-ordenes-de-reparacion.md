# Desglose de tareas Órdenes de reparación
Fuente: contexto-ia/referencia/Memoria de proyecto.md, líneas 743-772 · proveedor no indicado (texto de memoria redactado con asistencia de IA) · 01/07/2026

## De qué trató
Diseño de la creación de órdenes de reparación (Req. 25): regla de negocio central, transacción, cotización y UI.

## Decisiones tomadas
- La orden de reparación funciona como un remito de trabajo finalizado: al crearla, los productos vinculados pasan a 'Reparado' o 'No Reparable' y el precio final se consolida en `Producto`. (Req. 25)
- Alcance incremental: la gestión de repuestos se desvincula del flujo de creación de la orden de forma temporal, hasta implementar el módulo de repuestos.
- Nueva entidad `EstadoOrdenReparacion` con 'Abierta' y 'Cerrada'; al cerrarla queda inmutable. La regla está en `repairOrder.service.js`.
- Unit of Work: el servicio abre la transacción y propaga `connection` a `RepairOrder.create` y `Product.updateForRepairOrder`; el DAO de la orden no toca `Producto`.
- Cotización: consulta consolidada que une Producto, ModeloProducto, TipoProducto, Cliente y PrecioPorCategoria y devuelve un DTO plano con el precio sugerido (Eager Loading, un endpoint de lectura específico, sin joins en memoria).
- Endpoint `/api/repair-orders/products-by-client/:id_cliente`; el cliente usa `repairOrder.service.js` y `CreateRepairOrderPage.jsx`.
- Los subtotales se calculan en el estado derivado del cliente.
- `RepairOrderController`: valida la forma (Fail-Fast) y devuelve 201/400.
- UI: `ConfirmationModal` con `backdrop-blur` antes de "Guardar y Cerrar" (acción irreversible).
- Tests: Jest con mocks (incluido rollback) y Supertest sobre un esquema MySQL aislado (`NODE_ENV=test`).

## Descartado
- Resolver precios en el cliente (muchas peticiones, expone reglas comerciales).
- Lazy Loading por evento.
- Reutilizar flujos de consulta existentes con joins en Node o en React.

## Requisitos y reglas de negocio
- Crear una orden transiciona los productos a 'Reparado' o 'No Reparable' y fija su precio.
- Una orden 'Cerrada' no admite más cambios.
- El precio sugerido depende de la categoría del cliente.

## Requisitos relacionados
Req. 25 (Hecho). Req. 62 (precios).

## Archivos y módulos tocados
`repairOrder.service.js` (backend y frontend), `RepairOrder.create`, `Product.updateForRepairOrder`, `RepairOrderController`, `CreateRepairOrderPage.jsx`, `ConfirmationModal`, tablas `OrdenReparacion`, `EstadoOrdenReparacion`, `Producto`.

## Pendientes y dudas
- Resuelto: el backlog (Req. 25) menciona "válvulas o repuestos", pero la desvinculación de repuestos es temporal; se resuelve al implementar el módulo de repuestos (Req. 39-46, en particular el 46).
- No verificado contra el repo.

## Calidad de la fuente
Media: texto académico sin diálogo; se toma como lo implementado.
