// ==================== GESTIÓN DE ESTADO Y STORAGE ====================

const Store = (function () {
  let _empleados = [];
  let _listeners = [];

  // Datos de ejemplo
  const EMPLEADOS_EJEMPLO = [
    {
      id: 1700000000001,
      razonSocial: "Latín América Postal S.A.",
      cuitEmpleador: "30-66315061-4",
      direccionEmpleador: "Neuquen 2915, CABA",
      actividad: "Servicio de Correo Postal",
      legajo: "4031",
      nombre: "PEREYRA, LEON MARTIN SIRIO",
      cuil: "20-42444224-4",
      fechaIngreso: "2024-03-02",
      cargo: "Lecturista Litoral Gas",
      sindicato: "Unión Obreros de la Construcción",
      valorHora: 4773,
      horasNormales: 99,
      horasAusentes: 9,
      horasFeriado: 9,
      antiguedad: 0,
      presentismo: 10,
      riesgoElectrico: 64435.5,
      sumaExtraordinaria: 134100,
      adicionalConvencional: 20115,
      porcentajeSindical: 2.5,
      seguroVida: 14749.86,
      prestamo: 200000,
      aplicaRifl: true,
      esPyme: true,
      bancoDeposito: "Nuevo Banco de Santa Fe SA",
      lugarPago: "Prov. Santa Fe",
      periodo: "03/2026",
      fechaPago: "2026-04-08",
      formaPago: "Depositado en cuenta",
    },
  ];

  function _persistir() {
    try {
      localStorage.setItem("empleados", JSON.stringify(_empleados));
    } catch (e) {
      console.error("Error guardando en localStorage:", e);
    }
  }

  function _cargar() {
    try {
      const guardados = localStorage.getItem("empleados");
      if (guardados) {
        _empleados = JSON.parse(guardados);
      } else {
        _empleados = [...EMPLEADOS_EJEMPLO];
        _persistir();
      }
    } catch (e) {
      console.error("Error cargando datos:", e);
      _empleados = [...EMPLEADOS_EJEMPLO];
    }
  }

  function _notificar() {
    _listeners.forEach((fn) => fn(_empleados));
  }

  // API pública
  return {
    // Obtener copia defensiva de los empleados
    getEmpleados() {
      return [..._empleados];
    },

    // Suscribirse a cambios
    suscribir(fn) {
      if (typeof fn === "function") _listeners.push(fn);
      return () => {
        _listeners = _listeners.filter((f) => f !== fn);
      };
    },

    // Agregar empleado
    agregar(empleado) {
      if (!empleado || !empleado.nombre) {
        console.error("Empleado inválido");
        return false;
      }
      const nuevoEmpleado = { ...empleado, id: Date.now() };
      _empleados.push(nuevoEmpleado);
      _persistir();
      _notificar();
      return true;
    },

    // Eliminar empleado
    eliminar(id) {
      if (!id) return false;
      const index = _empleados.findIndex((e) => e.id === id);
      if (index === -1) return false;
      _empleados.splice(index, 1);
      _persistir();
      _notificar();
      return true;
    },

    // Inicializar
    init() {
      _cargar();
      _notificar();
    },
  };
})();
