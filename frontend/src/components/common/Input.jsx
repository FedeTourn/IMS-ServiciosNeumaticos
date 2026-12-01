import React, { useId } from 'react';

/**
 * Campo de entrada con etiqueta asociada. Genera un `id` propio si no se informa uno,
 * para que la etiqueta quede vinculada al campo.
 * @param {Object} props - Propiedades del componente.
 * @param {string} [props.label] - Texto de la etiqueta sobre el campo.
 * @param {string} [props.id] - Identificador del campo; se genera uno si se omite.
 * @param {Object} [props.rest] - Cualquier otra prop (`type`, `value`, `onChange`, `min`, `max`,
 * `disabled`...) pasa al `<input>`.
 */
const Input = ({ label, id, ...rest }) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div className="input-group">
            {label && <label htmlFor={inputId} className="input-label">{label}</label>}
            <input id={inputId} className="input-field" {...rest} />
        </div>
    );
};

export default Input;
