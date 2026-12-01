import React, { useId } from 'react';

/**
 * Casilla de verificacion con su etiqueta asociada. Genera un `id` propio si no se informa uno.
 * @param {Object} props - Propiedades del componente.
 * @param {string} props.label - Texto junto a la casilla.
 * @param {boolean} props.checked - Si la casilla esta marcada.
 * @param {function(React.ChangeEvent<HTMLInputElement>): void} props.onChange - Manejador del cambio.
 * @param {string} [props.id] - Identificador del campo; se genera uno si se omite.
 * @param {Object} [props.rest] - Cualquier otra prop (`disabled`...) pasa al `<input>`.
 */
const Checkbox = ({ label, checked, onChange, id, ...rest }) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div className="checkbox-group">
            <input id={inputId} type="checkbox" className="checkbox-field" checked={checked} onChange={onChange} {...rest} />
            <label htmlFor={inputId} className="checkbox-label">{label}</label>
        </div>
    );
};

export default Checkbox;
