# Modificar Filtro de Orden de Reparación (Desglose de tareas Órdenes de Reparación)
Fuente: contexto-ia/historial-ia/gemini/2026-07-01_gemini_modificar-filtro-de-orden-de-reparacion.md · Gemini · fecha de importación 2026-07-01 (no la de la charla real)

## De qué trató
Definición del flujo de creación de órdenes de reparación (Req. 25) y su desglose de tareas por capa, con la UI primero.

## Decisiones tomadas
- Flujo de creación: el sistema carga la fecha, la lista de clientes y el número de orden. Al elegir cliente se traen sus productos que puedan pasar a 'Reparado'; el usuario los selecciona y se agrupan por modelo en una tabla de ítems. (Req. 25)
- El precio sugerido viene de la lista de precios y es editable; el total se calcula en el cliente.
- «Guardar» deja la orden 'Abierta' (modificable) y «Guardar y Cerrar» la deja 'Cerrada' (inmutable), con modal de confirmación.
- La orden funciona como remito: los productos pasan a 'Reparado' o 'No Reparable' (el cliente los retira). Se agrupan solo en pantalla; internamente son objetos separados con transición de estado individual, y el precio se guarda en cada `Producto`.
- Alcance sin repuestos (se integran después) y teniendo en cuenta `EstadoOrdenReparacion`; los nombres de funciones van en inglés (`RepairOrder`).
- Para los precios: una consulta maestra (Read Model) que une productos del cliente con `PrecioPorCategoria` (`vigente = 1`, por modelo y categoría del cliente), en vez de una consulta por producto.

## Descartado
- Una consulta por cada producto seleccionado (N+1).
- Combinar los dos flujos existentes en el frontend o en Node (joins en memoria).

## Requisitos y reglas de negocio
- Solo se pueden cargar a una orden productos cuyo estado pueda pasar a 'Reparado'.
- Una orden 'Cerrada' no admite cambios.

## Requisitos relacionados
Req. 25, 62.

## Archivos y módulos tocados
`CreateRepairOrderPage.jsx`, `repairOrder.service.js` (frontend), consulta de productos con precios por cliente, `RepairOrder.js`.

## Pendientes y dudas
- Coincide con `memoria-2026-07-01-desglose-ordenes-de-reparacion.md`.
- El título de la conversación no refleja su contenido (el autor la llamó «Desglose de tareas Ordenes de Reparacion»).

## Calidad de la fuente
Media-alta: reglas de negocio claras del autor, ya recogidas en la Memoria.
