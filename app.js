// Constantes
const TOPE_JUBILATORIO = 1577391.4;
const PORC_JUBILACION = 0.11;
const PORC_OBRA_SOCIAL = 0.03;
const PORC_PAMI = 0.03;

// Variable global para el ID del empleado seleccionado
let ultimoIdSeleccionado = null;

// ==================== LIQUIDACIÓN MENSUAL ====================

function calcularLiquidacion(empleado) {
  let valorHora = empleado.valorHora || 4773;
  let horasNormales = empleado.horasNormales || 0;
  let horasAusentes = empleado.horasAusentes || 0;
  let horasFeriado = empleado.horasFeriado || 0;

  // Cálculo por horas
  let sueldoHorasNormales = horasNormales * valorHora;
  let descuentoHorasAusentes = horasAusentes * valorHora;
  let sueldoHorasFeriado = horasFeriado * valorHora;

  // Antigüedad
  let antiguedadPorcentaje = empleado.antiguedad * 0.01;
  let antiguedadMonto = sueldoHorasNormales * antiguedadPorcentaje;

  // Presentismo (solo si no hay ausencias)
  let presentismoMonto = 0;
  if (horasAusentes === 0 && (empleado.diasNoTrabajados || 0) === 0) {
    presentismoMonto =
      (sueldoHorasNormales + antiguedadMonto) * (empleado.presentismo / 100);
  }

  // Horas extras
  let valorHoraNormal = valorHora;
  let horasExtra50Monto =
    (empleado.horasExtra50 || 0) * (valorHoraNormal * 1.5);
  let horasExtra100Monto =
    (empleado.horasExtra100 || 0) * (valorHoraNormal * 2);

  // Conceptos adicionales
  let riesgoElectrico = empleado.riesgoElectrico || 0;
  let comisiones = empleado.comisiones || 0;

  // Conceptos no remunerativos
  let sumaExtraordinaria = empleado.sumaExtraordinaria || 0;
  let adicionalConvencional = empleado.adicionalConvencional || 0;
  let asignacionFamiliar = empleado.asignacionFamiliar || 0;
  let ayudaEscolar = empleado.ayudaEscolar || 0;
  let viaticos = empleado.viaticos || 0;
  let noRemunerativos =
    sumaExtraordinaria +
    adicionalConvencional +
    asignacionFamiliar +
    ayudaEscolar +
    viaticos;

  // Sueldo bruto remunerativo
  let sueldoBrutoRemunerativo =
    sueldoHorasNormales +
    sueldoHorasFeriado +
    antiguedadMonto +
    presentismoMonto +
    horasExtra50Monto +
    horasExtra100Monto +
    riesgoElectrico +
    comisiones;
  console.log("Sueldo Bruto Remunerativo:", sueldoBrutoRemunerativo);
  console.log("sueldo en horas normales:", sueldoHorasNormales);
  console.log("sueldo en horas feriado:", sueldoHorasFeriado);
  console.log("antiguedadMonto:", antiguedadMonto);
  console.log("presentismoMonto:", presentismoMonto);
  console.log("horasExtra50Monto:", horasExtra50Monto);
  console.log("horasExtra100Monto:", horasExtra100Monto);
  console.log("riesgoElectrico:", riesgoElectrico);
  console.log("comisiones:", comisiones);

  // Aplicar tope jubilatorio
  let baseAportes = Math.min(sueldoBrutoRemunerativo, TOPE_JUBILATORIO);

  // Descuentos de ley
  let jubilacion = baseAportes * PORC_JUBILACION;
  let obraSocial = baseAportes * PORC_OBRA_SOCIAL;
  let pami = baseAportes * PORC_PAMI;

  // Descuentos sindicales
  let porcentajeSindical = (empleado.porcentajeSindical || 0) / 100;
  let sindicato = sueldoBrutoRemunerativo * porcentajeSindical;
  let seguroVida = empleado.seguroVida || 0;
  let cuotaSolidaria =
    sueldoBrutoRemunerativo * ((empleado.cuotaSolidaria || 0) / 100);
  let prestamo = empleado.prestamo || 0;

  let totalDescuentos =
    jubilacion +
    obraSocial +
    pami +
    sindicato +
    seguroVida +
    cuotaSolidaria +
    prestamo;
  let sueldoNetoPreEmbargo =
    sueldoBrutoRemunerativo + noRemunerativos - totalDescuentos;

  // Embargo
  let embargo = 0;
  if (empleado.embargo && empleado.embargo > 0) {
    embargo = sueldoNetoPreEmbargo * (empleado.embargo / 100);
  }

  let sueldoNeto = sueldoNetoPreEmbargo - embargo;

  return {
    sueldoBrutoRemunerativo: sueldoBrutoRemunerativo,
    sueldoBrutoTotal: sueldoBrutoRemunerativo + noRemunerativos,
    sueldoHorasNormales: sueldoHorasNormales,
    descuentoHorasAusentes: descuentoHorasAusentes,
    sueldoHorasFeriado: sueldoHorasFeriado,
    antiguedadMonto: antiguedadMonto,
    presentismoMonto: presentismoMonto,
    horasExtra50Monto: horasExtra50Monto,
    horasExtra100Monto: horasExtra100Monto,
    riesgoElectrico: riesgoElectrico,
    comisiones: comisiones,
    sumaExtraordinaria: sumaExtraordinaria,
    adicionalConvencional: adicionalConvencional,
    asignacionFamiliar: asignacionFamiliar,
    ayudaEscolar: ayudaEscolar,
    viaticos: viaticos,
    jubilacion: jubilacion,
    obraSocial: obraSocial,
    pami: pami,
    sindicato: sindicato,
    seguroVida: seguroVida,
    cuotaSolidaria: cuotaSolidaria,
    prestamo: prestamo,
    embargo: embargo,
    totalDescuentos: totalDescuentos + embargo,
    sueldoNeto: sueldoNeto,
    baseAportes: baseAportes,
    valorHora: valorHora,
  };
}

