# Planificación de requerimiento de reparaciones
Fuente: contexto-ia/referencia/Memoria de proyecto.md, líneas 807-818 · proveedor no indicado (texto de memoria redactado con asistencia de IA) · 21/08/2026

## De qué trató
Diseño de la modificación de órdenes de reparación (Req. 28) y un cambio de regla de negocio sobre qué pasa con una válvula al desvincularla.

## Decisiones tomadas
- Modelo declarativo: el frontend envía solo el estado final deseado de la orden; el servicio calcula las diferencias y vincula/desvincula productos en una transacción ACID. (Req. 28)
- Guard clause en el servicio: toda mutación sobre una orden 'Cerrada' se aborta (inmutabilidad).
- Regla de negocio redefinida: al desvincular una válvula de una orden abierta, el `Producto` conserva su estado 'Reparado'. Motivo: el trabajo técnico no se deshace y la pieza se traslada físicamente a otra zona del taller. Antes volvía a 'Recibido'.
- La consulta de productos elegibles para asignar ahora admite 'Recibido', 'Libre' y también 'Reparado'.

## Descartado
- Revertir a 'Recibido' al desvincular una válvula — reemplazado por la regla anterior.

## Requisitos y reglas de negocio
- Desvincular una válvula de una orden abierta no cambia su estado.
- Elegibles para una orden: 'Recibido', 'Libre' y 'Reparado'.
- Una orden 'Cerrada' es inmutable.

## Requisitos relacionados
Req. 28 (Hecho). Coincide con `Requirements/Req_28.md` en inmutabilidad, conservación de estado y disponibilidad.

## Archivos y módulos tocados
`updateRepairOrder` (servicio), consulta de productos elegibles (`findProductPricesByClient` según el historial de commits), estado de `Producto`.

## Pendientes y dudas
- Resuelto: una válvula 'Reparada' que no está en una orden 'Cerrada' puede reasignarse a otra orden (decisión del autor). Pendiente de evaluar: si es correcto que una válvula quede sin orden y que una orden quede sin válvulas reparadas.
- No verificado contra el repo.

## Calidad de la fuente
Media-alta: la decisión de negocio está explicada y coincide con el spec de Req. 28; sigue siendo texto de memoria, sin diálogo.
