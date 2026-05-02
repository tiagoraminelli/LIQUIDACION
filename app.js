// ==================== LÓGICA PRINCIPAL ====================
// Asegurar que las constantes estén disponibles (fallback por si data.js no cargó)
if (typeof TOPE_JUBILATORIO === "undefined") {
  var TOPE_JUBILATORIO = 1750000;
  var PORC_JUBILACION = 0.11;
  var PORC_OBRA_SOCIAL = 0.03;
  var PORC_LEY_19032 = 0.03;
  var CONTRIBUCION_PATRONAL_GENERAL = 0.275;
  var CONTRIBUCION_PATRONAL_RIFL = 0.15;
  var FAL_GENERAL = 0.01;
  var FAL_PYME = 0.025;
}

function calcularLiquidacionCompleta(emp) {
  let valorHora = emp.valorHora || 4773;
  let hNorm = emp.horasNormales || 0;
  let hAus = emp.horasAusentes || 0;
  let hFeriado = emp.horasFeriado || 0;

  let sueldoHoras = hNorm * valorHora;
  let descAus = hAus * valorHora;
  let sueldoFeriado = hFeriado * valorHora;
  let antMonto = sueldoHoras * ((emp.antiguedad || 0) * 0.01);

  let presentismo = ((emp.presentismo || 0) / 100) * (sueldoHoras + antMonto);
  if (hAus > 0 || (emp.diasNoTrabajados || 0) > 0) presentismo = 0;

  let extra50 = (emp.horasExtra50 || 0) * valorHora * 1.5;
  let extra100 = (emp.horasExtra100 || 0) * valorHora * 2;

  let remunerativo =
    sueldoHoras +
    sueldoFeriado +
    antMonto +
    presentismo +
    extra50 +
    extra100 +
    (emp.riesgoElectrico || 0) +
    (emp.comisiones || 0);
  let noRem = (emp.sumaExtraordinaria || 0) + (emp.adicionalConvencional || 0);

  let baseAportes = Math.min(remunerativo, TOPE_JUBILATORIO);

  // Descuentos del empleado (los correctos)
  let jubilacion = baseAportes * PORC_JUBILACION;
  let obraSocial = baseAportes * PORC_OBRA_SOCIAL;
  let aporteLey19032 = baseAportes * PORC_LEY_19032; // Aporte adicional Obra Social
  let sindicato = remunerativo * ((emp.porcentajeSindical || 0) / 100);
  let seguro = emp.seguroVida || 0;
  let prestamo = emp.prestamo || 0;

  let descuentos =
    jubilacion + obraSocial + aporteLey19032 + sindicato + seguro + prestamo;
  let netoPreEmbargo = remunerativo + noRem - descuentos;
  let embargo = ((emp.embargo || 0) / 100) * netoPreEmbargo;
  let sueldoNeto = netoPreEmbargo - embargo;

  // COSTO EMPRESARIO con RIFL
  const aplicaRifl = emp.aplicaRifl === true;
  const esPyme = emp.esPyme === true;
  let contribucionPatronal = aplicaRifl
    ? CONTRIBUCION_PATRONAL_RIFL
    : CONTRIBUCION_PATRONAL_GENERAL;
  let fal = aplicaRifl ? (esPyme ? FAL_PYME : FAL_GENERAL) : 0;
  let aportesPatronales =
    remunerativo * contribucionPatronal + remunerativo * fal;
  let costoEmpresarioTotal = remunerativo + aportesPatronales + noRem;

  let costoGeneral =
    remunerativo + remunerativo * CONTRIBUCION_PATRONAL_GENERAL + noRem;
  let ahorroMensual = aplicaRifl ? costoGeneral - costoEmpresarioTotal : 0;

  return {
    remunerativo,
    noRem,
    sueldoNeto,
    descuentos: descuentos + embargo,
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
  };
}

