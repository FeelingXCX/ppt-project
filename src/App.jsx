import React, { useState } from 'react';
import logoPower from './assets/logo_power.png';

const CONTROLES_CALIDAD = [
  '1. Verificar que todas las zonas de acople se encuentren libres de pintura.',
  '2. Verificar el estado de todos los hilos.',
  '3. Verificar la correcta instalación y conexión de los sensores.',
  '4. Verificar la correcta instalación del arnés.',
  '5. Verificar la aplicación de anti-sabotaje en toda la periferia externa.',
  '6. Verificar instalación de tapones plásticos en agujeros con hilos.',
  '7. Verificar que todos los tapones estén pintados de color rojo.',
  '8. Verificar que el estado de la pintura del componente sea óptimo.',
  '9. Verificar la instalación de placa y OS.',
  '10. Verificar la instalación de todos los accesorios (Si aplica).',
  '11. Verificar la instalación de todas las tapas de traslado.',
  '12. Verificar la aplicación de grasa antioxidante en zonas no pintadas.',
  '13. Verificar que todos los hilos de izaje se encuentren en condiciones óptimas de uso.',
  '14. Verificar que la base de traslado se encuentre en buenas condiciones.',
  '15. Revisar instalación, posición y orientación de mirilla de nivel de aceite.',
  '16. Verificar que proceso de pre-embalaje y componente embalado sea óptimo.'
];

function generarIdUnico(prefijo, existentes) {
  let candidato = '';
  do {
    const numero = Math.floor(Math.random() * 900 + 100);
    candidato = `${prefijo}-${numero}`;
  } while (existentes.includes(candidato));
  return candidato;
}

