import { Icono } from '../Icono';
import './IndicadorPasos.css';

export type IndicadorPasosProps = {
  /** El nombre de cada paso, en orden: «Tus datos», «Tu hogar», «Compromiso y envío». */
  pasos: string[];
  /** Paso actual, empezando por 1. Lleva aria-current="step". */
  actual: number;
};

/**
 * Muestra en qué paso del formulario está la persona. No es interactivo: los botones Anterior y
 * Continuar del formulario mueven entre pasos. El resumen «Paso 2 de 3: Tu hogar» va también en el título de la página.
 */
export function IndicadorPasos({ pasos, actual }: IndicadorPasosProps) {
  return (
    <div className="indicador-pasos-ds">
      <p className="indicador-pasos-ds__resumen cuerpo-fuerte">
        {/* Un solo texto: si no, el lector lo lee palabra por palabra. */}
        {`Paso ${actual} de ${pasos.length}: ${pasos[actual - 1]}`}
      </p>
      <ol className="indicador-pasos-ds__lista" aria-label="Pasos de la solicitud">
        {pasos.map((paso, i) => {
          const numero = i + 1;
          const estado = numero < actual ? 'completado' : numero === actual ? 'actual' : 'pendiente';
          return (
            <li
              key={paso}
              className={`indicador-pasos-ds__paso indicador-pasos-ds__paso--${estado}`}
              aria-current={estado === 'actual' ? 'step' : undefined}
            >
              <span className={`indicador-pasos-ds__marca ${estado === 'actual' ? 'cuerpo-fuerte' : 'cuerpo-base'}`} aria-hidden="true">
                {estado === 'completado' ? <Icono nombre="check" /> : numero}
              </span>
              <span className={`indicador-pasos-ds__texto ${estado === 'actual' ? 'cuerpo-fuerte' : 'cuerpo-base'}`}>
                {paso}
                {estado === 'completado' && <span className="indicador-pasos-ds__oculto">, completado</span>}
              </span>
              {numero < pasos.length && <span className="indicador-pasos-ds__linea" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
