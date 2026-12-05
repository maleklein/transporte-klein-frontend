import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { emitirCalificacion, obtenerCalificacionViaje } from '../api/calificaciones';
import { IconoCheck, IconoGuardar, IconoInfo, IconoReintentar } from './Iconos';
import { volverA } from '../utils/volver';
import { useAvisoSinConexion } from './contextoConexion';
import { esErrorDeConexion, textoSinConexion } from '../utils/conexion';
import './Calificaciones.css';

/** Se monta para una carga entregada. El servidor determina el camionero asignado y si el admin creador puede calificar. */
export default function CalificacionCarga({ idCarga }) {
  // El perfil de la contraparte vuelve a la carga con el `state` con el que se abrió, así sus migas siguen la misma cadena.
  const location = useLocation();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  // { tipo: 'exito' | 'info', texto } o null.
  const [aviso, setAviso] = useState(null);
  const [puntaje, setPuntaje] = useState('');
  const [comentario, setComentario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [sinPermiso, setSinPermiso] = useState(false);
  const enviando = useRef(false);
  const avisarSiFaltaConexion = useAvisoSinConexion();

  useEffect(() => {
    const controlador = new AbortController();
    setCargando(true);
    setError('');
    setSinPermiso(false);
    obtenerCalificacionViaje(idCarga, controlador.signal)
      .then(setDatos)
      .catch((e) => {
        if (e.name === 'AbortError') return;
        // Sin conexión, el detalle entero pasa a la pantalla de "Sin conexión".
        if (avisarSiFaltaConexion(e)) return;
        setError(e.message);
        setSinPermiso(e.estado === 403);
      })
      .finally(() => { if (!controlador.signal.aborted) setCargando(false); });
    return () => controlador.abort();
  }, [idCarga, version, avisarSiFaltaConexion]);

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando.current || !puntaje) return;
    enviando.current = true;
    setGuardando(true);
    setError('');
    try {
      const emitida = await emitirCalificacion({ id_carga: Number(idCarga), puntaje: Number(puntaje), comentario });
      setDatos((anterior) => ({ ...anterior, emitida, puede_calificar: false }));
      setAviso({ tipo: 'exito', texto: 'Tu calificación se guardó correctamente.' });
    } catch (e) {
      if (e.estado === 409) {
        // 409: el viaje ya se calificó (por ejemplo, desde otra pestaña). Informa, no es un error.
        setAviso({ tipo: 'info', texto: e.message });
        setVersion((v) => v + 1);
      } else if (esErrorDeConexion(e)) {
        setError(textoSinConexion('La calificación no se envió', { formulario: true }));
      } else setError(e.message);
    } finally {
      enviando.current = false;
      setGuardando(false);
    }
  }

  return (
    <section className="dc-card cal-seccion" aria-labelledby="cal-titulo">
      <h2 id="cal-titulo">Calificación del viaje</h2>
      {aviso && (
        <p role="status" className={`ds-aviso ds-aviso--${aviso.tipo}`}>
          {aviso.tipo === 'exito' ? <IconoCheck width={20} height={20} /> : <IconoInfo width={20} height={20} />}
          <span>{aviso.texto}</span>
        </p>
      )}
      {cargando ? <p role="status">Consultando la calificación...</p> : <>
        {error && <div role={sinPermiso ? 'status' : 'alert'}>
          <p>{error}</p>
          {!sinPermiso && !datos && <button type="button" className="ds-boton ds-boton--secundario" onClick={() => setVersion((v) => v + 1)}><IconoReintentar />Reintentar</button>}
        </div>}
        {!sinPermiso && datos && <>
<<<<<<< HEAD
          <p>Camionero: <Link to={`/perfiles/${datos.contraparte.id_usuario}`}>
=======
          <p>Contraparte: <Link to={`/perfiles/${datos.contraparte.id_usuario}`} state={volverA(`/cargas/${idCarga}`, 'Volver a la carga', location.state, `Carga #${idCarga}`)}>
>>>>>>> origin/main
            {datos.contraparte.nombre} {datos.contraparte.apellido}
          </Link>. Consultá su perfil y reputación.</p>
          {datos.emitida ? <div className="cal-evaluacion">
            <h3>Tu calificación: {datos.emitida.puntaje} / 5</h3>
            <p className="cal-comentario">{datos.emitida.comentario || 'Sin comentario.'}</p>
            <p>Registrada el {new Date(datos.emitida.creado_en).toLocaleString('es-AR', { hourCycle: 'h23' })}. No se puede modificar.</p>
          </div> : datos.puede_calificar ? <form onSubmit={enviar}>
            <fieldset disabled={guardando} className="cal-campos">
              <legend>Evaluá el desempeño del camionero</legend>
              <p>Elegí de 1 (muy malo) a 5 (muy bueno). Solo podés calificar una vez por viaje.</p>
              <div className="cal-puntajes" role="group" aria-label="Puntaje obligatorio">
                {[1, 2, 3, 4, 5].map((valor) => <label key={valor} className={puntaje === String(valor) ? 'cal-puntaje cal-puntaje--activo' : 'cal-puntaje'}>
                  <input type="radio" name={`puntaje-${idCarga}`} value={valor} checked={puntaje === String(valor)} onChange={(e) => setPuntaje(e.target.value)} required />
                  {valor}
                </label>)}
              </div>
              <label htmlFor="cal-comentario">Comentario (opcional)</label>
              <textarea id="cal-comentario" rows={4} maxLength={1000} value={comentario} onChange={(e) => setComentario(e.target.value)} aria-describedby="cal-limite" />
              <small id="cal-limite">Hasta 1000 caracteres. Describí tu experiencia con el viaje.</small>
              <button className="ds-boton ds-boton--confirmar" type="submit" disabled={!puntaje || guardando}><IconoGuardar />{guardando ? 'Guardando...' : 'Enviar calificación'}</button>
            </fieldset>
          </form> : <p>{datos.motivo}</p>}
        </>}
      </>}
    </section>
  );
}