function agregarEmpleado() {
  let emp = {
    id: Date.now(),
    razonSocial: document.getElementById("razonSocial").value,
    cuitEmpleador: document.getElementById("cuitEmpleador").value,
    direccionEmpleador: document.getElementById("direccionEmpleador").value,
    actividad: document.getElementById("actividad").value,
    legajo: document.getElementById("legajo").value,
    nombre: document.getElementById("nombre").value.trim(),
    cuil: document.getElementById("cuil").value,
    fechaIngreso: document.getElementById("fechaIngreso").value,
    cargo: document.getElementById("cargo").value,
    sindicato: document.getElementById("sindicato").value,
    obraSocialNombre: document.getElementById("sindicato").value,
    valorHora: parseFloat(document.getElementById("valorHora").value) || 4773,
    horasNormales:
      parseInt(document.getElementById("horasNormales").value) || 0,
    horasAusentes:
      parseInt(document.getElementById("horasAusentes").value) || 0,
    horasFeriado: parseInt(document.getElementById("horasFeriado").value) || 0,
    antiguedad: parseInt(document.getElementById("antiguedad").value) || 0,
    presentismo: parseFloat(document.getElementById("presentismo").value) || 0,
    horasExtra50: parseInt(document.getElementById("horasExtra50").value) || 0,
    horasExtra100:
      parseInt(document.getElementById("horasExtra100").value) || 0,
    riesgoElectrico:
      parseFloat(document.getElementById("riesgoElectrico").value) || 0,
    comisiones: parseFloat(document.getElementById("comisiones").value) || 0,
    sumaExtraordinaria:
      parseFloat(document.getElementById("sumaExtraordinaria").value) || 0,
    adicionalConvencional:
      parseFloat(document.getElementById("adicionalConvencional").value) || 0,
    porcentajeSindical:
      parseFloat(document.getElementById("porcentajeSindical").value) || 0,
    seguroVida: parseFloat(document.getElementById("seguroVida").value) || 0,
    prestamo: parseFloat(document.getElementById("prestamo").value) || 0,
    embargo: parseFloat(document.getElementById("embargo").value) || 0,
    aplicaRifl: document.getElementById("aplicaRifl").checked,
    esPyme: document.getElementById("esPyme").checked,
    periodo: document.getElementById("periodo").value || "03/2026",
    fechaPago: document.getElementById("fechaPago").value || "2026-04-08",
    bancoDeposito: document.getElementById("bancoDeposito").value,
    lugarPago: document.getElementById("lugarPago").value,
    formaPago: document.getElementById("formaPago").value,
    cct: "",
    categoria: "",
    diasNoTrabajados: 0,
    diasEnfermedad: 0,
  };

  if (!emp.nombre || !emp.cargo) {
    alert("Complete los campos obligatorios: Nombre y Cargo");
    return;
  }

  empleados.push(emp);
  guardarYRefrescar();
  limpiarFormularioMensual();
}

function guardarYRefrescar() {
  guardarEmpleados();
  actualizarTabla();
  actualizarResumenCosto();
}

