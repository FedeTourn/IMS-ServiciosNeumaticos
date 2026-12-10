import React from 'react';

// Nombres de clase completos y literales: Tailwind solo genera las clases que encuentra escritas enteras
const VARIANT_CLASSES = {
    info: 'message--info',
    warning: 'message--warning',
    error: 'message--error'
};

/**
 * Mensaje informativo en bloque (banner). Reemplaza a los avisos azules repetidos en las
 * pantallas de pagos, recepciones y ordenes de reparacion.
 * @param {Object} props - Propiedades del componente.
 * @param {'info'|'warning'|'error'} [props.variant='info'] - Variante visual: `info` (fondo azul
 * suave), `warning` (fondo ambar suave) o `error` (fondo rojo suave).
 * @param {React.ReactNode} props.children - Texto o contenido del mensaje.
 */
const Message = ({ variant = 'info', children }) => (
    <div role="status" className={`message ${VARIANT_CLASSES[variant]}`}>
        {children}
    </div>
);

export default Message;