function agregarEmpleado() {
  let empleado = {
    id: Date.now(),
    // Datos empleador
    razonSocial: document.getElementById("razonSocial").value,
    cuitEmpleador: document.getElementById("cuitEmpleador").value,
    direccionEmpleador: document.getElementById("direccionEmpleador").value,
    actividad: document.getElementById("actividad").value,
    // Datos empleado
    legajo: document.getElementById("legajo").value,
    nombre: document.getElementById("nombre").value.trim(),
    cuil: document.getElementById("cuil").value.trim(),
    fechaIngreso: document.getElementById("fechaIngreso").value,
    cargo: document.getElementById("cargo").value.trim(),
    tarea: document.getElementById("tarea").value,
    // Convenio
    sindicato: document.getElementById("sindicato").value,
    obraSocialNombre: document.getElementById("obraSocialNombre").value,
    cct: document.getElementById("cct").value,
    categoria: document.getElementById("categoria").value,
    contratacion: document.getElementById("contratacion").value,
    // Horas
    valorHora: parseFloat(document.getElementById("valorHora").value) || 4773,
    horasNormales:
      parseInt(document.getElementById("horasNormales").value) || 0,
    horasAusentes:
      parseInt(document.getElementById("horasAusentes").value) || 0,
    horasFeriado: parseInt(document.getElementById("horasFeriado").value) || 0,
    // Remunerativos
    antiguedad: parseInt(document.getElementById("antiguedad").value) || 0,
    horasExtra50: parseInt(document.getElementById("horasExtra50").value) || 0,
    horasExtra100:
      parseInt(document.getElementById("horasExtra100").value) || 0,
    comisiones: parseFloat(document.getElementById("comisiones").value) || 0,
    riesgoElectrico:
      parseFloat(document.getElementById("riesgoElectrico").value) || 0,
    presentismo: parseFloat(document.getElementById("presentismo").value) || 0,
    // No remunerativos
    sumaExtraordinaria:
      parseFloat(document.getElementById("sumaExtraordinaria").value) || 0,
    adicionalConvencional:
      parseFloat(document.getElementById("adicionalConvencional").value) || 0,
    asignacionFamiliar:
      parseFloat(document.getElementById("asignacionFamiliar").value) || 0,
    ayudaEscolar:
      parseFloat(document.getElementById("ayudaEscolar").value) || 0,
    viaticos: parseFloat(document.getElementById("viaticos").value) || 0,
    // Ausencias
    diasNoTrabajados:
      parseInt(document.getElementById("diasNoTrabajados").value) || 0,
    diasEnfermedad:
      parseInt(document.getElementById("diasEnfermedad").value) || 0,
    // Descuentos
    porcentajeSindical:
      parseFloat(document.getElementById("porcentajeSindical").value) || 0,
    seguroVida: parseFloat(document.getElementById("seguroVida").value) || 0,
    cuotaSolidaria:
      parseFloat(document.getElementById("cuotaSolidaria").value) || 0,
    prestamo: parseFloat(document.getElementById("prestamo").value) || 0,
    embargo: parseFloat(document.getElementById("embargo").value) || 0,
    // Datos pago
    bancoDeposito: document.getElementById("bancoDeposito").value,
    lugarPago: document.getElementById("lugarPago").value,
    periodo: document.getElementById("periodo").value,
    fechaPago: document.getElementById("fechaPago").value,
    formaPago: document.getElementById("formaPago").value,
  };

  if (!empleado.nombre || !empleado.cargo) {
    alert("Complete los campos obligatorios");
    return;
  }

  empleados.push(empleado);
  actualizarTabla();
  limpiarFormulario();
  actualizarResumen();
  guardarEmpleados();
  actualizarContador();
}

