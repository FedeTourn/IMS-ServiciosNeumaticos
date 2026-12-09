import React, { useEffect, useRef } from 'react';

/**
 * Aviso flotante (toast) que se cierra solo. Se ubica fijo en la esquina inferior derecha y no
 * se imprime. Es el aviso de confirmacion para acciones cuyo efecto se ve en otra pantalla
 * (por ejemplo, el cierre de una orden que impacta en la cuenta corriente).
 *
 * Es un componente controlado: la pantalla decide cuando mostrarlo (renderizandolo) y cuando
 * ocultarlo (`onClose`). Hoy tiene una unica variante visual, `success` (fondo verde).
 * @param {Object} props - Propiedades del componente.
 * @param {React.ReactNode} props.children - Texto del aviso.
 * @param {Function} props.onClose - Se invoca al vencer `duration` o al presionar el boton de cierre;
 * la pantalla debe dejar de renderizar el toast.
 * @param {number} [props.duration=6000] - Milisegundos antes del cierre automatico.
 */
const Toast = ({ children, onClose, duration = 6000 }) => {
    // Referencia al ultimo `onClose`: evita reiniciar el temporizador si la pantalla pasa una funcion nueva en cada render
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const timer = setTimeout(() => onCloseRef.current(), duration);
        return () => clearTimeout(timer);
    }, [duration]);

    return (
        <div role="status" className="toast toast--success">
            <span>{children}</span>
            <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar aviso">
                ×
            </button>
        </div>
    );
};

export default Toast;
