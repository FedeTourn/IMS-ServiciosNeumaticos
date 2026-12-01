import React from 'react';

// Nombres de clase completos y literales: Tailwind solo genera las clases que encuentra escritas enteras
const VARIANT_CLASSES = {
    primary: 'btn--primary',
    secondary: 'btn--secondary'
};

/**
 * Boton comun. Unifica los botones de accion de las pantallas de listado
 * (por ejemplo "Agregar" y "Editar") en una sola pieza con variantes.
 * @param {Object} props - Propiedades del componente.
 * @param {'primary'|'secondary'} [props.variant='primary'] - `primary` es relleno verde;
 * `secondary` es con borde verde y relleno al pasar el mouse.
 * @param {'md'|'sm'} [props.size='md'] - Tamano: `md` para acciones principales,
 * `sm` para acciones dentro de filas de tabla.
 * @param {'button'|'submit'|'reset'} [props.type='button'] - Tipo nativo del boton.
 * @param {React.ReactNode} props.children - Contenido del boton.
 * @param {Object} [props.rest] - Cualquier otra prop (`onClick`, `disabled`, `aria-*`) pasa al `<button>`.
 */
const Button = ({ variant = 'primary', size = 'md', type = 'button', children, ...rest }) => {
    const sizeClass = size === 'sm' ? ' btn--sm' : '';

    return (
        <button type={type} className={`btn ${VARIANT_CLASSES[variant]}${sizeClass}`} {...rest}>
            {children}
        </button>
    );
};

export default Button;
