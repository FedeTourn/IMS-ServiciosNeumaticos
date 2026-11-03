# Modelar estados en base de datos
Fuente: contexto-ia/historial-ia/chatgpt/2025-10-08_chatgpt_modelar-estados-en-base-de-datos.md · ChatGPT · 2025-10-08

## De qué trató
Cómo guardar el estado de los productos (recibido, reparado, entregado…), cómo compartir estados entre entidades y si tipo y modelo de producto deben ser tablas.

## Decisiones tomadas
- Estados en una tabla aparte referenciada por el producto, con un historial de cambios (`HistorialEstados`). — flexible y con trazabilidad. (Req. 14, 63)
- Tipo y modelo de producto como tablas separadas (`TipoProducto`, `ModeloProducto`) con listas desplegables para evitar errores de tipeo. (Req. 60, 61)

## Descartado
- `ENUM` en la tabla de productos (obliga a `ALTER TABLE` para cambiar estados).
- Historial polimórfico (`entidad_tipo` + `entidad_id`): la IA lo describió como opción avanzada; el repo usa `HistorialEstados` con FK a `Producto`.
- Columna de entidad en una tabla única de estados: el repo tiene tablas separadas (`EstadoProducto`, `EstadoOrdenReparacion`, `EstadoPago`).

## Requisitos y reglas de negocio
- Un modelo pertenece a un solo tipo.
- El estado actual de un producto es una referencia; el historial guarda cada cambio.

## Requisitos relacionados
Req. 14, 60, 61, 63 (Duda=TRUE), 65.

## Archivos y módulos tocados
Tablas `Producto`, `EstadoProducto`, `HistorialEstados`, `TipoProducto`, `ModeloProducto` (existen en `migracion_taller.sql`).

## Pendientes y dudas
- El autor no confirma una opción en el texto; la decisión surge de lo que existe en el esquema.
- PASADA 2: verificar si `HistorialEstados.id_historial` tiene `AUTO_INCREMENT` en `migracion_taller.sql` (lo advirtió Claude en una conversación eliminada). Si no lo tiene, agregarlo (decisión del autor).
- WISHLIST: Req. 63 (historial de producto, Duda=TRUE). Decisión del autor: queda como wishlist por ahora; puede ser útil implementarlo para la defensa del proyecto. La tabla `HistorialEstados` ya existe en el esquema.

## Calidad de la fuente
Media: conversación de diseño genérica y consistente con el esquema.