export default function App() {
  const [autenticado, setAutenticado] = useState(false);
  const [vista, setVista] = useState('dashboard');
  const [notificacion, setNotificacion] = useState(null);

  const [ordenes, setOrdenes] = useState([
    {
      os: 'OS-104592',
      componente: 'Mando Final',
      cliente: 'Minera Centinela',
      mecanico: 'M-104 (Juan Pérez)',
      estado: 'Esperando Revisión',
      observacion: ''
    },
    {
      os: 'OS-083011',
      componente: 'Mando Final',
      cliente: 'Minera Centinela',
      mecanico: 'M-543 (Carlos Silva)',
      estado: 'Rechazado',
      observacion: 'Fotografía 1 borrosa en zona de acople. Revalidar control 3.'
    },
    {
      os: 'OS-115020',
      componente: 'Mando Final',
      cliente: 'Minera Escondida',
      mecanico: 'M-104 (Juan Pérez)',
      estado: 'Aprobado',
      observacion: ''
    }
  ]);

  const [historial, setHistorial] = useState([
    {
      os: 'OS-115020',
      componente: 'Mando Final',
      cliente: 'Minera Escondida',
      mecanico: 'M-104 (Juan Pérez)',
      estado: 'Liberado Exitosamente'
    },
    {
      os: 'OS-103546',
      componente: 'Mando Final',
      cliente: 'Minera Centinela',
      mecanico: 'M-543 (Carlos Silva)',
      estado: 'Liberado Exitosamente'
    },
    {
      os: 'OS-092356',
      componente: 'Mando Final',
      cliente: 'Minera Centinela',
      mecanico: 'M-104 (Juan Pérez)',
      estado: 'Liberado Exitosamente'
    }
  ]);

  const [usuarios, setUsuarios] = useState([
    { id: 'M-104', nombre: 'Juan Pérez', rut: '17.452.110-3', correo: 'juan.perez@ptt.cl', estado: 'Activo' },
    { id: 'M-543', nombre: 'Carlos Silva', rut: '18.293.841-K', correo: 'carlos.silva@ptt.cl', estado: 'Activo' }
  ]);

  const [ordenSeleccionadaOs, setOrdenSeleccionadaOs] = useState(null);
  const [usuarioAEditar, setUsuarioAEditar] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);

  const mostrarToast = (mensaje, tipo = 'exito') => {
    setNotificacion({ mensaje, tipo });
    setTimeout(() => setNotificacion(null), 4000);
  };

  const ordenSeleccionada = ordenes.find((o) => o.os === ordenSeleccionadaOs) || null;

  const handleAprobarOrden = (orden) => {
    setOrdenes((prev) =>
      prev.map((o) => (o.os === orden.os ? { ...o, estado: 'Aprobado', observacion: '' } : o))
    );
    setHistorial((prev) => {
      if (prev.some((h) => h.os === orden.os)) return prev;
      return [
        {
          os: orden.os,
          componente: orden.componente,
          cliente: orden.cliente,
          mecanico: orden.mecanico,
          estado: 'Liberado Exitosamente'
        },
        ...prev
      ];
    });
    setOrdenSeleccionadaOs(null);
    setVista('dashboard');
    setPdfPreview({ ...orden, estado: 'Aprobado', observacion: '' });
    mostrarToast(`${orden.os} aprobada. Certificado listo para descargar/imprimir.`, 'exito');
  };

  const handleRechazarOrden = (orden, motivo) => {
    setOrdenes((prev) =>
      prev.map((o) => (o.os === orden.os ? { ...o, estado: 'Rechazado', observacion: motivo } : o))
    );
    setHistorial((prev) => prev.filter((h) => h.os !== orden.os));
    setOrdenSeleccionadaOs(null);
    setVista('dashboard');
    mostrarToast(`${orden.os} rechazada. Observación registrada para el mecánico.`, 'alerta');
  };

  if (!autenticado) {
    return (
      <PantallaLogin
        onLoginExitoso={() => {
          setVista('dashboard');
          setAutenticado(true);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-gray-100 font-sans text-gray-900 relative">
      {notificacion && (
        <div
          className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl font-bold text-white transition ${
            notificacion.tipo === 'exito' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {notificacion.mensaje}
        </div>
      )}

      {pdfPreview && <ModalPDF orden={pdfPreview} onClose={() => setPdfPreview(null)} />}

      <div className="w-72 bg-black text-white flex flex-col shadow-2xl z-10">
        <div className="bg-white p-4 border-b-4 border-red-600 flex justify-center items-center h-28">
          <img src={logoPower} alt="Logo PTT" className="max-h-full object-contain" />
        </div>
        <nav className="flex-1 p-4 space-y-3 mt-4">
          <button
            onClick={() => setVista('dashboard')}
            className={`w-full text-left p-4 rounded font-bold transition text-lg ${
              vista === 'dashboard' || vista === 'revision' ? 'bg-red-600 shadow' : 'hover:bg-gray-800'
            }`}
          >
            Bandeja de Entrada
          </button>
          <button
            onClick={() => setVista('historial')}
            className={`w-full text-left p-4 rounded font-bold transition text-lg ${
              vista === 'historial' ? 'bg-red-600 shadow' : 'hover:bg-gray-800'
            }`}
          >
            Historial Liberaciones
          </button>
          <button
            onClick={() => setVista('usuarios')}
            className={`w-full text-left p-4 rounded font-bold transition text-lg ${
              vista === 'usuarios' || vista === 'formularioUsuario' ? 'bg-red-600 shadow' : 'hover:bg-gray-800'
            }`}
          >
            Gestión de Usuarios
          </button>
        </nav>
        <div className="p-6 border-t border-gray-800 flex justify-between items-center">
          <span className="text-xs text-gray-400 uppercase font-bold">Inspector QA</span>
          <button onClick={() => setAutenticado(false)} className="text-red-500 font-bold hover:underline">
            Salir
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow px-8 py-5 flex justify-between items-center border-b border-gray-200">
          <h2 className="text-2xl font-black text-gray-800">PANEL DE CONTROL DE CALIDAD</h2>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
          {vista === 'dashboard' && (
            <Dashboard
              ordenes={ordenes}
              onRevisar={(orden) => {
                setOrdenSeleccionadaOs(orden.os);
                setVista('revision');
              }}
              onVerPdf={(orden) => setPdfPreview(orden)}
            />
          )}
          {vista === 'revision' && ordenSeleccionada && (
            <Revision
              key={ordenSeleccionada.os}
              orden={ordenSeleccionada}
              onVolver={() => {
                setOrdenSeleccionadaOs(null);
                setVista('dashboard');
              }}
              onAprobar={handleAprobarOrden}
              onRechazar={handleRechazarOrden}
            />
          )}
          {vista === 'historial' && (
            <Historial historial={historial} onVerPdf={(item) => setPdfPreview(item)} />
          )}
          {vista === 'usuarios' && (
            <GestionUsuarios
              setVista={setVista}
              usuarios={usuarios}
              setUsuarios={setUsuarios}
              setUsuarioAEditar={setUsuarioAEditar}
              mostrarToast={mostrarToast}
            />
          )}
          {vista === 'formularioUsuario' && (
            <FormularioUsuario
              setVista={setVista}
              usuarios={usuarios}
              setUsuarios={setUsuarios}
              usuarioAEditar={usuarioAEditar}
              mostrarToast={mostrarToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// PANTALLA DE LOGIN (INSPECTOR QA)
function PantallaLogin({ onLoginExitoso }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const manejarLogin = (e) => {
    e.preventDefault();
    const correoLimpio = usuario.trim().toLowerCase();
    if (correoLimpio === 'inspector@ptt.cl' && password === 'ptt2026') {
      setError('');
      onLoginExitoso();
    } else {
      setError('Credenciales incorrectas. Verifique su correo y contraseña de inspector.');
    }
  };

  return (
    <div className="flex h-screen w-full bg-white m-0 p-0 overflow-hidden">
      <div className="hidden lg:flex w-1/2 bg-black flex-col justify-center items-center border-r-[12px] border-red-600 relative h-full">
        <div className="bg-white p-10 rounded-2xl shadow-2xl">
          <img src={logoPower} alt="PTT" className="h-40 object-contain" />
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col justify-center px-12 sm:px-24 xl:px-32 bg-gray-50 h-full">
        <div className="max-w-lg w-full mx-auto">
          <img
            src={logoPower}
            alt="PTT"
            className="lg:hidden h-24 mb-10 mx-auto object-contain bg-white p-4 rounded-xl shadow"
          />
          <h2 className="text-4xl font-black text-gray-900 mb-3">Iniciar Sesión</h2>
          <p className="text-lg text-gray-500 mb-10 font-medium">
            Acceso Inspector de Control de Calidad (QA)
          </p>

          {error && (
            <div className="bg-red-100 border-l-4 border-red-600 text-red-700 p-4 mb-8 font-bold rounded">
              {error}
            </div>
          )}

          <form onSubmit={manejarLogin} className="space-y-8">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Usuario / Correo
              </label>
              <input
                type="text"
                required
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className="w-full border border-gray-300 p-4 rounded-lg bg-white focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-200 transition text-lg"
                placeholder="Ej: inspector@ptt.cl"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 p-4 rounded-lg bg-white focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-200 transition text-lg"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-red-600 text-white font-black text-xl py-5 rounded-lg hover:bg-red-700 shadow-xl transition transform hover:-translate-y-1"
            >
              INGRESAR AL SISTEMA
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// DASHBOARD (BANDEJA DE ENTRADA)
function Dashboard({ ordenes, onRevisar, onVerPdf }) {
  return (
    <div>
      <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2">Órdenes de Servicio</h3>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">OS</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Componente</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Mecánico Asignado</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Estado</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {ordenes.map((orden) => (
              <tr key={orden.os} className="hover:bg-gray-50">
                <td className="px-6 py-5 font-bold text-red-600 text-lg">{orden.os}</td>
                <td className="px-6 py-5">
                  <div className="font-medium text-gray-900">{orden.componente}</div>
                  {orden.observacion && (
                    <div className="text-xs text-red-600 mt-1 font-medium">Obs: {orden.observacion}</div>
                  )}
                </td>
                <td className="px-6 py-5 text-gray-600 font-medium">{orden.mecanico}</td>
                <td className="px-6 py-5">
                  {orden.estado === 'Esperando Revisión' && (
                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-full text-xs font-bold border border-yellow-300">
                      Esperando Revisión
                    </span>
                  )}
                  {orden.estado === 'Rechazado' && (
                    <span className="bg-red-100 text-red-800 px-3 py-1.5 rounded-full text-xs font-bold border border-red-300">
                      Rechazado
                    </span>
                  )}
                  {orden.estado === 'Aprobado' && (
                    <span className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs font-bold border border-green-300">
                      Aprobado
                    </span>
                  )}
                </td>
                <td className="px-6 py-5">
                  {orden.estado === 'Esperando Revisión' && (
                    <button
                      onClick={() => onRevisar(orden)}
                      className="bg-black text-white px-6 py-2.5 rounded hover:bg-gray-800 text-sm font-bold shadow transition"
                    >
                      Revisar Pauta
                    </button>
                  )}
                  {orden.estado === 'Rechazado' && (
                    <button
                      onClick={() => onRevisar(orden)}
                      className="bg-gray-200 text-gray-700 px-5 py-2.5 rounded hover:bg-gray-300 text-sm font-bold transition"
                    >
                      Ver / Reevaluar
                    </button>
                  )}
                  {orden.estado === 'Aprobado' && (
                    <button onClick={() => onVerPdf(orden)} className="text-blue-600 font-bold hover:underline">
                      Ver Documento PDF
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// REVISIÓN DE PAUTA (CON ETIQUETADO DE CONTROLES Y FOTOS)
function Revision({ orden, onVolver, onAprobar, onRechazar }) {
  const [mostrarModalRechazo, setMostrarModalRechazo] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [controlesObservados, setControlesObservados] = useState([]);
  const [fotosObservadas, setFotosObservadas] = useState([]);

  const fotosLista = [
    'Zona Acople',
    'Hilos y Pernos',
    'Sensores / Arnés',
    'Tapones Rojos',
    'Placa OS',
    'Embalaje Final'
  ];

  const toggleControl = (num) => {
    setControlesObservados((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleFoto = (num) => {
    setFotosObservadas((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const confirmarRechazo = (e) => {
    e.preventDefault();
    if (!motivo.trim()) return;

    const partes = [];
    if (controlesObservados.length > 0) {
      partes.push(`Controles: #${controlesObservados.join(', #')}`);
    }
    if (fotosObservadas.length > 0) {
      partes.push(`Fotos: ${fotosObservadas.map((f) => `Foto ${f}`).join(', ')}`);
    }

    const resumenFinal = partes.length > 0 ? `[${partes.join(' | ')}] ${motivo.trim()}` : motivo.trim();
    onRechazar(orden, resumenFinal);
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-xl border-t-8 border-black relative">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <div>
          <h3 className="text-3xl font-black text-gray-800">
            Revisión de Checklist: <span className="text-red-600">{orden.os}</span>
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {orden.componente} — Cliente: <strong>{orden.cliente}</strong> — Mecánico: <strong>{orden.mecanico}</strong>
          </p>
          <p className="text-xs text-blue-600 font-semibold mt-1">
            Tip: Haz clic en cualquier control o fotografía para etiquetarlo como observado antes de rechazar.
          </p>
          {orden.observacion && (
            <div className="mt-2 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2 rounded">
              Observación previa: {orden.observacion}
            </div>
          )}
        </div>
        <button
          onClick={onVolver}
          className="text-gray-500 hover:text-black font-bold uppercase text-sm transition bg-gray-100 px-4 py-2 rounded"
        >
          ← Volver al inicio
        </button>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="border border-gray-200 p-6 rounded-xl bg-gray-50 shadow-sm">
          <div className="flex justify-between items-center mb-4 border-b-2 border-red-600 pb-2">
            <h4 className="font-bold text-gray-800 uppercase tracking-widest text-sm">
              16 Controles de Calidad (16/16)
            </h4>
            {controlesObservados.length > 0 && (
              <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {controlesObservados.length} observado(s)
              </span>
            )}
          </div>
          <ul className="text-sm space-y-2 text-gray-700 font-medium max-h-72 overflow-y-auto pr-2">
            {CONTROLES_CALIDAD.map((ctrl, idx) => {
              const num = idx + 1;
              const observado = controlesObservados.includes(num);
              return (
                <li
                  key={num}
                  onClick={() => toggleControl(num)}
                  className={`flex items-start p-2 rounded-lg cursor-pointer transition border ${
                    observado
                      ? 'bg-red-50 border-red-400 text-red-800 font-bold'
                      : 'border-transparent hover:bg-gray-200/70'
                  }`}
                >
                  <span className={`mr-2 font-black ${observado ? 'text-red-600' : 'text-green-600'}`}>
                    {observado ? '✕' : '✓'}
                  </span>
                  <span>{ctrl}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border border-gray-200 p-6 rounded-xl bg-gray-50 shadow-sm">
          <div className="flex justify-between items-center mb-4 border-b-2 border-red-600 pb-2">
            <h4 className="font-bold text-gray-800 uppercase tracking-widest text-sm">
              Evidencia Fotográfica (6/6)
            </h4>
            {fotosObservadas.length > 0 && (
              <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {fotosObservadas.length} rechazada(s)
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {fotosLista.map((etiqueta, i) => {
              const num = i + 1;
              const observada = fotosObservadas.includes(num);
              return (
                <div
                  key={num}
                  onClick={() => toggleFoto(num)}
                  className={`relative h-32 rounded-lg flex flex-col items-center justify-center text-xs font-bold border-2 p-2 text-center cursor-pointer transition ${
                    observada
                      ? 'bg-red-50 border-red-600 text-red-700 shadow-md'
                      : 'bg-gray-200 border-gray-300 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  {observada && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-black shadow">
                      ✕
                    </span>
                  )}
                  <span className="text-2xl mb-1">📷</span>
                  <span>FOTO {num}</span>
                  <span className={`text-[11px] font-normal mt-0.5 ${observada ? 'text-red-600' : 'text-gray-500'}`}>
                    {etiqueta}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex space-x-6 border-t-2 border-gray-100 pt-8 mt-4">
        <button
          onClick={() => onAprobar(orden)}
          className="flex-1 bg-green-600 text-white py-4 rounded-lg font-black text-lg hover:bg-green-700 shadow-lg transition tracking-widest"
        >
          ✓ APROBAR Y GENERAR PDF
        </button>
        <button
          onClick={() => setMostrarModalRechazo(true)}
          className="flex-1 bg-red-600 text-white py-4 rounded-lg font-black text-lg hover:bg-red-700 shadow-lg transition tracking-widest"
        >
          ✕ RECHAZAR Y NOTIFICAR
        </button>
      </div>

      {mostrarModalRechazo && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8 border-t-8 border-red-600 max-h-[90vh] overflow-y-auto">
            <h4 className="text-2xl font-black text-gray-900 mb-1">Rechazar Informe {orden.os}</h4>
            <p className="text-sm text-gray-500 mb-5">
              Etiqueta los parámetros y fotografías con error para mostrarlos en la observación del informe.
            </p>

            <form onSubmit={confirmarRechazo} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                  Parámetros observados ({controlesObservados.length})
                </label>
                <div className="grid grid-cols-8 gap-1.5">
                  {CONTROLES_CALIDAD.map((_, idx) => {
                    const num = idx + 1;
                    const activo = controlesObservados.includes(num);
                    return (
                      <button
                        type="button"
                        key={num}
                        onClick={() => toggleControl(num)}
                        className={`py-1.5 rounded text-xs font-bold border transition ${
                          activo
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-200'
                        }`}
                      >
                        #{num}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                  Fotografías observadas ({fotosObservadas.length})
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {fotosLista.map((etiqueta, idx) => {
                    const num = idx + 1;
                    const activo = fotosObservadas.includes(num);
                    return (
                      <button
                        type="button"
                        key={num}
                        onClick={() => toggleFoto(num)}
                        className={`py-2 px-3 rounded text-xs font-bold border transition text-left ${
                          activo
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-200'
                        }`}
                      >
                        {activo ? '✕ ' : ''}Foto {num}: {etiqueta}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                  Observación para el mecánico
                </label>
                <textarea
                  rows="3"
                  required
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej: La fotografía 1 está borrosa en la zona de acople. Por favor tomarla nuevamente y verificar el control 3."
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMostrarModalRechazo(false)}
                  className="px-5 py-2.5 rounded-lg bg-gray-200 text-gray-700 font-bold hover:bg-gray-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700 shadow"
                >
                  Confirmar Rechazo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// HISTORIAL DE LIBERACIONES
function Historial({ historial, onVerPdf }) {
  return (
    <div>
      <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
        Historial de Componentes Liberados
      </h3>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">OS</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Componente</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Cliente</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Estado Final</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase">PDF Liberación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {historial.map((item) => (
              <tr key={item.os} className="hover:bg-gray-50">
                <td className="px-6 py-5 font-bold text-gray-900 text-lg">{item.os}</td>
                <td className="px-6 py-5 font-medium text-gray-900">{item.componente}</td>
                <td className="px-6 py-5 text-gray-600 font-medium">{item.cliente}</td>
                <td className="px-6 py-5">
                  <span className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs font-bold border border-green-300">
                    {item.estado}
                  </span>
                </td>
                <td className="px-6 py-5">
                  <button
                    onClick={() => onVerPdf(item)}
                    className="bg-red-600 text-white px-4 py-2 rounded text-sm font-bold shadow hover:bg-red-700 transition"
                  >
                    📄 Descargar PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// MODAL CERTIFICADO PDF
function ModalPDF({ orden, onClose }) {
  const fechaActual = new Date().toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center print:hidden">
          <span className="font-bold">Certificado_Liberacion_{orden.os}.pdf</span>
          <div className="space-x-3">
            <button
              onClick={() => window.print()}
              className="bg-red-600 px-4 py-1.5 rounded font-bold text-sm hover:bg-red-700"
            >
              Imprimir / Guardar PDF
            </button>
            <button
              onClick={onClose}
              className="bg-gray-700 px-3 py-1.5 rounded font-bold text-sm hover:bg-gray-600"
            >
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div id="area-imprimible" className="p-8 overflow-y-auto bg-white text-gray-900 space-y-6">
          <div className="flex justify-between items-center border-b-4 border-red-600 pb-4">
            <img src={logoPower} alt="PTT" className="h-16 object-contain" />
            <div className="text-right">
              <h2 className="text-xl font-black">CERTIFICADO DE LIBERACIÓN TÉCNICA</h2>
              <p className="text-sm text-gray-500">Power Train Technologies — Sucursal Antofagasta</p>
              <p className="text-xs text-gray-400">Estándar ISO 9001:2015</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border text-sm">
            <div>
              <strong>Orden de Servicio:</strong> {orden.os}
            </div>
            <div>
              <strong>Fecha de Liberación:</strong> {fechaActual}
            </div>
            <div>
              <strong>Cliente:</strong> {orden.cliente || 'Minera Centinela'}
            </div>
            <div>
              <strong>Componente:</strong> {orden.componente}
            </div>
            <div>
              <strong>Mecánico Responsable:</strong> {orden.mecanico || 'M-104 (Juan Pérez)'}
            </div>
            <div>
              <strong>Evidencia Adjunta:</strong> 6 Fotografías Validadas
            </div>
            <div className="col-span-2">
              <strong>Estado:</strong> <span className="text-green-700 font-bold">APROBADO PARA DESPACHO</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm uppercase border-b pb-1 mb-3">
              Resumen Pauta de 16 Controles Obligatorios
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
              {CONTROLES_CALIDAD.map((c, i) => (
                <div key={i}>
                  <span className="text-green-600 font-bold">✓</span> {c}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-6 border-t text-center text-xs">
            <div>
              <div className="font-serif italic text-lg text-gray-700 mb-1">Firma Digital Verificada</div>
              <div className="border-t border-gray-400 pt-1 font-bold">
                Mecánico de Taller ({orden.mecanico || 'M-104'})
              </div>
            </div>
            <div>
              <div className="font-serif italic text-lg text-gray-700 mb-1">Firma Digital Verificada</div>
              <div className="border-t border-gray-400 pt-1 font-bold">
                Inspector Control de Calidad (QA)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// GESTIÓN DE USUARIOS (CRUD DEMO)
function GestionUsuarios({ setVista, usuarios, setUsuarios, setUsuarioAEditar, mostrarToast }) {
  const handleEliminar = (id) => {
    if (window.confirm('¿Estás seguro de eliminar a este usuario del sistema?')) {
      setUsuarios((prev) => prev.filter((user) => user.id !== id));
      mostrarToast('Usuario eliminado correctamente.', 'alerta');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <div>
          <h3 className="text-2xl font-black text-gray-800 tracking-wide">Gestión de Usuarios Móviles</h3>
          <p className="text-sm text-gray-500 mt-1">
            Crea y administra las cuentas de acceso para la App de los mecánicos.
          </p>
        </div>
        <button
          onClick={() => {
            setUsuarioAEditar(null);
            setVista('formularioUsuario');
          }}
          className="bg-red-600 text-white px-6 py-2.5 rounded font-bold hover:bg-red-700 shadow transition text-sm uppercase tracking-wider"
        >
          + Crear Usuario
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200">
        <table className="min-w-full">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                Correo Asignado
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Estado</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {usuarios.map((user) => {
              const correoMostrar =
                user.correo ||
                user.nombre.toLowerCase().trim().replace(/\s+/g, '.') + '@ptt.cl';
              return (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-5 text-sm text-gray-500 font-bold">{user.id}</td>
                  <td className="px-6 py-5 font-bold text-gray-900 text-lg">{user.nombre}</td>
                  <td className="px-6 py-5 text-sm text-blue-600 font-medium">{correoMostrar}</td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1.5 rounded-full text-xs font-bold border bg-green-100 text-green-800 border-green-300">
                      ● {user.estado}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm space-x-4">
                    <button
                      onClick={() => {
                        setUsuarioAEditar(user);
                        setVista('formularioUsuario');
                      }}
                      className="text-blue-600 hover:text-blue-800 font-bold underline"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(user.id)}
                      className="text-red-600 hover:text-red-800 font-bold underline"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// FORMULARIO CREAR / EDITAR USUARIO
function FormularioUsuario({ setVista, usuarios, setUsuarios, usuarioAEditar, mostrarToast }) {
  const [formData, setFormData] = useState({
    nombre: usuarioAEditar ? usuarioAEditar.nombre : '',
    rut: usuarioAEditar && usuarioAEditar.rut ? usuarioAEditar.rut : '',
    correo: usuarioAEditar && usuarioAEditar.correo ? usuarioAEditar.correo : '',
    password: usuarioAEditar && usuarioAEditar.password ? usuarioAEditar.password : ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (usuarioAEditar) {
      setUsuarios((prev) =>
        prev.map((u) => (u.id === usuarioAEditar.id ? { ...u, ...formData } : u))
      );
      mostrarToast('Datos del usuario actualizados.', 'exito');
    } else {
      const nuevoId = generarIdUnico('M', usuarios.map((u) => u.id));
      setUsuarios((prev) => [...prev, { id: nuevoId, ...formData, estado: 'Activo' }]);
      mostrarToast(`Usuario ${formData.correo} creado y habilitado.`, 'exito');
    }
    setVista('usuarios');
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-10 rounded-xl shadow-xl border-t-8 border-red-600">
      <div className="flex justify-between items-center mb-8 border-b pb-4">
        <h3 className="text-3xl font-black text-gray-800">
          {usuarioAEditar ? 'Editar Usuario Móvil' : 'Crear Nuevo Usuario'}
        </h3>
        <button
          onClick={() => setVista('usuarios')}
          className="text-gray-500 hover:text-black font-bold uppercase text-sm bg-gray-100 px-4 py-2 rounded"
        >
          ✕ Cancelar
        </button>
      </div>

      <form className="space-y-8" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Nombre Completo</label>
            <input
              type="text"
              required
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              className="w-full border border-gray-300 p-4 rounded bg-gray-50 focus:outline-none focus:border-red-600 text-lg"
              placeholder="Ej: Carlos Silva"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">RUT</label>
            <input
              type="text"
              required
              value={formData.rut}
              onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
              className="w-full border border-gray-300 p-4 rounded bg-gray-50 focus:outline-none focus:border-red-600 text-lg"
              placeholder="12.345.678-9"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">
              Correo Asignado (Login)
            </label>
            <input
              type="email"
              required
              value={formData.correo}
              onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
              className="w-full border border-gray-300 p-4 rounded bg-white focus:outline-none focus:border-red-600 text-lg"
              placeholder="carlos.silva@ptt.cl"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Contraseña</label>
            <input
              type="text"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full border border-gray-300 p-4 rounded bg-white focus:outline-none focus:border-red-600 text-lg"
              placeholder="Escriba una contraseña"
            />
          </div>
        </div>

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            className="bg-black text-white px-10 py-4 rounded-lg font-black text-lg hover:bg-gray-800 shadow-xl transition"
          >
            {usuarioAEditar ? 'Guardar Cambios' : 'Crear Usuario'}
          </button>
        </div>
      </form>
    </div>
  );
}