function verDetalle(id) {
  ultimoIdSeleccionado = id;
  let empleado = empleados.find((emp) => emp.id === id);
  if (!empleado) return;

  let l = calcularLiquidacion(empleado);

  let detalle = `
    <div class="detalle-content">
      <div class="detalle-section">
        <div class="detalle-row"><span class="detalle-label">Legajo:</span><span class="detalle-value">${empleado.legajo || "-"}</span></div>
        <div class="detalle-row"><span class="detalle-label">Nombre:</span><span class="detalle-value">${empleado.nombre}</span></div>
        <div class="detalle-row"><span class="detalle-label">CUIL:</span><span class="detalle-value">${empleado.cuil || "-"}</span></div>
        <div class="detalle-row"><span class="detalle-label">Cargo:</span><span class="detalle-value">${empleado.cargo}</span></div>
        <div class="detalle-row"><span class="detalle-label">Antigüedad:</span><span class="detalle-value">${empleado.antiguedad} años</span></div>
      </div>
      <div class="detalle-section">
        <div class="detalle-title">Haberes</div>
        <div class="detalle-row"><span class="detalle-label">Horas Normales (${empleado.horasNormales} hs x $${l.valorHora}):</span><span class="detalle-value">$${l.sueldoHorasNormales.toFixed(2)}</span></div>
        ${empleado.horasFeriado > 0 ? `<div class="detalle-row"><span class="detalle-label">Hs. Feriado (${empleado.horasFeriado} hs):</span><span class="detalle-value">$${l.sueldoHorasFeriado.toFixed(2)}</span></div>` : ""}
        <div class="detalle-row"><span class="detalle-label">Antigüedad (${empleado.antiguedad}%):</span><span class="detalle-value">$${l.antiguedadMonto.toFixed(2)}</span></div>
        <div class="detalle-row"><span class="detalle-label">Presentismo (${empleado.presentismo}%):</span><span class="detalle-value">$${l.presentismoMonto.toFixed(2)}</span></div>
        ${empleado.riesgoElectrico > 0 ? `<div class="detalle-row"><span class="detalle-label">Concepto de aumentos:</span><span class="detalle-value">$${l.riesgoElectrico.toFixed(2)}</span></div>` : ""}
        <div class="detalle-row detalle-total"><span class="detalle-label">Total Remunerativo:</span><span class="detalle-value">$${l.sueldoBrutoRemunerativo.toFixed(2)}</span></div>
      </div>
      <div class="detalle-section">
        <div class="detalle-title">No Remunerativos</div>
        ${empleado.sumaExtraordinaria > 0 ? `<div class="detalle-row"><span class="detalle-label">Suma Extraord. No Remun.:</span><span class="detalle-value">$${l.sumaExtraordinaria.toFixed(2)}</span></div>` : ""}
        ${empleado.adicionalConvencional > 0 ? `<div class="detalle-row"><span class="detalle-label">Adic. Convencional:</span><span class="detalle-value">$${l.adicionalConvencional.toFixed(2)}</span></div>` : ""}
      </div>
      <div class="detalle-section">
        <div class="detalle-title">Descuentos</div>
        <div class="detalle-row"><span class="detalle-label">Jubilación (11%):</span><span class="detalle-value">$${l.jubilacion.toFixed(2)}</span></div>
        <div class="detalle-row"><span class="detalle-label">Obra Social (3%):</span><span class="detalle-value">$${l.obraSocial.toFixed(2)}</span></div>
        <div class="detalle-row"><span class="detalle-label">PAMI (3%):</span><span class="detalle-value">$${l.pami.toFixed(2)}</span></div>
        ${empleado.porcentajeSindical > 0 ? `<div class="detalle-row"><span class="detalle-label">Sindicato (${empleado.porcentajeSindical}%):</span><span class="detalle-value">$${l.sindicato.toFixed(2)}</span></div>` : ""}
        ${empleado.seguroVida > 0 ? `<div class="detalle-row"><span class="detalle-label">Seguro de Vida:</span><span class="detalle-value">$${l.seguroVida.toFixed(2)}</span></div>` : ""}
        ${empleado.prestamo > 0 ? `<div class="detalle-row"><span class="detalle-label">Adelanto:</span><span class="detalle-value">$${l.prestamo.toFixed(2)}</span></div>` : ""}
        <div class="detalle-row detalle-total"><span class="detalle-label">Total Descuentos:</span><span class="detalle-value">$${l.totalDescuentos.toFixed(2)}</span></div>
      </div>
      <div class="detalle-section detalle-final">
        <div class="detalle-row detalle-net"><span class="detalle-label">Sueldo Neto:</span><span class="detalle-value">$${l.sueldoNeto.toFixed(2)}</span></div>
      </div>
    </div>
  `;

  document.getElementById("detalleLiquidacion").innerHTML = detalle;
  document.getElementById("modal").style.display = "flex";
}

