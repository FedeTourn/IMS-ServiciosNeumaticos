# Desarrollo sistema taller mecánico
Fuente: contexto-ia/historial-ia/chatgpt/2025-03-31_chatgpt_desarrollo-sistema-taller-mecanico.md · ChatGPT · 2025-03-31 (191 turnos; abarca de 2025 a ~2026)

## De qué trató
Conversación larga y fundacional: problemas del taller, objetivos, alcance, plan de proyecto, requisitos funcionales y no funcionales, tecnologías, modelo de cuentas corrientes y de repuestos, y setup del entorno con Docker.

## Decisiones tomadas
- Objetivo general y 6 objetivos específicos; el de precios pasó a ser "herramientas para que el cliente cargue sus precios", no estandarizar precios. — es el cliente quien los gestiona.
- App web responsive hosteada en una PC del cliente y accesible solo desde la red interna. (CLAUDE.md: despliegue local con Docker)
- Notificaciones automáticas por email; WhatsApp queda como mejora opcional si el cliente lo pide y paga. (Req. 36-38)
- Plazo 6-12 meses: una persona, medio tiempo, tecnologías nuevas.
- Desarrollo incremental por módulos: (1) registro y seguimiento de productos, (2) administrativo/contable, (3) repuestos y productos nuevos.
- Stack final: Node.js + Express, MySQL en Docker, React, TailwindCSS, Git/GitHub, Jest y Postman.
- Se llama "Válvulas" a los productos, por la jerga del taller.
- Estado de cuenta: `Cliente` → `OrdenReparacion` + `Pago`; `MovimientoCuenta` es derivado (vista, no tabla) y no se crea a mano; el saldo se calcula, no se guarda. (Req. 29-35)
- Los repuestos vendidos van dentro de la orden de reparación; el precio se copia a la orden y no cambia las órdenes históricas. (Req. 41, 46)
- Fotos de comprobantes en el sistema de archivos con tabla `ComprobanteFoto` (ruta relativa). (Req. 11)
- Mitigación de accesos internos no autorizados: roles y niveles de uso. (Req. 2)
- Listas de precios para productos por tipo de cliente (talleres y particulares), no para repuestos. (Req. 62)

## Descartado
- Django/FastAPI (propuesta inicial de la IA, luego reemplazada por Node/Express).
- Twilio/WhatsApp en la primera versión (costo).
- Objetivo 5 de análisis y reportes; reportes en los requisitos de cuenta.
- Diagrama de clases UML en el entregable.
- Propuestas de la IA sin aceptación explícita: QR por producto, portal de consulta para clientes, firma electrónica, presupuestos previos, comparación de precios entre proveedores y múltiples códigos por proveedor (Req. 48-51 están Descartados para el PFC; ver wishlist en Pendientes).

## Requisitos y reglas de negocio
- Mismo producto + mismo cliente = un solo precio; cada precio queda congelado en la orden.
- Un comprobante de recepción no genera deuda; la deuda nace con la orden.
- Hasta 3 usuarios simultáneos; seguridad media/baja con autenticación.

## Requisitos relacionados
Req. 1-10, 11-14, 21-24, 25, 29-35, 36-38, 39-46, 62.

## Archivos y módulos tocados
Modelo conceptual de `Cliente`, `OrdenReparacion`, `Pago`, `MovimientoCuenta`, `Repuesto`, `Producto`, `ListaPrecio` (ver modelo en `migracion_taller.sql`), `ComprobanteFoto`.

## Pendientes y dudas
- Eliminar vs. anular OR o pagos: la IA propuso estado "ANULADO"; el autor lo deja pendiente para decidir más adelante.
- DESVÍO (resuelto: gana el repo): el modelo de precios por `ListaPrecio` + `PrecioProducto` difiere del repo (`PrecioPorCategoria`).
- Resuelto: los estados de producto son los de `migracion_taller.sql`; "Listo para entrega", propuesto por la IA, no existe.
- WISHLIST post-PFC: proveedores (registro, precio de compra, comparación, código por proveedor; Req. 48-51) y `RepuestoCompra`. Quedan fuera del proyecto final de carrera, pero pueden implementarse después.
- [SENSIBLE] La contraseña de MySQL del comando `docker run` no se copia.

## Calidad de la fuente
Alta para requisitos y alcance, media para el modelo de datos. Está superado por la memoria de 2026; el repo manda.
