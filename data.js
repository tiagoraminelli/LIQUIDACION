// ==================== CONSTANTES (Ley Argentina + RIFL) ====================
const TOPE_JUBILATORIO = 1750000; // Actualizado 2026

// Aportes del empleado (descuentos)
const PORC_JUBILACION = 0.11; // 11% - SIPA
const PORC_OBRA_SOCIAL = 0.03; // 3% - Ley 23.660
const PORC_LEY_19032 = 0.03; // 3% - Aporte adicional a obras sociales (Ley 19.032)
// NOTA: El PAMI NO se descuenta a empleados activos. Solo aplica a jubilados.

// Contribuciones patronales (costo empresa)
const CONTRIBUCION_PATRONAL_GENERAL = 0.275; // 27.5%
const CONTRIBUCION_PATRONAL_RIFL = 0.15; // 15% nuevo régimen
const FAL_GENERAL = 0.01; // 1% Fondo Asistencia Laboral
const FAL_PYME = 0.025; // 2.5% para PyMEs

// ==================== DATOS INICIALES ====================
let empleados = [];

const empleadosEjemplo = [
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
    tarea: "Lecturista",
    sindicato: "Unión Obreros de la Construcción",
    obraSocialNombre: "O.S. Personal de la Construcción",
    cct: "Unión Obreros de la Construcción",
    categoria: "Oficial",
    contratacion: "Personal de la Construcción Ley 22.250",
    valorHora: 4773,
    horasNormales: 99,
    horasAusentes: 9,
    horasFeriado: 0,
    antiguedad: 0,
    horasExtra50: 0,
    horasExtra100: 0,
    comisiones: 0,
    riesgoElectrico: 64435.5,
    presentismo: 10,
    sumaExtraordinaria: 134100,
    adicionalConvencional: 20115,
    asignacionFamiliar: 0,
    ayudaEscolar: 0,
    viaticos: 0,
    diasNoTrabajados: 0,
    diasEnfermedad: 0,
    porcentajeSindical: 2.5,
    seguroVida: 14749.86,
    cuotaSolidaria: 0,
    prestamo: 200000,
    embargo: 0,
    bancoDeposito: "Nuevo Banco de Santa Fe SA",
    lugarPago: "Prov. Santa Fe",
    periodo: "03/2026",
    fechaPago: "2026-04-08",
    formaPago: "Depositado en cuenta",
    aplicaRifl: true,
    esPyme: true,
  },
];

// Inicializar localStorage
if (!localStorage.getItem("empleados")) {
  empleados = empleadosEjemplo;
  localStorage.setItem("empleados", JSON.stringify(empleados));
} else {
  empleados = JSON.parse(localStorage.getItem("empleados"));
}