function verRecibo(id) {
  let empleado = empleados.find((emp) => emp.id === id);
  if (!empleado) return;

  let l = calcularLiquidacion(empleado);

  let recibo = `
    <div class="recibo-container">
      <div class="recibo-header">
        <h3>${empleado.razonSocial || "EMPRESA"}</h3>
        <p>CUIT: ${empleado.cuitEmpleador || "-"} | ${empleado.direccionEmpleador || "-"}</p>
        <p>${empleado.actividad || ""}</p>
      </div>
      
      <div class="recibo-info-row">
        <span><strong>Período:</strong> ${empleado.periodo || "-"}</span>
        <span><strong>Fecha de Pago:</strong> ${empleado.fechaPago || "-"}</span>
        <span><strong>Lugar de Pago:</strong> ${empleado.lugarPago || "-"}</span>
      </div>
      
      <div class="recibo-info-row">
        <span><strong>Legajo:</strong> ${empleado.legajo || "-"}</span>
        <span><strong>Empleado:</strong> ${empleado.nombre}</span>
        <span><strong>CUIL:</strong> ${empleado.cuil || "-"}</span>
      </div>
      
      <div class="recibo-info-row">
        <span><strong>Ingreso:</strong> ${empleado.fechaIngreso || "-"}</span>
        <span><strong>Cargo:</strong> ${empleado.cargo}</span>
        <span><strong>Categoría:</strong> ${empleado.categoria || "-"}</span>
      </div>
      
      <table class="recibo-table">
        <thead>
          <tr><th>Descripción</th><th>Cód.</th><th>Unidades</th><th>Haberes</th><th>Retenciones</th></tr>
        </thead>
        <tbody>
          <tr><td>Horas Normales</td><td>3199</td><td>${empleado.horasNormales}</td><td>$${l.sueldoHorasNormales.toFixed(2)}</td><td>-</td></tr>
          ${empleado.horasAusentes > 0 ? `<tr><td>Horas Ausentes</td><td>349</td><td>${empleado.horasAusentes}</td><td>-</td><td>$${l.descuentoHorasAusentes.toFixed(2)}</td></tr>` : ""}
          ${empleado.horasFeriado > 0 ? `<tr><td>Hs. Feriado</td><td>399</td><td>${empleado.horasFeriado}</td><td>$${l.sueldoHorasFeriado.toFixed(2)}</td><td>-</td></tr>` : ""}
          <tr><td>Antigüedad</td><td>-</td><td>${empleado.antiguedad}%</td><td>$${l.antiguedadMonto.toFixed(2)}</td><td>-</td></tr>
          <tr><td>Presentismo</td><td>-</td><td>${empleado.presentismo}%</td><td>$${l.presentismoMonto.toFixed(2)}</td><td>-</td></tr>
          ${empleado.riesgoElectrico > 0 ? `<tr><td>Concepto de aumentos</td><td>-</td><td>-</td><td>$${l.riesgoElectrico.toFixed(2)}</td><td>-</td></tr>` : ""}
          ${empleado.sumaExtraordinaria > 0 ? `<tr><td>Suma Extraord. No Remun.</td><td>4098</td><td>-</td><td>$${l.sumaExtraordinaria.toFixed(2)}</td><td>-</td></tr>` : ""}
          ${empleado.adicionalConvencional > 0 ? `<tr><td>Adic. Convencional</td><td>4199</td><td>-</td><td>$${l.adicionalConvencional.toFixed(2)}</td><td>-</td></tr>` : ""}
          <tr><td>Jubilación</td><td>2002</td><td>11%</td><td>-</td><td>$${l.jubilacion.toFixed(2)}</td></tr>
          <tr><td>Ley 19.032</td><td>2012</td><td>3%</td><td>-</td><td>$${l.pami.toFixed(2)}</td></tr>
          <tr><td>Obra Social</td><td>2015</td><td>3%</td><td>-</td><td>$${l.obraSocial.toFixed(2)}</td></tr>
          ${empleado.porcentajeSindical > 0 ? `<tr><td>Sindicato</td><td>2165</td><td>${empleado.porcentajeSindical}%</td><td>-</td><td>$${l.sindicato.toFixed(2)}</td></tr>` : ""}
          ${empleado.seguroVida > 0 ? `<tr><td>Seguro de Vida</td><td>2166</td><td>-</td><td>-</td><td>$${l.seguroVida.toFixed(2)}</td></tr>` : ""}
          ${empleado.prestamo > 0 ? `<tr><td>Adelanto</td><td>5001</td><td>-</td><td>-</td><td>$${l.prestamo.toFixed(2)}</td></tr>` : ""}
        </tbody>
        <tfoot>
          <tr><td colspan="3"><strong>Totales:</strong></td><td><strong>$${l.sueldoBrutoTotal.toFixed(2)}</strong></td><td><strong>$${l.totalDescuentos.toFixed(2)}</strong></td></tr>
        </tfoot>
      </table>
      
      <div class="recibo-totales">
        <p><strong>Total Neto: $${l.sueldoNeto.toFixed(2)}</strong></p>
        <p>Son: ${numeroALetras(l.sueldoNeto)}</p>
      </div>
      
      <div class="recibo-footer">
        <p>Depositados en: ${empleado.bancoDeposito || "-"} | ${empleado.formaPago || "-"}</p>
        <p>Incluido aumento de futuros convenios, leyes y/o resoluciones.</p>
      </div>
    </div>
  `;

  document.getElementById("vistaPreviaRecibo").innerHTML = recibo;
  cambiarTab("recibo");
}

