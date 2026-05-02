// ==================== CÁLCULOS LABORALES ====================

function calcularLiquidacionCompleta(emp) {
  // Validación temprana
  if (!emp || typeof emp !== "object") {
    console.error("Empleado inválido para cálculo:", emp);
    return null;
  }

  try {
    const valorHora = validarNumero(emp.valorHora, 4773, 1);
    const hNorm = validarHoras(emp.horasNormales);
    const hAus = validarHoras(emp.horasAusentes);
    const hFeriado = validarHoras(emp.horasFeriado);

    // Cálculo de horas (CORRECTO LEGALMENTE)
    const sueldoHoras = hNorm * valorHora;
    const descAus = hAus * valorHora;
    // Horas feriado se pagan al 100% (doble) según ley
    const sueldoFeriado = hFeriado * valorHora * 2;
    const antMonto =
      sueldoHoras * (validarNumero(emp.antiguedad, 0, 0, 50) * 0.01);

    let presentismo =
      (validarPorcentaje(emp.presentismo, 10) / 100) * (sueldoHoras + antMonto);
    if (hAus > 0 || validarNumero(emp.diasNoTrabajados) > 0) presentismo = 0;

    const extra50 = validarNumero(emp.horasExtra50) * valorHora * 1.5;
    const extra100 = validarNumero(emp.horasExtra100) * valorHora * 2;

    const remunerativo =
      sueldoHoras +
      sueldoFeriado +
      antMonto +
      presentismo +
      extra50 +
      extra100 +
      validarNumero(emp.riesgoElectrico) +
      validarNumero(emp.comisiones);
    const noRem =
      validarNumero(emp.sumaExtraordinaria) +
      validarNumero(emp.adicionalConvencional);

    const baseAportes = Math.min(remunerativo, CONFIG.TOPE_JUBILATORIO);

    // Descuentos del empleado
    const jubilacion = baseAportes * CONFIG.APORTES.JUBILACION;
    const obraSocial = baseAportes * CONFIG.APORTES.OBRA_SOCIAL;
    const aporteLey19032 = baseAportes * CONFIG.APORTES.LEY_19032;
    const sindicato =
      remunerativo * (validarPorcentaje(emp.porcentajeSindical, 5) / 100);
    const seguro = validarNumero(emp.seguroVida);
    const prestamo = validarNumero(emp.prestamo);

    let descuentos =
      jubilacion + obraSocial + aporteLey19032 + sindicato + seguro + prestamo;
    let netoPreEmbargo = remunerativo + noRem - descuentos;
    const embargo = (validarPorcentaje(emp.embargo, 20) / 100) * netoPreEmbargo;
    const sueldoNeto = netoPreEmbargo - embargo;
    const totalDescuentos = descuentos + embargo;

    // Costo Empresario con RIFL
    const aplicaRifl = emp.aplicaRifl === true;
    const esPyme = emp.esPyme === true;
    const contribucionPatronal = aplicaRifl
      ? CONFIG.CONTRIBUCIONES.RIFL
      : CONFIG.CONTRIBUCIONES.GENERAL;
    const fal = aplicaRifl
      ? esPyme
        ? CONFIG.CONTRIBUCIONES.FAL_PYME
        : CONFIG.CONTRIBUCIONES.FAL_GENERAL
      : 0;
    const aportesPatronales =
      remunerativo * contribucionPatronal + remunerativo * fal;
    const costoEmpresarioTotal = remunerativo + aportesPatronales + noRem;

    const costoGeneral =
      remunerativo + remunerativo * CONFIG.CONTRIBUCIONES.GENERAL + noRem;
    const ahorroMensual = aplicaRifl ? costoGeneral - costoEmpresarioTotal : 0;

    return {
      remunerativo,
      noRem,
      sueldoNeto,
      totalDescuentos,
      jubilacion,
      obraSocial,
      aporteLey19032,
      sindicato,
      prestamo,
      embargo,
      costoEmpresarioTotal,
      ahorroMensual,
      aportesPatronales,
      baseAportes,
      aplicaRifl,
      presentismo,
      antMonto,
      sueldoHoras,
      sueldoFeriado,
      extra50,
      extra100,
      descAus,
      valorHora,
      // Datos adicionales para visualización
      horasNormales: hNorm,
      horasAusentes: hAus,
      horasFeriado: hFeriado,
      riesgoElectrico: validarNumero(emp.riesgoElectrico),
      comisiones: validarNumero(emp.comisiones),
      sumaExtraordinaria: validarNumero(emp.sumaExtraordinaria),
      adicionalConvencional: validarNumero(emp.adicionalConvencional),
      porcentajeSindical: validarPorcentaje(emp.porcentajeSindical, 5),
      seguroVida: seguro,
      prestamo: prestamo,
    };
  } catch (error) {
    console.error("Error en cálculo de liquidación:", error);
    return null;
  }
}

