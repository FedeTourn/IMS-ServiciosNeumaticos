# Modelo base de datos
Fuente: contexto-ia/historial-ia/chatgpt/2025-09-12_chatgpt_modelo-base-de-datos.md · ChatGPT · 2025-09-12

## De qué trató
Diseño de tablas para repuestos y proveedores, recepción de partes/equipos, remitos, precio, garantías y devoluciones.

## Decisiones tomadas
- Un repuesto único en el sistema, con varios proveedores en una tabla intermedia con código y precio por proveedor. — así no se duplican repuestos por proveedor. (wishlist post-PFC, Req. 48-51)
- La parte/equipo (luego `Producto`) es una entidad única por cliente y por ingreso: guarda el precio y el cliente. — es lo que el autor eligió frente a poner el precio en la tabla intermedia del remito.
- Se simplifica con la FK al remito directamente en la parte, porque una parte va a un único remito (luego `OrdenReparacion`).
- Garantías y devoluciones: el autor las habló con el cliente; no hay que rastrear qué parte volvió (no se numera), solo registrar si fue devuelta o recibida en garantía. Se modela como una columna descriptiva (`motivo_ingreso`) y no como un estado nuevo, para que todas las partes sigan el mismo flujo de estados.
- Un repuesto por cada parte a reparar (según el autor).

## Descartado
- Reingreso de la misma parte con referencia a la parte original (`id_parte_origen`): propuesto por la IA; el autor dijo que no hace falta.
- Catálogo de motivos como tabla aparte: el autor pidió que fuera una columna.
- Repuestos distintos por cada proveedor.

## Requisitos y reglas de negocio
- Las garantías y devoluciones no se cobran (precio 0).
- Los estados de la parte (Recibida, Reparada, Entregada, Pagada…) valen para todas, también para garantías.

## Requisitos relacionados
Req. 11, 14 (estados), Req. 25 (órdenes), Req. 39-46 (repuestos); Req. 48-51 Descartados para el PFC.

## Archivos y módulos tocados
Entidad `Producto` (ex Parte_Equipo), `OrdenReparacion` (ex Remito), repuestos y proveedores.

## Pendientes y dudas
- WISHLIST: garantías y devoluciones. `migracion_taller.sql` no tiene columna de garantía ni de motivo de ingreso. Falta consultarlo con el cliente y hacer una propuesta; hasta entonces queda como wishlist (decisión del autor). Lo conversado en esta charla (columna descriptiva, sin rastrear la parte original) es una idea previa, no una decisión.
- El estado "Pagada" no figura entre los seis de CLAUDE.md. Repo manda.
- Wishlist post-PFC: proveedores con código y precio por repuesto.
- La conversación termina cuando la IA explica `numero_serie` (en esta parte el autor no decide).

## Calidad de la fuente
Media: diseño temprano (nombres provisorios) que el repo reemplazó; la decisión de garantías sigue siendo válida como regla de negocio.
