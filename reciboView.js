// ==================== RECIBO VIEW - FUNCIÓN APARTE ====================
// Este archivo NO modifica tu dom.js existente
// Solo agrega una función mejorada para mostrar TODOS los datos en el recibo

function mostrarReciboCompleto(id) {
  const empleados = Store.getEmpleados();
  const emp = empleados.find((e) => e.id === id);
  if (!emp) return;

  // Cálculo legal (correcto) - usa las funciones existentes
  const c = calcularLiquidacionCompleta(emp);
  if (!c) return;

  // Obtener valores crudos del empleado (sin filtros)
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
  const porcentajeSindical = validarPorcentaje(emp.porcentajeSindical, 5);
  const seguroVida = validarNumero(emp.seguroVida);
  const prestamo = validarNumero(emp.prestamo);
  const embargoPorcentaje = validarPorcentaje(emp.embargo, 20);

  // Cálculos crudos (solo para mostrar, sin correcciones legales)
  const sueldoHorasCrudo = horasNormales * valorHora;
  const descuentoHorasAusentesCrudo = horasAusentes * valorHora;
  const sueldoFeriadoCrudo = horasFeriado * valorHora;
  const sueldoExtra50Crudo = horasExtra50 * valorHora * 1.5;
  const sueldoExtra100Crudo = horasExtra100 * valorHora * 2;

  // Calcular presentismo crudo
  let presentismoCrudo = 0;
  if (horasAusentes === 0 && (emp.diasNoTrabajados || 0) === 0) {
    const antiguedadMonto = sueldoHorasCrudo * ((emp.antiguedad || 0) * 0.01);
    presentismoCrudo =
      ((emp.presentismo || 10) / 100) * (sueldoHorasCrudo + antiguedadMonto);
  }

  // Total haberes crudo (todos los conceptos sumados)
  const antiguedadMonto = sueldoHorasCrudo * ((emp.antiguedad || 0) * 0.01);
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

  // Total descuentos crudo
  const totalDescuentosCrudo =
    descuentoHorasAusentesCrudo +
    c.jubilacion +
    c.obraSocial +
    c.aporteLey19032 +
    c.sindicato +
    seguroVida +
    prestamo +
    c.embargo;

  // Construir HTML del recibo COMPLETO
  const reciboHTML = `
    <div class="recibo-container" style="font-family: 'Inter', monospace; font-size: 12px;">
      <!-- ENCABEZADO -->
      <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px;">
        <h3 style="margin: 0;">${sanitizeHTML(emp.razonSocial || "EMPRESA")}</h3>
        <p style="margin: 5px 0;">CUIT: ${sanitizeHTML(emp.cuitEmpleador || "-")}</p>
        <p style="margin: 0;">${sanitizeHTML(emp.direccionEmpleador || "-")} | ${sanitizeHTML(emp.actividad || "-")}</p>
      </div>

      <!-- DATOS DEL PERÍODO -->
      <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 11px;">
        <span><strong>Período:</strong> ${emp.periodo || "-"}</span>
        <span><strong>Fecha Pago:</strong> ${formatearFechaSegura(emp.fechaPago)}</span>
        <span><strong>Lugar Pago:</strong> ${sanitizeHTML(emp.lugarPago || "-")}</span>
      </div>

      <!-- DATOS DEL EMPLEADO -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 15px; padding: 8px; background: #f5f5f5; font-size: 11px;">
        <span><strong>Legajo:</strong> ${sanitizeHTML(emp.legajo || "-")}</span>
        <span><strong>Empleado:</strong> ${sanitizeHTML(emp.nombre)}</span>
        <span><strong>CUIL:</strong> ${sanitizeHTML(emp.cuil || "-")}</span>
        <span><strong>Ingreso:</strong> ${formatearFechaSegura(emp.fechaIngreso)}</span>
        <span><strong>Cargo:</strong> ${sanitizeHTML(emp.cargo)}</span>
        <span><strong>Antigüedad:</strong> ${emp.antiguedad || 0} año(s)</span>
        <span><strong>Sindicato:</strong> ${sanitizeHTML(emp.sindicato || "-")}</span>
        <span><strong>Régimen:</strong> ${emp.aplicaRifl ? "RIFL (Nuevo Régimen)" : "General"}</span>
        <span><strong>Obra Social:</strong> ${sanitizeHTML(emp.obraSocialNombre || emp.sindicato || "-")}</span>
      </div>

      <!-- TABLA DE LIQUIDACIÓN COMPLETA -->
      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="background: #e0e0e0;">
            <th style="border: 1px solid #999; padding: 6px; text-align: left;">Concepto</th>
            <th style="border: 1px solid #999; padding: 6px; text-align: right;">Haberes</th>
            <th style="border: 1px solid #999; padding: 6px; text-align: right;">Descuentos</th>
          </tr>
        </thead>
        <tbody>
          <!-- HORAS NORMALES -->
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Horas Normales</strong><br><small>${horasNormales} hs × $${valorHora.toFixed(2)}</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(sueldoHorasCrudo)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
          </tr>
          ${
            horasAusentes > 0
              ? `
          <tr style="color: #c62828;">
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Horas Ausentes</strong><br><small>${horasAusentes} hs × $${valorHora.toFixed(2)}</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(descuentoHorasAusentesCrudo)}</td>
           </tr>
          `
              : ""
          }
          ${
            horasFeriado > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Horas Feriado</strong><br><small>${horasFeriado} hs × $${valorHora.toFixed(2)} (valor simple)</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(sueldoFeriadoCrudo)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          <tr style="background: #fff8e1;">
            <td colspan="3" style="border: 1px solid #ccc; padding: 4px; font-size: 10px; color: #856404;">※ Ley 20.744: Horas feriado pagan doble (valor legal: ${formatearPeso(c.sueldoFeriado)})</td>
           </tr>
          `
              : ""
          }
          ${
            horasExtra50 > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Horas Extras 50%</strong><br><small>${horasExtra50} hs × $${valorHora.toFixed(2)} × 1.5</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(sueldoExtra50Crudo)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            horasExtra100 > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Horas Extras 100%</strong><br><small>${horasExtra100} hs × $${valorHora.toFixed(2)} × 2</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(sueldoExtra100Crudo)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            (emp.antiguedad || 0) > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Antigüedad</strong><br><small>${emp.antiguedad} año(s) × 1%</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(antiguedadMonto)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            presentismoCrudo > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Presentismo</strong><br><small>${emp.presentismo || 10}% sobre básico + antigüedad</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(presentismoCrudo)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            riesgoElectrico > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Concepto de Aumentos</strong><br><small>Adicional por tareas específicas</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(riesgoElectrico)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            comisiones > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Comisiones</strong></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(comisiones)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            sumaExtraordinaria > 0
              ? `
          <tr style="background: #e8f0fe;">
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Suma Extraord. No Remun.</strong><br><small>Cód. 4098 - No tributa aportes</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(sumaExtraordinaria)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          ${
            adicionalConvencional > 0
              ? `
          <tr style="background: #e8f0fe;">
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Adicional Convencional</strong><br><small>Cód. 4199 - No tributa aportes</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(adicionalConvencional)}</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
           </tr>
          `
              : ""
          }
          <!-- DESCUENTOS LEGALES -->
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Jubilación (SIPA)</strong><br><small>11% sobre remunerativo</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(c.jubilacion)}</td>
           </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Obra Social</strong><br><small>3% sobre remunerativo</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(c.obraSocial)}</td>
           </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Ley 19.032</strong><br><small>3% (aporte adicional obra social)</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(c.aporteLey19032)}</td>
           </tr>
          ${
            porcentajeSindical > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Cuota Sindical</strong><br><small>${porcentajeSindical}% sobre remunerativo</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(c.sindicato)}</td>
           </tr>
          `
              : ""
          }
          ${
            seguroVida > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Seguro de Vida</strong><br><small>Cód. 2166</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(seguroVida)}</td>
           </tr>
          `
              : ""
          }
          ${
            prestamo > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Adelanto / Préstamo</strong><br><small>Cód. 5001</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(prestamo)}</td>
           </tr>
          `
              : ""
          }
          ${
            embargoPorcentaje > 0
              ? `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>Embargo Judicial</strong><br><small>${embargoPorcentaje}% sobre neto pre-embargo</small></td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">-</td>
            <td style="border: 1px solid #ccc; padding: 4px; text-align: right;">${formatearPeso(c.embargo)}</td>
           </tr>
          `
              : ""
          }
          <!-- TOTALES -->
          <tr style="background: #e0e0e0; font-weight: bold;">
            <td style="border: 1px solid #999; padding: 6px;"><strong>TOTALES</strong></td>
            <td style="border: 1px solid #999; padding: 6px; text-align: right;"><strong>${formatearPeso(totalHaberesCrudo)}</strong></td>
            <td style="border: 1px solid #999; padding: 6px; text-align: right;"><strong>${formatearPeso(totalDescuentosCrudo)}</strong></td>
           </tr>
        </tbody>
       </table>

      <!-- BASE DE CÁLCULO DE APORTES -->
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
        <br><small style="font-size: 10px;">Son: ${numeroALetras(c.sueldoNeto)}</small>
      </div>

      <!-- PIE DEL RECIBO -->
      <div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 9px; color: #666; text-align: center;">
        <p>Depositado en: ${sanitizeHTML(emp.bancoDeposito || "-")} | ${emp.formaPago || "-"}</p>
        <p>Forma de pago: ${emp.formaPago || "-"}</p>
        <p>Recibo no válido como comprobante fiscal. Este documento es una ayuda estimativa.</p>
      </div>
    </div>
  `;

  document.getElementById("vistaPreviaRecibo").innerHTML = reciboHTML;
  DOM.cambiarTab("recibo");
}
