// ==================== MANEJO DEL DOM ====================

const DOM = (function () {
  let currentReciboId = null;

  function renderizarTabla(empleados) {
    const tbody = document.getElementById("listaEmpleados");
    if (!tbody) return;

    if (!empleados.length) {
      tbody.innerHTML =
        '<tr><td colspan="6">No hay empleados registrados</td></tr>';
      document.getElementById("empleadosCount").innerText = "0 empleados";
      return;
    }

    let html = "";
    empleados.forEach((emp) => {
      const calc = calcularLiquidacionCompleta(emp);
      if (!calc) return;
      const regimen = emp.aplicaRifl ? "🔵 RIFL" : "⚪ General";
      html += `
        <tr>
          <td>${sanitizeHTML(emp.legajo || "-")}</td>
          <td>${sanitizeHTML(emp.nombre)}</td>
          <td>${sanitizeHTML(emp.cargo)}</td>
          <td>${regimen}</td>
          <td><strong>${formatearPeso(calc.sueldoNeto)}</strong></td>
          <td class="actions">
            <button data-verdetalle="${emp.id}">Detalle</button>
            <button data-verrecibo="${emp.id}">Recibo</button>
            <button data-verrecibofull="${emp.id}" style="background: #1a4a5f; color: white; border-radius: 4px; padding: 4px 8px;">📄 Recibo Full</button>
            <button data-eliminar="${emp.id}">Eliminar</button>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
    document.getElementById("empleadosCount").innerText =
      `${empleados.length} empleados`;
  }

  function renderizarResumen(empleados) {
    let totalBruto = 0,
      totalNeto = 0,
      totalDesc = 0,
      totalCosto = 0,
      totalAhorro = 0;
    empleados.forEach((emp) => {
      const c = calcularLiquidacionCompleta(emp);
      if (c) {
        totalBruto += c.remunerativo;
        totalNeto += c.sueldoNeto;
        totalDesc += c.descuentos;
        totalCosto += c.costoEmpresarioTotal;
        totalAhorro += c.ahorroMensual;
      }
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

  function mostrarDetalle(id) {
    const empleados = Store.getEmpleados();
    const emp = empleados.find((e) => e.id === id);
    if (!emp) return;

    const c = calcularLiquidacionCompleta(emp);
    if (!c) return;

    const detalle = `
      <div class="detalle-content">
        <div class="detalle-section">
          <div class="detalle-row"><span class="detalle-label">Empleado:</span><span class="detalle-value">${sanitizeHTML(emp.nombre)}</span></div>
          <div class="detalle-row"><span class="detalle-label">Régimen:</span><span class="detalle-value">${emp.aplicaRifl ? "RIFL" : "General"}</span></div>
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
          <div class="detalle-row"><span class="detalle-label">Ley 19.032 (3%):</span><span class="detalle-value">${formatearPeso(c.aporteLey19032)}</span></div>
          ${c.sindicato > 0 ? `<div class="detalle-row"><span class="detalle-label">Sindicato:</span><span class="detalle-value">${formatearPeso(c.sindicato)}</span></div>` : ""}
          ${c.prestamo > 0 ? `<div class="detalle-row"><span class="detalle-label">Préstamo:</span><span class="detalle-value">${formatearPeso(c.prestamo)}</span></div>` : ""}
          <div class="detalle-row detalle-total"><span class="detalle-label">Total Descuentos:</span><span class="detalle-value">${formatearPeso(c.descuentos)}</span></div>
        </div>
        <div class="detalle-section">
          <div class="detalle-title">Costo Empresario</div>
          <div class="detalle-row"><span class="detalle-label">Costo Total Empresa:</span><span class="detalle-value">${formatearPeso(c.costoEmpresarioTotal)}</span></div>
          ${c.ahorroMensual > 0 ? `<div class="detalle-row"><span class="detalle-label">💰 Ahorro RIFL:</span><span class="detalle-value">${formatearPeso(c.ahorroMensual)}</span></div>` : ""}
        </div>
        <div class="detalle-section detalle-final">
          <div class="detalle-row detalle-net"><span class="detalle-label">Sueldo Neto:</span><span class="detalle-value">${formatearPeso(c.sueldoNeto)}</span></div>
        </div>
      </div>
    `;

    document.getElementById("detalleLiquidacion").innerHTML = detalle;
    document.getElementById("modal").style.display = "flex";
  }

  function mostrarRecibo(id) {
    const empleados = Store.getEmpleados();
    const emp = empleados.find((e) => e.id === id);
    if (!emp) return;
    currentReciboId = id;

    const c = calcularLiquidacionCompleta(emp);
    if (!c) return;

    const recibo = `
      <div class="recibo-header">
        <h3>${sanitizeHTML(emp.razonSocial || "EMPRESA")}</h3>
        <p>CUIT: ${sanitizeHTML(emp.cuitEmpleador || "-")}</p>
      </div>
      <div class="recibo-info-row">
        <span><strong>Empleado:</strong> ${sanitizeHTML(emp.nombre)}</span>
        <span><strong>Cargo:</strong> ${sanitizeHTML(emp.cargo)}</span>
      </div>
      <table class="recibo-table">
        <thead><tr><th>Concepto</th><th>Haberes</th><th>Descuentos</th></tr></thead>
        <tbody>
          <tr><td>Sueldo Horas</td><td>${formatearPeso(c.sueldoHoras)}</td><td>-</td></tr>
          <tr><td>Jubilación (11%)</td><td>-</td><td>${formatearPeso(c.jubilacion)}</td></tr>
          <tr><td>Obra Social (3%)</td><td>-</td><td>${formatearPeso(c.obraSocial)}</td></tr>
          <tr><td>Ley 19.032 (3%)</td><td>-</td><td>${formatearPeso(c.aporteLey19032)}</td></tr>
        </tbody>
        <tfoot>
          <tr><td><strong>Totales</strong></td><td><strong>${formatearPeso(c.remunerativo + c.noRem)}</strong></td><td><strong>${formatearPeso(c.descuentos)}</strong></td></tr>
        </tfoot>
      </table>
      <div class="costo-empresario"><strong>Costo Empresario: ${formatearPeso(c.costoEmpresarioTotal)}</strong></div>
      <div class="recibo-totales"><strong>Neto a Pagar: ${formatearPeso(c.sueldoNeto)}</strong></div>
    `;

    document.getElementById("vistaPreviaRecibo").innerHTML = recibo;
  }

  // ==================== NUEVA FUNCIÓN: RECIBO COMPLETO ====================
  function mostrarReciboFull(id) {
    const empleados = Store.getEmpleados();
    const emp = empleados.find((e) => e.id === id);
    if (!emp) return;

    const c = calcularLiquidacionCompleta(emp);
    if (!c) return;

    // Obtener valores usando las funciones existentes
    const valorHora = validarNumero(emp.valorHora, 4773, 1);
    const horasNormales = validarHoras(emp.horasNormales);
    const horasAusentes = validarHoras(emp.horasAusentes);
    const horasFeriado = validarHoras(emp.horasFeriado);
    const horasExtra50 = validarNumero(emp.horasExtra50);
    const horasExtra100 = validarNumero(emp.horasExtra100);
    const riesgoElectrico = validarNumero(emp.riesgoElectrico);
    const comisiones = validarNumero(emp.comisiones);
    const sumaExtraordinaria = validarNumero(emp.sumaExtraordinaria);
    const adicionalConvencional = validarNumero(emp.adicionalConvencional);
    const seguroVida = validarNumero(emp.seguroVida);
    const prestamo = validarNumero(emp.prestamo);
    const embargoPorcentaje = validarPorcentaje(emp.embargo, 20);

    // Cálculos crudos
    const sueldoHorasCrudo = horasNormales * valorHora;
    const descuentoHorasAusentesCrudo = horasAusentes * valorHora;
    const sueldoFeriadoCrudo = horasFeriado * valorHora;
    const sueldoExtra50Crudo = horasExtra50 * valorHora * 1.5;
    const sueldoExtra100Crudo = horasExtra100 * valorHora * 2;

    // Antigüedad
    const antiguedadMonto = sueldoHorasCrudo * ((emp.antiguedad || 0) * 0.01);

    // Presentismo
    let presentismoCrudo = 0;
    if (horasAusentes === 0 && (emp.diasNoTrabajados || 0) === 0) {
      presentismoCrudo =
        ((emp.presentismo || 10) / 100) * (sueldoHorasCrudo + antiguedadMonto);
    }

    // Totales
    const totalHaberesCrudo =
      sueldoHorasCrudo +
      sueldoFeriadoCrudo +
      sueldoExtra50Crudo +
      sueldoExtra100Crudo +
      antiguedadMonto +
      presentismoCrudo +
      riesgoElectrico +
      comisiones +
      sumaExtraordinaria +
      adicionalConvencional;

    const totalDescuentosCrudo =
      descuentoHorasAusentesCrudo +
      c.jubilacion +
      c.obraSocial +
      c.aporteLey19032 +
      c.sindicato +
      seguroVida +
      prestamo +
      c.embargo;

    const reciboHTML = `
      <div class="recibo-container" style="font-family: monospace; font-size: 12px;">
        <!-- ENCABEZADO -->
        <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px;">
          <h3 style="margin: 0;">${sanitizeHTML(emp.razonSocial || "EMPRESA")}</h3>
          <p style="margin: 5px 0;">CUIT: ${sanitizeHTML(emp.cuitEmpleador || "-")}</p>
          <p>${sanitizeHTML(emp.direccionEmpleador || "-")} | ${sanitizeHTML(emp.actividad || "-")}</p>
        </div>

        <!-- PERÍODO -->
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 11px;">
          <span><strong>Período:</strong> ${emp.periodo || "-"}</span>
          <span><strong>Fecha Pago:</strong> ${formatearFechaSegura(emp.fechaPago)}</span>
          <span><strong>Lugar:</strong> ${sanitizeHTML(emp.lugarPago || "-")}</span>
        </div>

        <!-- DATOS EMPLEADO -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 15px; padding: 8px; background: #f5f5f5; font-size: 11px;">
          <span><strong>Legajo:</strong> ${sanitizeHTML(emp.legajo || "-")}</span>
          <span><strong>Empleado:</strong> ${sanitizeHTML(emp.nombre)}</span>
          <span><strong>CUIL:</strong> ${sanitizeHTML(emp.cuil || "-")}</span>
          <span><strong>Ingreso:</strong> ${formatearFechaSegura(emp.fechaIngreso)}</span>
          <span><strong>Cargo:</strong> ${sanitizeHTML(emp.cargo)}</span>
          <span><strong>Antigüedad:</strong> ${emp.antiguedad || 0} año(s)</span>
          <span><strong>Sindicato:</strong> ${sanitizeHTML(emp.sindicato || "-")}</span>
          <span><strong>Régimen:</strong> ${emp.aplicaRifl ? "RIFL" : "General"}</span>
          <span><strong>Obra Social:</strong> ${sanitizeHTML(emp.obraSocialNombre || emp.sindicato || "-")}</span>
        </div>

        <!-- TABLA COMPLETA -->
        <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
          <thead>
            <tr style="background: #e0e0e0;">
              <th style="border: 1px solid #999; padding: 6px; text-align: left;">Concepto</th>
              <th style="border: 1px solid #999; padding: 6px; text-align: right;">Haberes</th>
              <th style="border: 1px solid #999; padding: 6px; text-align: right;">Descuentos</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #ccc;padding:4px;"><strong>Horas Normales</strong><br><small>${horasNormales} hs × $${valorHora.toFixed(2)}</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(sueldoHorasCrudo)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>
            
            ${
              horasAusentes > 0
                ? `<tr style="color:#c62828;"><td style="border:1px solid #ccc;padding:4px;"><strong>Horas Ausentes</strong><br><small>${horasAusentes} hs × $${valorHora.toFixed(2)}</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(descuentoHorasAusentesCrudo)}</td></tr>`
                : ""
            }
            
            ${
              horasFeriado > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Horas Feriado</strong><br><small>${horasFeriado} hs × $${valorHora.toFixed(2)} (valor simple)</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(sueldoFeriadoCrudo)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>
            <tr style="background:#fff8e1;"><td colspan="3" style="border:1px solid #ccc;padding:4px;font-size:10px;color:#856404;">※ Ley 20.744: Horas feriado pagan doble (valor legal: ${formatearPeso(c.sueldoFeriado)})</td></tr>`
                : ""
            }
            
            ${
              horasExtra50 > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Horas Extras 50%</strong><br><small>${horasExtra50} hs × $${valorHora.toFixed(2)} × 1.5</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(sueldoExtra50Crudo)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              horasExtra100 > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Horas Extras 100%</strong><br><small>${horasExtra100} hs × $${valorHora.toFixed(2)} × 2</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(sueldoExtra100Crudo)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              (emp.antiguedad || 0) > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Antigüedad</strong><br><small>${emp.antiguedad} año(s) × 1%</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(antiguedadMonto)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              presentismoCrudo > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Presentismo</strong><br><small>${emp.presentismo || 10}% sobre básico + antigüedad</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(presentismoCrudo)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              riesgoElectrico > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Concepto de Aumentos</strong></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(riesgoElectrico)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              comisiones > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Comisiones</strong></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(comisiones)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              sumaExtraordinaria > 0
                ? `<tr style="background:#e8f0fe;"><td style="border:1px solid #ccc;padding:4px;"><strong>Suma Extraord. No Remun.</strong><br><small>Cód. 4098</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(sumaExtraordinaria)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            ${
              adicionalConvencional > 0
                ? `<tr style="background:#e8f0fe;"><td style="border:1px solid #ccc;padding:4px;"><strong>Adicional Convencional</strong><br><small>Cód. 4199</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(adicionalConvencional)}</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td></tr>`
                : ""
            }
            
            <!-- DESCUENTOS LEGALES -->
            <tr><td style="border:1px solid #ccc;padding:4px;"><strong>Jubilación (SIPA)</strong><br><small>11% sobre remunerativo</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(c.jubilacion)}</td></tr>
            
            <tr><td style="border:1px solid #ccc;padding:4px;"><strong>Obra Social</strong><br><small>3% sobre remunerativo</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(c.obraSocial)}</td></tr>
            
            <tr><td style="border:1px solid #ccc;padding:4px;"><strong>Ley 19.032</strong><br><small>3% (aporte adicional)</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(c.aporteLey19032)}</td></tr>
            
            ${
              (emp.porcentajeSindical || 0) > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Cuota Sindical</strong><br><small>${emp.porcentajeSindical}%</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(c.sindicato)}</td></tr>`
                : ""
            }
            
            ${
              seguroVida > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Seguro de Vida</strong></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(seguroVida)}</td></tr>`
                : ""
            }
            
            ${
              prestamo > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Préstamo</strong></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(prestamo)}</td></tr>`
                : ""
            }
            
            ${
              embargoPorcentaje > 0
                ? `<tr><td style="border:1px solid #ccc;padding:4px;"><strong>Embargo</strong><br><small>${embargoPorcentaje}%</small></td>
            <td style="border:1px solid #ccc;padding:4px;text-align:right;">-</td><td style="border:1px solid #ccc;padding:4px;text-align:right;">${formatearPeso(c.embargo)}</td></tr>`
                : ""
            }
            
            <tr style="background: #e0e0e0; font-weight: bold;">
              <td style="border: 1px solid #999; padding: 6px;"><strong>TOTALES</strong></td>
              <td style="border: 1px solid #999; padding: 6px; text-align: right;"><strong>${formatearPeso(totalHaberesCrudo)}</strong></td>
              <td style="border: 1px solid #999; padding: 6px; text-align: right;"><strong>${formatearPeso(totalDescuentosCrudo)}</strong></td>
            </tr>
          </tbody>
        </table>

        <!-- BASE DE CÁLCULO -->
        <div style="display: flex; justify-content: space-between; margin-top: 12px; padding-top: 8px; border-top: 1px dashed #ccc; font-size: 10px;">
          <span><strong>Base de cálculo aportes (Remunerativo):</strong> ${formatearPeso(c.remunerativo)}</span>
          <span><strong>Total No Remunerativo:</strong> ${formatearPeso(c.noRem)}</span>
        </div>

        <!-- COSTO EMPRESARIO -->
        <div style="background: #fff8e1; padding: 10px; margin: 12px 0; border-radius: 6px; font-size: 11px;">
          <strong>💼 Costo Empresario Total: ${formatearPeso(c.costoEmpresarioTotal)}</strong>
          ${c.ahorroMensual > 0 ? `<br><span style="color: #2e7d32;">💰 Ahorro por RIFL: ${formatearPeso(c.ahorroMensual)}</span>` : ""}
          <br><small>Incluye: Sueldo Bruto + Aportes Patronales (${emp.aplicaRifl ? "15% + FAL" : "27.5%"})</small>
        </div>

        <!-- NETO A PAGAR -->
        <div style="text-align: center; margin-top: 12px; padding: 12px; background: #1a1a1a; color: white; border-radius: 6px;">
          <strong style="font-size: 14px;">NETO A PAGAR: ${formatearPeso(c.sueldoNeto)}</strong>
          <br><small>Son: ${numeroALetras(c.sueldoNeto)}</small>
        </div>

        <!-- PIE -->
        <div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 9px; color: #666; text-align: center;">
          <p>Depositado en: ${sanitizeHTML(emp.bancoDeposito || "-")} | ${emp.formaPago || "-"}</p>
          <p>Recibo no válido como comprobante fiscal. Documento de ayuda estimativa.</p>
        </div>
      </div>
    `;

    document.getElementById("vistaPreviaRecibo").innerHTML = reciboHTML;
  }

  function imprimirRecibo() {
    const contenido = document.getElementById("vistaPreviaRecibo").innerHTML;
    const ventana = window.open("", "_blank");
    ventana.document.write(`
      <!DOCTYPE html><html><head><title>Recibo</title>
      <style>body{font-family:monospace;padding:20px}</style>
      </head><body>${contenido}</body></html>
    `);
    ventana.document.close();
    ventana.print();
  }

  function obtenerDatosFormulario() {
    return {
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
      valorHora: validarNumero(
        document.getElementById("valorHora").value,
        4773,
        1,
      ),
      horasNormales: validarHoras(
        document.getElementById("horasNormales").value,
      ),
      horasAusentes: validarHoras(
        document.getElementById("horasAusentes").value,
      ),
      horasFeriado: validarHoras(document.getElementById("horasFeriado").value),
      antiguedad: validarEntero(
        document.getElementById("antiguedad").value,
        0,
        0,
        50,
      ),
      presentismo: validarPorcentaje(
        document.getElementById("presentismo").value,
        10,
      ),
      riesgoElectrico: validarNumero(
        document.getElementById("riesgoElectrico").value,
      ),
      sumaExtraordinaria: validarNumero(
        document.getElementById("sumaExtraordinaria").value,
      ),
      adicionalConvencional: validarNumero(
        document.getElementById("adicionalConvencional").value,
      ),
      porcentajeSindical: validarPorcentaje(
        document.getElementById("porcentajeSindical").value,
        5,
      ),
      seguroVida: validarNumero(document.getElementById("seguroVida").value),
      prestamo: validarNumero(document.getElementById("prestamo").value),
      embargo: validarPorcentaje(document.getElementById("embargo").value, 20),
      aplicaRifl: document.getElementById("aplicaRifl").checked,
      esPyme: document.getElementById("esPyme").checked,
      bancoDeposito: document.getElementById("bancoDeposito").value,
      lugarPago: document.getElementById("lugarPago").value,
      periodo: document.getElementById("periodo").value,
      fechaPago: document.getElementById("fechaPago").value,
      formaPago: document.getElementById("formaPago").value,
    };
  }

  function limpiarFormulario() {
    const campos = ["nombre", "cargo", "legajo", "cuil", "sindicato"];
    campos.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    document.getElementById("valorHora").value = "4773";
    document.getElementById("horasNormales").value = "0";
    document.getElementById("presentismo").value = "10";
    document.getElementById("aplicaRifl").checked = false;
    document.getElementById("esPyme").checked = false;
  }

  function cerrarModal() {
    document.getElementById("modal").style.display = "none";
  }

  function cambiarTab(tabId) {
    document
      .querySelectorAll(".tab-content")
      .forEach((c) => c.classList.remove("active"));
    document
      .getElementById(`tab${tabId.charAt(0).toUpperCase() + tabId.slice(1)}`)
      .classList.add("active");
    document
      .querySelectorAll(".tab-btn")
      .forEach((btn) => btn.classList.remove("active"));
    document
      .querySelector(`.tab-btn[data-tab="${tabId}"]`)
      .classList.add("active");
  }

  return {
    renderizarTabla,
    renderizarResumen,
    mostrarDetalle,
    mostrarRecibo,
    mostrarReciboFull, // ← NUEVA función exportada
    imprimirRecibo,
    obtenerDatosFormulario,
    limpiarFormulario,
    cerrarModal,
    cambiarTab,
  };
})();
