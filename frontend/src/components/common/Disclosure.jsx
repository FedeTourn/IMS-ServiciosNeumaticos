import React from 'react';

/**
 * Bloque desplegable: muestra un titulo y revela su contenido al hacer clic. Usa el elemento nativo
 * `<details>`, que ya resuelve el estado abierto/cerrado y el teclado.
 * @param {Object} props - Propiedades del componente.
 * @param {string} props.label - Texto del control que abre y cierra el bloque.
 * @param {React.ReactNode} props.children - Contenido desplegable.
 */
const Disclosure = ({ label, children }) => (
    <details className="disclosure">
        <summary className="disclosure-label">{label}</summary>
        <div className="disclosure-content">{children}</div>
    </details>
);

export default Disclosure;
