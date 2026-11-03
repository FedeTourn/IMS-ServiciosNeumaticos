# Gestión de precios por Categoría
Fuente: contexto-ia/referencia/Memoria de proyecto.md, líneas 636-677 · proveedor no indicado (texto de memoria redactado con asistencia de IA) · 18/06/2026

## De qué trató
Diseño e implementación del Módulo de listas de precios por categoría de cliente, en todas las capas (BD, DAO, servicio, controlador, matriz de UI, tests).

## Decisiones tomadas
- Patrón Snapshot: se agrega `precio` a `Producto`; al consolidar la orden se copia el precio vigente del catálogo — aísla el histórico y permite bonificaciones manuales sin tocar el maestro. (Req. 62)
- Historial de vigencia tipo SCD-2 en `PrecioPorCategoria` con `vigencia_desde`/`vigencia_hasta`. (Req. 62)
- Columna generada `vigente` + índice único (`id_modelo`, `id_categoria`, `vigente`): impide dos precios activos a la vez, delegado al motor.
- DAO `PriceCategory.js` con `findAllActive`, `findSuggestedPrice`, `getActivePrices`, `invalidatePrice`, `insertPrice`; los mutadores aceptan `connection` opcional.
- `price.service.js` → `updatePriceList` en una única transacción (invalidar + insertar) con rollback.
- Actualización por lotes (bulk): el frontend acumula cambios y envía un único payload; todo se confirma o se revierte.
- UI `PriceMatrixPage`: grilla modelos × categorías con pivotaje en memoria y resaltado de celdas modificadas; columna "Descripción" (Tipo + Modelo), por lo que el DAO une `TipoProducto`.
- Validación en cliente Fail-Fast: `inputMode="decimal"` + RegEx en lugar de `type="number"`; bloquea el envío si hay error.
- Controlador: mapeo de errores de negocio a 200/400/404/500.
- Tests: Jest con mocks (rollback ante precio negativo en lote de 50) y Supertest en controladores.

## Descartado
- Acoplar el catálogo activo a las transiciones de las órdenes — se prefirió el snapshot.
- Un formulario por tarifa — por la naturaleza cruzada modelo/categoría.
- Paginación o virtualización (`react-window`) de la grilla — solo mencionada como mitigación futura; excede la escala actual (taller Pyme).

## Requisitos y reglas de negocio
- Solo un precio vigente por (modelo, categoría).
- Un cambio de precio nunca modifica precios históricos de órdenes ya registradas.
- El operador puede ajustar el precio de un producto en la orden sin alterar el maestro.

## Requisitos relacionados
Req. 62 (Hecho). Req. 64 (categorías) de forma indirecta.

## Archivos y módulos tocados
`PriceCategory.js`, `price.service.js` (backend y frontend), controlador de precios, `PriceMatrixPage`, tablas `PrecioPorCategoria`, `Producto`.

## Pendientes y dudas
- No verificado contra el repo en esta pasada (nombres de métodos y la columna `vigente`).
- WISHLIST: pantalla de historial de precios (botón «consultar historial» en la gestión de precios). El autor la considera poco relevante por ahora; se decidirá más adelante (de una conversación de Gemini del mismo día, ya eliminada).
- Dato propio de esa conversación: los datos de prueba ficticios usan 3 modelos y 5 categorías, solo para pruebas; no son reglas de negocio.
- Aparecen dos nombres para el mismo método de lectura (`getActivePrices` y `findAllActive`): no queda claro cuál quedó.

## Calidad de la fuente
Media: texto académico de la memoria, sin diálogo; no distingue lo que se confirmó de lo que se propuso, y se toma como lo implementado.