function numeroALetras(numero) {
  let entero = Math.floor(numero);
  let decimal = Math.round((numero - entero) * 100);
  return `${entero.toLocaleString("es-AR")} con ${decimal.toString().padStart(2, "0")}/100`;
}

// ==================== FUNCIÓN DE IMPRESIÓN MEJORADA ====================

function imprimirDetalle() {
  const empleadoActual = empleados.find(
    (emp) => emp.id === ultimoIdSeleccionado,
  );
  if (!empleadoActual) {
    alert("Seleccione un empleado primero (haga clic en Detalle)");
    return;
  }

  const l = calcularLiquidacion(empleadoActual);
  const formatPeso = (n) => `$${n.toFixed(2)}`;
  const formatFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleDateString("es-AR") : "-";

  const ventana = window.open("", "_blank");
  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Recibo de Sueldo - ${empleadoActual.nombre}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Courier New', 'Inter', monospace;
          background: white;
          padding: 20px;
          display: flex;
          justify-content: center;
          min-height: 100vh;
        }
        .recibo {
          max-width: 800px;
          width: 100%;
          background: white;
          border: 1px solid #000;
          padding: 20px;
        }
        .recibo-header {
          text-align: center;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #000;
        }
        .recibo-header .empresa { font-size: 14px; font-weight: bold; }
        .recibo-header .cuit, .recibo-header .direccion { font-size: 10px; }
        .periodo-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 15px;
          padding: 8px 0;
          border-bottom: 1px dashed #999;
          font-size: 11px;
        }
        .datos-empleado {
          margin-bottom: 15px;
          padding: 10px;
          background: #f9f9f9;
          border: 1px solid #ccc;
          font-size: 11px;
        }
        .datos-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }
        .datos-item {
          display: flex;
          justify-content: space-between;
        }
        .datos-label { font-weight: bold; }
        .tabla-liquidacion {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 15px;
          font-size: 10px;
        }
        .tabla-liquidacion th {
          border: 1px solid #000;
          padding: 8px;
          background: #e0e0e0;
          text-align: center;
        }
        .tabla-liquidacion td {
          border: 1px solid #999;
          padding: 6px;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .remunerativo { background-color: #f0f7ff; }
        .no-remunerativo { background-color: #fff8f0; }
        .descuento { background-color: #fff0f0; }
        .totales {
          margin-top: 15px;
          padding: 10px;
          border-top: 2px solid #000;
          border-bottom: 2px solid #000;
          text-align: right;
        }
        .totales-netos {
          margin-top: 10px;
          padding: 10px;
          background: #f0f0f0;
          font-size: 14px;
          font-weight: bold;
          text-align: center;
        }
        .firma {
          margin-top: 30px;
          display: flex;
          justify-content: space-between;
        }
        .firma-linea {
          text-align: center;
          width: 200px;
        }
        .firma-linea hr { margin-bottom: 5px; }
        .no-print { text-align: center; margin-bottom: 15px; }
        .btn-cerrar {
          padding: 8px 16px;
          background: #1a1a1a;
          color: white;
          border: none;
          cursor: pointer;
          font-size: 12px;
          margin: 0 5px;
        }
        @media print {
          body { padding: 0; margin: 0; }
          .recibo { box-shadow: none; border: 1px solid #000; margin: 0; padding: 15px; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="recibo">
        <div class="no-print">
          <button class="btn-cerrar" onclick="window.print()">🖨️ Imprimir</button>
          <button class="btn-cerrar" onclick="window.close()">✖️ Cerrar</button>
        </div>
        
        <!-- Encabezado -->
        <div class="recibo-header">
          <div class="empresa">${empleadoActual.razonSocial || "EMPRESA"}</div>
          <div class="cuit">CUIT: ${empleadoActual.cuitEmpleador || "________________"}</div>
          <div class="direccion">${empleadoActual.direccionEmpleador || ""}</div>
          <div class="direccion">${empleadoActual.actividad || ""}</div>
        </div>
        
        <!-- Período -->
        <div class="periodo-row">
          <span><strong>Período:</strong> ${empleadoActual.periodo || "________"}</span>
          <span><strong>Fecha de Pago:</strong> ${empleadoActual.fechaPago || "________"}</span>
          <span><strong>Lugar de Pago:</strong> ${empleadoActual.lugarPago || "________"}</span>
        </div>
        
        <!-- Datos del Empleado -->
        <div class="datos-empleado">
          <div class="datos-grid">
            <div class="datos-item"><span class="datos-label">Legajo:</span><span>${empleadoActual.legajo || "-"}</span></div>
            <div class="datos-item"><span class="datos-label">CUIT/CUIL:</span><span>${empleadoActual.cuil || "-"}</span></div>
            <div class="datos-item"><span class="datos-label">Apellido y Nombre:</span><span>${empleadoActual.nombre}</span></div>
            <div class="datos-item"><span class="datos-label">Fecha de Ingreso:</span><span>${formatFecha(empleadoActual.fechaIngreso)}</span></div>
            <div class="datos-item"><span class="datos-label">Cargo/Jerarquía:</span><span>${empleadoActual.cargo}</span></div>
            <div class="datos-item"><span class="datos-label">Categoría:</span><span>${empleadoActual.categoria || "-"}</span></div>
            <div class="datos-item"><span class="datos-label">Convenio Colectivo:</span><span>${empleadoActual.cct || "-"}</span></div>
            <div class="datos-item"><span class="datos-label">Obra Social:</span><span>${empleadoActual.obraSocialNombre || "-"}</span></div>
          </div>
        </div>
        
        <!-- Tabla -->
        <table class="tabla-liquidacion">
          <thead>
            <tr><th>CÓDIGO</th><th>DESCRIPCIÓN</th><th>UNIDADES</th><th>HABERES</th><th>RETENCIONES</th></tr>
          </thead>
          <tbody>
            <tr class="remunerativo"><td class="text-center">3199</td><td>Horas Normales</td><td class="text-center">${empleadoActual.horasNormales || 0} hs</td><td class="text-right">${formatPeso(l.sueldoHorasNormales || 0)}</td><td class="text-right">-</td></tr>
            ${(empleadoActual.horasAusentes || 0) > 0 ? `<tr class="descuento"><td class="text-center">349</td><td>Horas Ausentes</td><td class="text-center">${empleadoActual.horasAusentes} hs</td><td class="text-right">-</td><td class="text-right">${formatPeso(l.descuentoHorasAusentes || 0)}</td></tr>` : ""}
            ${(empleadoActual.horasFeriado || 0) > 0 ? `<tr class="remunerativo"><td class="text-center">399</td><td>Hs. Feriado</td><td class="text-center">${empleadoActual.horasFeriado} hs</td><td class="text-right">${formatPeso(l.sueldoHorasFeriado || 0)}</td><td class="text-right">-</td></tr>` : ""}
            ${(empleadoActual.antiguedad || 0) > 0 ? `<tr class="remunerativo"><td class="text-center">-</td><td>Antigüedad (${empleadoActual.antiguedad}%)</td><td class="text-center">${empleadoActual.antiguedad} años</td><td class="text-right">${formatPeso(l.antiguedadMonto || 0)}</td><td class="text-right">-</td></tr>` : ""}
            ${(l.presentismoMonto || 0) > 0 ? `<tr class="remunerativo"><td class="text-center">-</td><td>Presentismo (${empleadoActual.presentismo}%)</td><td class="text-center">-</td><td class="text-right">${formatPeso(l.presentismoMonto)}</td><td class="text-right">-</td></tr>` : ""}
            ${(empleadoActual.riesgoElectrico || 0) > 0 ? `<tr class="remunerativo"><td class="text-center">-</td><td>Concepto de aumentos</td><td class="text-center">-</td><td class="text-right">${formatPeso(empleadoActual.riesgoElectrico)}</td><td class="text-right">-</td></tr>` : ""}
            ${(empleadoActual.sumaExtraordinaria || 0) > 0 ? `<tr class="no-remunerativo"><td class="text-center">4098</td><td>Suma Extraord. No Remun.</td><td class="text-center">-</td><td class="text-right">${formatPeso(empleadoActual.sumaExtraordinaria)}</td><td class="text-right">-</td></tr>` : ""}
            ${(empleadoActual.adicionalConvencional || 0) > 0 ? `<tr class="no-remunerativo"><td class="text-center">4199</td><td>Adic. Convencional</td><td class="text-center">-</td><td class="text-right">${formatPeso(empleadoActual.adicionalConvencional)}</td><td class="text-right">-</td></tr>` : ""}
            <tr class="descuento"><td class="text-center">2002</td><td>Jubilación (11%)</td><td class="text-center">-</td><td class="text-right">-</td><td class="text-right">${formatPeso(l.jubilacion)}</td></tr>
            <tr class="descuento"><td class="text-center">2012</td><td>Ley 19.032 (PAMI)</td><td class="text-center">-</td><td class="text-right">-</td><td class="text-right">${formatPeso(l.pami)}</td></tr>
            <tr class="descuento"><td class="text-center">2015</td><td>Obra Social (3%)</td><td class="text-center">-</td><td class="text-right">-</td><td class="text-right">${formatPeso(l.obraSocial)}</td></tr>
            ${(empleadoActual.porcentajeSindical || 0) > 0 ? `<tr class="descuento"><td class="text-center">2165</td><td>Cuota Sindical (${empleadoActual.porcentajeSindical}%)</td><td class="text-center">-</td><td class="text-right">-</td><td class="text-right">${formatPeso(l.sindicato)}</td></tr>` : ""}
            ${(empleadoActual.seguroVida || 0) > 0 ? `<tr class="descuento"><td class="text-center">2166</td><td>Seguro de Vida</td><td class="text-center">-</td><td class="text-right">-</td><td class="text-right">${formatPeso(empleadoActual.seguroVida)}</td></tr>` : ""}
            ${(empleadoActual.prestamo || 0) > 0 ? `<tr class="descuento"><td class="text-center">5001</td><td>Adelanto / Préstamo</td><td class="text-center">-</td><td class="text-right">-</td><td class="text-right">${formatPeso(empleadoActual.prestamo)}</td></tr>` : ""}
          </tbody>
        </table>
        
        <!-- Totales -->
        <div class="totales">
          <div><strong>Totales:</strong> Haberes: ${formatPeso(l.sueldoBrutoTotal)} | Retenciones: ${formatPeso(l.totalDescuentos)}</div>
        </div>
        
        <div class="totales-netos">
          <strong>Total Neto: ${formatPeso(l.sueldoNeto)}</strong><br>
          <small>Son: ${numeroALetras(l.sueldoNeto)}</small>
        </div>
        
        <div class="firma">
          <div class="firma-linea"><hr><p>Firma del Empleado</p></div>
          <div class="firma-linea"><hr><p>Aclaración</p></div>
          <div class="firma-linea"><hr><p>Sello de la Empresa</p></div>
        </div>
      </div>
    </body>
    </html>
  `);
  ventana.document.close();
}

// ==================== FUNCIONES COMUNES ====================

function actualizarTabla() {
  let tbody = document.getElementById("listaEmpleados");
  if (empleados.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" style="text-align: center; padding: 40px; color: #999;">No hay empleados registrados</td></tr>';
    return;
  }

  let html = "";
  empleados.forEach((emp) => {
    let liquidacion = calcularLiquidacion(emp);
    html += `
      <tr>
        <td>${emp.legajo || "-"}</td>
        <td>${emp.nombre}</td>
        <td>${emp.cargo}</td>
        <td><strong>$${liquidacion.sueldoNeto.toFixed(2)}</strong></td>
        <td class="actions">
          <button onclick="verDetalle(${emp.id})">Detalle</button>
          <button onclick="verRecibo(${emp.id})">Recibo</button>
          <button onclick="eliminarEmpleado(${emp.id})">Eliminar</button>
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
}

function eliminarEmpleado(id) {
  if (confirm("Eliminar este empleado?")) {
    empleados = empleados.filter((emp) => emp.id !== id);
    actualizarTabla();
    actualizarResumen();
    guardarEmpleados();
    actualizarContador();
  }
}

function actualizarResumen() {
  let totalBruto = 0,
    totalNeto = 0,
    totalDescuentos = 0;
  empleados.forEach((emp) => {
    let l = calcularLiquidacion(emp);
    totalBruto += l.sueldoBrutoRemunerativo;
    totalNeto += l.sueldoNeto;
    totalDescuentos += l.totalDescuentos;
  });
  document.getElementById("totalEmpleados").innerText = empleados.length;
  document.getElementById("totalBruto").innerText = `$${totalBruto.toFixed(2)}`;
  document.getElementById("totalNeto").innerText = `$${totalNeto.toFixed(2)}`;
  document.getElementById("totalDescuentos").innerText =
    `$${totalDescuentos.toFixed(2)}`;
}

function actualizarContador() {
  let contador = document.getElementById("empleadosCount");
  if (contador) contador.innerText = `${empleados.length} empleados`;
}

function limpiarFormulario() {
  const campos = [
    "legajo",
    "nombre",
    "cuil",
    "fechaIngreso",
    "cargo",
    "tarea",
    "sindicato",
    "obraSocialNombre",
    "cct",
    "categoria",
    "contratacion",
    "valorHora",
    "horasNormales",
    "horasAusentes",
    "horasFeriado",
    "antiguedad",
    "horasExtra50",
    "horasExtra100",
    "comisiones",
    "riesgoElectrico",
    "presentismo",
    "sumaExtraordinaria",
    "adicionalConvencional",
    "asignacionFamiliar",
    "ayudaEscolar",
    "viaticos",
    "diasNoTrabajados",
    "diasEnfermedad",
    "porcentajeSindical",
    "seguroVida",
    "cuotaSolidaria",
    "prestamo",
    "embargo",
    "bancoDeposito",
    "lugarPago",
    "periodo",
    "fechaPago",
  ];
  campos.forEach((id) => {
    let el = document.getElementById(id);
    if (el) el.value = el.type === "number" ? "0" : "";
  });
  document.getElementById("presentismo").value = "10";
  document.getElementById("porcentajeSindical").value = "0";
  document.getElementById("valorHora").value = "4773";
}

function guardarEmpleados() {
  localStorage.setItem("empleados", JSON.stringify(empleados));
}

function cargarEmpleados() {
  let guardados = localStorage.getItem("empleados");
  if (guardados) {
    empleados = JSON.parse(guardados);
    actualizarTabla();
    actualizarResumen();
    actualizarContador();
  }
}

function cambiarTab(tab) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((content) => content.classList.remove("active"));

  if (tab === "mensual") {
    document.querySelectorAll(".tab-btn")[0].classList.add("active");
    document.getElementById("tabMensual").classList.add("active");
    document.getElementById("tablaEmpleadosContainer").style.display = "block";
  } else if (tab === "despido") {
    document.querySelectorAll(".tab-btn")[1].classList.add("active");
    document.getElementById("tabDespido").classList.add("active");
    document.getElementById("tablaEmpleadosContainer").style.display = "block";
  } else if (tab === "recibo") {
    document.querySelectorAll(".tab-btn")[2].classList.add("active");
    document.getElementById("tabRecibo").classList.add("active");
    document.getElementById("tablaEmpleadosContainer").style.display = "block";
  }
}

function calcularDespido() {
  let nombre = document.getElementById("despidoNombre").value.trim();
  let cargo = document.getElementById("despidoCargo").value.trim();
  let sueldo = parseFloat(document.getElementById("despidoSueldo").value);
  let antiguedad = parseFloat(
    document.getElementById("despidoAntiguedad").value,
  );
  let mejorSueldo =
    parseFloat(document.getElementById("despidoMejorSueldo").value) || sueldo;
  let vacacionesPendientes =
    parseInt(document.getElementById("despidoVacaciones").value) || 0;
  let diasTrabajados =
    parseInt(document.getElementById("despidoDiasTrabajados").value) || 0;
  let sinPreaviso = document.getElementById("despidoSinPreaviso").checked;
  let faltaPago = document.getElementById("despidoFaltaPago").checked;

  if (!nombre || !cargo || sueldo <= 0 || antiguedad <= 0) {
    alert("Complete todos los campos obligatorios");
    return;
  }

  let valorDiario = sueldo / 30;
  let resultados = [];
  let total = 0;

  let indemnizacionAntiguedad = sueldo * antiguedad;
  resultados.push({
    concepto: "Indemnización por antigüedad",
    monto: indemnizacionAntiguedad,
  });
  total += indemnizacionAntiguedad;

  let preaviso = 0;
  if (sinPreaviso) {
    preaviso = antiguedad < 5 ? sueldo : sueldo * 2;
    resultados.push({ concepto: "Preaviso omitido", monto: preaviso });
    total += preaviso;
  }

  let integracionMes = valorDiario * (30 - diasTrabajados);
  if (integracionMes > 0) {
    resultados.push({
      concepto: "Integración del mes de despido",
      monto: integracionMes,
    });
    total += integracionMes;
  }

  let sacProporcional =
    ((mejorSueldo * 0.5) / 6) *
    Math.min(6, Math.floor(antiguedad * 12) % 12 || 6);
  if (sacProporcional > 0) {
    resultados.push({ concepto: "SAC proporcional", monto: sacProporcional });
    total += sacProporcional;
  }

  let vacacionesNoGozadas = vacacionesPendientes * valorDiario;
  if (vacacionesNoGozadas > 0) {
    resultados.push({
      concepto: "Vacaciones no gozadas",
      monto: vacacionesNoGozadas,
    });
    total += vacacionesNoGozadas;
  }

  let multaArt2 = 0;
  if (faltaPago) {
    multaArt2 = indemnizacionAntiguedad * 0.5;
    resultados.push({
      concepto: "Multa Art. 2 Ley 25.323 (50%)",
      monto: multaArt2,
    });
    total += multaArt2;
  }

  let html = `
    <div class="detalle-content">
      <div class="detalle-section">
        <div class="detalle-row"><span class="detalle-label">Empleado:</span><span class="detalle-value">${nombre}</span></div>
        <div class="detalle-row"><span class="detalle-label">Cargo:</span><span class="detalle-value">${cargo}</span></div>
        <div class="detalle-row"><span class="detalle-label">Antigüedad:</span><span class="detalle-value">${antiguedad} años</span></div>
      </div>
      <div class="detalle-section">
        <div class="detalle-title">Conceptos indemnizatorios</div>
        ${resultados.map((r) => `<div class="detalle-row"><span class="detalle-label">${r.concepto}:</span><span class="detalle-value">$${r.monto.toFixed(2)}</span></div>`).join("")}
        <div class="detalle-row detalle-total"><span class="detalle-label">Total Liquidación Final:</span><span class="detalle-value">$${total.toFixed(2)}</span></div>
      </div>
    </div>
  `;

  document.getElementById("despidoDetalle").innerHTML = html;
  document.getElementById("resultadoDespido").style.display = "block";
}

function limpiarDespido() {
  const campos = [
    "despidoNombre",
    "despidoCargo",
    "despidoSueldo",
    "despidoAntiguedad",
    "despidoMejorSueldo",
    "despidoVacaciones",
    "despidoDiasTrabajados",
    "despidoFecha",
  ];
  campos.forEach((id) => {
    let el = document.getElementById(id);
    if (el) el.value = "";
  });
  document.getElementById("despidoSinPreaviso").checked = false;
  document.getElementById("despidoFaltaPago").checked = false;
  document.getElementById("resultadoDespido").style.display = "none";
}

function cerrarModal() {
  document.getElementById("modal").style.display = "none";
}

window.onclick = function (event) {
  if (event.target === document.getElementById("modal")) cerrarModal();
};

document.addEventListener("DOMContentLoaded", function () {
  cargarEmpleados();
  actualizarContador();
});