function actualizarTabla() {
  let tbody = document.getElementById("listaEmpleados");
  if (!empleados.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: #999">No hay empleados registrados</td></tr>`;
    return;
  }

  let html = "";
  empleados.forEach((emp) => {
    let calc = calcularLiquidacionCompleta(emp);
    let regimen = emp.aplicaRifl ? "🔵 RIFL" : "⚪ General";
    html += `
      <tr>
        <td>${emp.legajo || "-"}</td>
        <td>${emp.nombre}</td>
        <td>${emp.cargo}</td>
        <td>${regimen}</td>
        <td><strong>${formatearPeso(calc.sueldoNeto)}</strong></td>
        <td class="actions">
          <button onclick="verDetalle(${emp.id})">Detalle</button>
          <button onclick="verRecibo(${emp.id})">Recibo</button>
          <button onclick="eliminarEmpleado(${emp.id})">Eliminar</button>
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
  document.getElementById("empleadosCount").innerText =
    `${empleados.length} empleados`;
}

function actualizarResumenCosto() {
  let totalBruto = 0,
    totalNeto = 0,
    totalDesc = 0,
    totalCosto = 0,
    totalAhorro = 0;
  empleados.forEach((emp) => {
    let c = calcularLiquidacionCompleta(emp);
    totalBruto += c.remunerativo;
    totalNeto += c.sueldoNeto;
    totalDesc += c.descuentos;
    totalCosto += c.costoEmpresarioTotal;
    totalAhorro += c.ahorroMensual;
  });
  document.getElementById("totalEmpleados").innerText = empleados.length;
  document.getElementById("totalBruto").innerText = formatearPeso(totalBruto);
  document.getElementById("totalNeto").innerText = formatearPeso(totalNeto);
  document.getElementById("totalDescuentos").innerText =
    formatearPeso(totalDesc);
  document.getElementById("totalCostoEmpresario").innerText =
    formatearPeso(totalCosto);
  document.getElementById("totalAhorroRifl").innerText =
    formatearPeso(totalAhorro);
}

function verDetalle(id) {
  let emp = empleados.find((e) => e.id === id);
  if (!emp) return;
  let c = calcularLiquidacionCompleta(emp);

  let detalle = `
    <div class="detalle-content">
      <div class="detalle-section">
        <div class="detalle-row"><span class="detalle-label">Empleado:</span><span class="detalle-value">${emp.nombre}</span></div>
        <div class="detalle-row"><span class="detalle-label">Cargo:</span><span class="detalle-value">${emp.cargo}</span></div>
        <div class="detalle-row"><span class="detalle-label">Régimen:</span><span class="detalle-value">${emp.aplicaRifl ? "RIFL (Ley Modernización Laboral)" : "General"}</span></div>
      </div>
      <div class="detalle-section">
        <div class="detalle-title">Haberes</div>
        <div class="detalle-row"><span class="detalle-label">Total Remunerativo:</span><span class="detalle-value">${formatearPeso(c.remunerativo)}</span></div>
        ${c.noRem > 0 ? `<div class="detalle-row"><span class="detalle-label">No Remunerativos:</span><span class="detalle-value">${formatearPeso(c.noRem)}</span></div>` : ""}
      </div>
      <div class="detalle-section">
        <div class="detalle-title">Descuentos</div>
        <div class="detalle-row"><span class="detalle-label">Jubilación (11%):</span><span class="detalle-value">${formatearPeso(c.jubilacion)}</span></div>
        <div class="detalle-row"><span class="detalle-label">Obra Social (3%):</span><span class="detalle-value">${formatearPeso(c.obraSocial)}</span></div>
        <div class="detalle-row"><span class="detalle-label">Aporte Ley 19.032 (3%):</span><span class="detalle-value">${formatearPeso(c.aporteLey19032)}</span></div>
        ${c.sindicato > 0 ? `<div class="detalle-row"><span class="detalle-label">Cuota Sindical:</span><span class="detalle-value">${formatearPeso(c.sindicato)}</span></div>` : ""}
        ${c.prestamo > 0 ? `<div class="detalle-row"><span class="detalle-label">Préstamo:</span><span class="detalle-value">${formatearPeso(c.prestamo)}</span></div>` : ""}
        <div class="detalle-row detalle-total"><span class="detalle-label">Total Descuentos:</span><span class="detalle-value">${formatearPeso(c.descuentos)}</span></div>
      </div>
      <div class="detalle-section">
        <div class="detalle-title">Costo Empresario</div>
        <div class="detalle-row"><span class="detalle-label">Aportes Patronales:</span><span class="detalle-value">${formatearPeso(c.aportesPatronales)}</span></div>
        <div class="detalle-row"><span class="detalle-label">Costo Total Empresa:</span><span class="detalle-value">${formatearPeso(c.costoEmpresarioTotal)}</span></div>
        ${c.ahorroMensual > 0 ? `<div class="detalle-row detalle-total"><span class="detalle-label">💰 Ahorro por RIFL:</span><span class="detalle-value detalle-descuento">${formatearPeso(c.ahorroMensual)}</span></div>` : ""}
      </div>
      <div class="detalle-section detalle-final">
        <div class="detalle-row detalle-net"><span class="detalle-label">Sueldo Neto a Pagar:</span><span class="detalle-value">${formatearPeso(c.sueldoNeto)}</span></div>
        <div class="detalle-row"><span class="detalle-label">Son:</span><span class="detalle-value">${numeroALetras(c.sueldoNeto)}</span></div>
      </div>
    </div>
  `;

  document.getElementById("detalleLiquidacion").innerHTML = detalle;
  document.getElementById("modal").style.display = "flex";
}

function verRecibo(id) {
  let emp = empleados.find((e) => e.id === id);
  if (!emp) return;
  let c = calcularLiquidacionCompleta(emp);

  let recibo = `
    <div class="recibo-header">
      <h3>${emp.razonSocial || "EMPRESA"}</h3>
      <p>CUIT: ${emp.cuitEmpleador || "-"} | ${emp.direccionEmpleador || "-"}</p>
    </div>
    
    <div class="recibo-info-row">
      <span><strong>Período:</strong> ${emp.periodo || "-"}</span>
      <span><strong>Fecha Pago:</strong> ${emp.fechaPago || "-"}</span>
    </div>
    
    <div class="recibo-info-row">
      <span><strong>Legajo:</strong> ${emp.legajo || "-"}</span>
      <span><strong>Empleado:</strong> ${emp.nombre}</span>
      <span><strong>CUIL:</strong> ${emp.cuil || "-"}</span>
    </div>
    
    <div class="recibo-info-row">
      <span><strong>Ingreso:</strong> ${formatearFecha(emp.fechaIngreso)}</span>
      <span><strong>Cargo:</strong> ${emp.cargo}</span>
      <span><strong>Régimen:</strong> ${emp.aplicaRifl ? "RIFL" : "General"}</span>
    </div>
    
    <table class="recibo-table">
      <thead><tr><th>Concepto</th><th>Haberes</th><th>Descuentos</th></tr></thead>
      <tbody>
        <tr><td>Horas Normales</td><td>${formatearPeso(c.sueldoHoras)}</td><td>-</td></tr>
        ${c.antMonto > 0 ? `<tr><td>Antigüedad (${emp.antiguedad}%)</td><td>${formatearPeso(c.antMonto)}</td><td>-</td></tr>` : ""}
        ${c.presentismo > 0 ? `<tr><td>Presentismo (${emp.presentismo}%)</td><td>${formatearPeso(c.presentismo)}</td><td>-</td></tr>` : ""}
        ${c.extra50 > 0 ? `<tr><td>Horas Extra 50%</td><td>${formatearPeso(c.extra50)}</td><td>-</td></tr>` : ""}
        <tr><td>Jubilación (11%)</td><td>-</td><td>${formatearPeso(c.jubilacion)}</td></tr>
        <tr><td>Obra Social (3%)</td><td>-</td><td>${formatearPeso(c.obraSocial)}</td></tr>
        <tr><td>Aporte Ley 19.032 (3%)</td><td>-</td><td>${formatearPeso(c.aporteLey19032)}</td></tr>
        ${c.sindicato > 0 ? `<tr><td>Cuota Sindical</td><td>-</td><td>${formatearPeso(c.sindicato)}</td></tr>` : ""}
        ${c.prestamo > 0 ? `<tr><td>Préstamo</td><td>-</td><td>${formatearPeso(c.prestamo)}</td></tr>` : ""}
      </tbody>
      <tfoot>
        <tr><td><strong>Totales</strong></td><td><strong>${formatearPeso(c.remunerativo + c.noRem)}</strong></td><td><strong>${formatearPeso(c.descuentos)}</strong></td></tr>
      </tfoot>
    </table>
    
    <div class="costo-empresario" style="background: #f5f5f5; padding: 1rem; margin: 1rem 0; border-radius: 4px;">
      <strong>💼 Costo Empresario Total: ${formatearPeso(c.costoEmpresarioTotal)}</strong>
      ${c.ahorroMensual > 0 ? `<br><span style="color: #2e7d32;">💰 Ahorro por RIFL: ${formatearPeso(c.ahorroMensual)}</span>` : ""}
    </div>
    
    <div class="recibo-totales">
      <strong>Sueldo Neto: ${formatearPeso(c.sueldoNeto)}</strong>
      <div>${numeroALetras(c.sueldoNeto)}</div>
    </div>
    
    <div class="recibo-footer">
      <p>Depositado en: ${emp.bancoDeposito || "-"} | ${emp.formaPago || "-"}</p>
      <p>Recibo no válido como comprobante fiscal</p>
    </div>
  `;

  document.getElementById("vistaPreviaRecibo").innerHTML = recibo;
  cambiarTab("recibo");
}

function eliminarEmpleado(id) {
  if (confirm("¿Eliminar este empleado permanentemente?")) {
    empleados = empleados.filter((e) => e.id !== id);
    guardarYRefrescar();
  }
}

function imprimirReciboGlobal() {
  let contenido = document.getElementById("vistaPreviaRecibo").innerHTML;
  let win = window.open("", "_blank");
  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Recibo de Sueldo</title>
      <style>
        body { font-family: 'Inter', monospace; padding: 20px; }
        .recibo-header { text-align: center; margin-bottom: 20px; border-bottom: 1px solid #000; padding-bottom: 10px; }
        .recibo-info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; }
        .recibo-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        .recibo-table th, .recibo-table td { border: 1px solid #aaa; padding: 6px; text-align: left; }
        .costo-empresario { background: #f5f5f5; padding: 10px; margin: 10px 0; border-radius: 4px; }
        .recibo-totales { margin-top: 15px; text-align: right; border-top: 1px solid #000; padding-top: 10px; }
        .recibo-footer { margin-top: 20px; font-size: 10px; text-align: center; color: #666; }
      </style>
    </head>
    <body>${contenido}</body>
    </html>
  `);
  win.document.close();
  win.print();
}

// Eventos globales
window.onclick = function (event) {
  if (event.target === document.getElementById("modal")) cerrarModal();
};

document.addEventListener("DOMContentLoaded", function () {
  cargarEmpleados();
  actualizarTabla();
  actualizarResumenCosto();
});
