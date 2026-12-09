import React, { useEffect, useRef } from 'react';
import Input from './Input';

/**
 * Buscador de texto con espera (debounce): avisa recien cuando el usuario deja de escribir,
 * para no consultar la API en cada tecla. Es no controlado: `defaultValue` solo fija el
 * texto inicial.
 * @param {Object} props - Propiedades del componente.
 * @param {function(string)} props.onSearch - Recibe el texto escrito, pasada la espera.
 * @param {number} [props.delay=300] - Milisegundos de espera tras la ultima tecla.
 * @param {Object} [props.rest] - Cualquier otra prop (`label`, `placeholder`, `defaultValue`) pasa a `Input`.
 */
const SearchInput = ({ onSearch, delay = 300, ...rest }) => {
    const timerRef = useRef(null);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    const handleChange = (event) => {
        const { value } = event.target;
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => onSearch(value), delay);
    };

    return <Input type="search" onChange={handleChange} {...rest} />;
};

export default SearchInput;