// ==================== FUNCIÓN APARTE: DATOS CRUDOS DEL EMPLEADO ====================
// Esta función muestra TODOS los datos sin filtrar, incluso si no son "correctos"
// Se usa SOLO para visualización, NO para cálculos legales

function obtenerDatosCrudosParaVisualizacion(emp) {
  if (!emp || typeof emp !== "object") {
    return { error: "No hay datos del empleado" };
  }

  const valorHora = validarNumero(emp.valorHora, 4773, 1);
  const horasNormales = validarHoras(emp.horasNormales);
  const horasAusentes = validarHoras(emp.horasAusentes);
  const horasFeriado = validarHoras(emp.horasFeriado);
  const horasExtra50 = validarNumero(emp.horasExtra50);
  const horasExtra100 = validarNumero(emp.horasExtra100);

  // Cálculo CRUDO (sin correcciones) - solo para mostrar
  const sueldoHorasCrudo = horasNormales * valorHora;
  const descuentoHorasAusentesCrudo = horasAusentes * valorHora;
  const sueldoFeriadoCrudo = horasFeriado * valorHora; // Versión simple, sin multiplicador
  const sueldoExtra50Crudo = horasExtra50 * valorHora * 1.5;
  const sueldoExtra100Crudo = horasExtra100 * valorHora * 2;

  return {
    // Datos del empleado
    nombre: emp.nombre,
    cargo: emp.cargo,
    legajo: emp.legajo,
    cuil: emp.cuil,
    fechaIngreso: emp.fechaIngreso,
    antiguedad: emp.antiguedad || 0,
    aplicaRifl: emp.aplicaRifl === true,
    esPyme: emp.esPyme === true,

    // Datos del empleador
    razonSocial: emp.razonSocial,
    cuitEmpleador: emp.cuitEmpleador,
    direccionEmpleador: emp.direccionEmpleador,
    actividad: emp.actividad,

    // Datos bancarios
    bancoDeposito: emp.bancoDeposito,
    lugarPago: emp.lugarPago,
    periodo: emp.periodo,
    fechaPago: emp.fechaPago,
    formaPago: emp.formaPago,

    // Horas (datos crudos)
    valorHora: valorHora,
    horasNormales: horasNormales,
    sueldoHorasCrudo: sueldoHorasCrudo,
    horasAusentes: horasAusentes,
    descuentoHorasAusentesCrudo: descuentoHorasAusentesCrudo,
    horasFeriado: horasFeriado,
    sueldoFeriadoCrudo: sueldoFeriadoCrudo,
    horasExtra50: horasExtra50,
    sueldoExtra50Crudo: sueldoExtra50Crudo,
    horasExtra100: horasExtra100,
    sueldoExtra100Crudo: sueldoExtra100Crudo,

    // Conceptos remunerativos
    riesgoElectrico: validarNumero(emp.riesgoElectrico),
    comisiones: validarNumero(emp.comisiones),
    presentismoPorcentaje: validarPorcentaje(emp.presentismo, 10),

    // Conceptos no remunerativos
    sumaExtraordinaria: validarNumero(emp.sumaExtraordinaria),
    adicionalConvencional: validarNumero(emp.adicionalConvencional),

    // Descuentos
    porcentajeSindical: validarPorcentaje(emp.porcentajeSindical, 5),
    seguroVida: validarNumero(emp.seguroVida),
    prestamo: validarNumero(emp.prestamo),
    embargoPorcentaje: validarPorcentaje(emp.embargo, 20),

    // sindicato
    sindicato: emp.sindicato,
  };
}
