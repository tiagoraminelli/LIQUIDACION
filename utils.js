function imprimirRecibo() {
  // Obtener el recibo actual de la vista previa
  const reciboContent = document.getElementById("vistaPreviaRecibo").innerHTML;

  // Verificar si hay un recibo cargado
  if (reciboContent.includes("Seleccione un empleado")) {
    alert("Primero seleccione un empleado de la lista y haga clic en 'Recibo'");
    return;
  }

  // Obtener todos los estilos de la página actual
  const estilos = document.querySelector('link[rel="stylesheet"]');
  const estilosHref = estilos ? estilos.getAttribute("href") : "style.css";

  // Obtener estilos de Material Icons y Google Fonts
  const materialIcons = document.querySelector('link[href*="material-icons"]');
  const googleFonts = document.querySelector(
    'link[href*="fonts.googleapis.com"]',
  );

  const ventana = window.open("", "_blank");
  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Recibo de Sueldo</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
      <link rel="stylesheet" href="${estilosHref}">
      <style>
        /* Estilos adicionales específicos para la ventana de impresión */
        body {
          background: white;
          padding: 40px 20px;
          margin: 0;
        }
        
        .container {
          max-width: 900px;
          margin: 0 auto;
        }
        
        /* Ocultar elementos que no deben aparecer en la impresión */
        .no-print,
        .button-group,
        .tabs,
        .card .btn-primary,
        .card .btn-secondary,
        .actions button,
        .modal,
        .header .header-badge,
        .info-footer {
          display: none !important;
        }
        
        /* Ajustes para el recibo en la ventana de impresión */
        .recibo-container {
          border: 1px solid #000;
          padding: 20px;
          background: white;
          box-shadow: none;
        }
        
        /* Asegurar que la tabla se vea bien */
        .recibo-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .recibo-table th,
        .recibo-table td {
          border: 1px solid #999;
          padding: 6px;
        }
        
        .recibo-table th {
          background: #f0f0f0;
        }
        
        /* Botones de impresión */
        .print-buttons {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .print-buttons button {
          padding: 8px 16px;
          background: #1a1a1a;
          color: white;
          border: none;
          cursor: pointer;
          font-size: 12px;
          margin: 0 5px;
          border-radius: 4px;
        }
        
        @media print {
          body {
            padding: 0;
            margin: 0;
            background: white;
          }
          .print-buttons {
            display: none;
          }
          .recibo-container {
            border: 1px solid #000;
            padding: 15px;
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="print-buttons no-print">
          <button onclick="window.print()">🖨️ Imprimir</button>
          <button onclick="window.close()">✖️ Cerrar</button>
        </div>
        <div class="recibo-container">
          ${reciboContent}
        </div>
      </div>
      <script>
        // Asegurar que los estilos se apliquen correctamente
        document.body.style.background = 'white';
      <\/script>
    </body>
    </html>
  `);
  // imprimir el contenido después de cargar la nueva ventana
  ventana.onload = function () {
    ventana.print();
    ventana.close();
  };
  ventana.document.close();
}

function verRecibo(id) {
  let empleado = empleados.find((emp) => emp.id === id);
  if (!empleado) return;

  let l = calcularLiquidacion(empleado);

  const formatFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleDateString("es-AR") : "-";

  let recibo = `
    <div class="recibo-header" style="text-align: center; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #000;">
      <div style="font-size: 14px; font-weight: bold;">${empleado.razonSocial || "EMPRESA S.A."}</div>
      <div style="font-size: 10px;">CUIT: ${empleado.cuitEmpleador || "________________"}</div>
      <div style="font-size: 9px;">${empleado.direccionEmpleador || ""}</div>
      <div style="font-size: 9px;">${empleado.actividad || ""}</div>
    </div>
    
    <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding: 8px 0; border-bottom: 1px dashed #999; font-size: 11px;">
      <span><strong>Período:</strong> ${empleado.periodo || "________"}</span>
      <span><strong>Fecha de Pago:</strong> ${empleado.fechaPago || "________"}</span>
      <span><strong>Lugar de Pago:</strong> ${empleado.lugarPago || "________"}</span>
    </div>
    
    <div style="margin-bottom: 15px; padding: 10px; background: #f9f9f9; border: 1px solid #ccc; font-size: 10px;">
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px;">
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Legajo:</span><span>${empleado.legajo || "-"}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">CUIT/CUIL:</span><span>${empleado.cuil || "-"}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Apellido y Nombre:</span><span>${empleado.nombre}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Fecha de Ingreso:</span><span>${formatFecha(empleado.fechaIngreso)}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Cargo/Jerarquía:</span><span>${empleado.cargo}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Categoría:</span><span>${empleado.categoria || "-"}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Convenio Colectivo:</span><span>${empleado.cct || "-"}</span></div>
        <div style="display: flex; justify-content: space-between;"><span style="font-weight: bold;">Obra Social:</span><span>${empleado.obraSocialNombre || "-"}</span></div>
      </div>
    </div>
    
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 10px;">
      <thead>
        <tr>
          <th style="border: 1px solid #000; padding: 6px; background: #e0e0e0;">CÓDIGO</th>
          <th style="border: 1px solid #000; padding: 6px; background: #e0e0e0;">DESCRIPCIÓN</th>
          <th style="border: 1px solid #000; padding: 6px; background: #e0e0e0;">UNIDADES</th>
          <th style="border: 1px solid #000; padding: 6px; background: #e0e0e0;">HABERES</th>
          <th style="border: 1px solid #000; padding: 6px; background: #e0e0e0;">RETENCIONES</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">3199</td>
          <td style="border: 1px solid #999; padding: 4px;">Horas Normales</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">${empleado.horasNormales || 0} hs</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.sueldoHorasNormales || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        ${
          (empleado.horasAusentes || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">349</td>
          <td style="border: 1px solid #999; padding: 4px;">Horas Ausentes</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">${empleado.horasAusentes} hs</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.descuentoHorasAusentes || 0).toFixed(2)}</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.horasFeriado || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">399</td>
          <td style="border: 1px solid #999; padding: 4px;">Hs. Feriado</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">${empleado.horasFeriado} hs</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.sueldoHorasFeriado || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.antiguedad || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px;">Antigüedad (${empleado.antiguedad}%)</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">${empleado.antiguedad} años</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.antiguedadMonto || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        `
            : ""
        }
        ${
          (l.presentismoMonto || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px;">Presentismo (${empleado.presentismo}%)</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.presentismoMonto || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.riesgoElectrico || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px;">Concepto de aumentos</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(empleado.riesgoElectrico || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.sumaExtraordinaria || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">4098</td>
          <td style="border: 1px solid #999; padding: 4px;">Suma Extraord. No Remun.</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(empleado.sumaExtraordinaria || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.adicionalConvencional || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">4199</td>
          <td style="border: 1px solid #999; padding: 4px;">Adic. Convencional</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(empleado.adicionalConvencional || 0).toFixed(2)}</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
        </tr>
        `
            : ""
        }
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">2002</td>
          <td style="border: 1px solid #999; padding: 4px;">Jubilación (11%)</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.jubilacion || 0).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">2012</td>
          <td style="border: 1px solid #999; padding: 4px;">Ley 19.032 (PAMI)</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.pami || 0).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">2015</td>
          <td style="border: 1px solid #999; padding: 4px;">Obra Social (3%)</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.obraSocial || 0).toFixed(2)}</td>
        </tr>
        ${
          (empleado.porcentajeSindical || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">2165</td>
          <td style="border: 1px solid #999; padding: 4px;">Sindicato (${empleado.porcentajeSindical}%)</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(l.sindicato || 0).toFixed(2)}</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.seguroVida || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">2166</td>
          <td style="border: 1px solid #999; padding: 4px;">Seguro de Vida</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(empleado.seguroVida || 0).toFixed(2)}</td>
        </tr>
        `
            : ""
        }
        ${
          (empleado.prestamo || 0) > 0
            ? `
        <tr>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">5001</td>
          <td style="border: 1px solid #999; padding: 4px;">Adelanto / Préstamo</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: center;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">-</td>
          <td style="border: 1px solid #999; padding: 4px; text-align: right;">$${(empleado.prestamo || 0).toFixed(2)}</td>
        </tr>
        `
            : ""
        }
      </tbody>
    </table>
    
    <div style="margin-top: 15px; padding: 10px; border-top: 2px solid #000; border-bottom: 2px solid #000; text-align: right;">
      <div style="display: flex; justify-content: flex-end; gap: 30px; margin: 5px 0;">
        <span><strong>Totales:</strong></span>
        <span>Haberes: $${(l.sueldoBrutoTotal || 0).toFixed(2)}</span>
        <span>Retenciones: $${(l.totalDescuentos || 0).toFixed(2)}</span>
      </div>
    </div>
    
    <div style="margin-top: 10px; padding: 12px; background: #f0f0f0; font-size: 14px; font-weight: bold; text-align: center;">
      <strong>Total Neto: $${(l.sueldoNeto || 0).toFixed(2)}</strong><br>
      <small style="font-size: 10px; font-weight: normal;">Son: ${numeroALetras(l.sueldoNeto)}</small>
    </div>
    
    <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 8px; text-align: center; color: #666;">
      <p>Depositados en: ${empleado.bancoDeposito || "-"} | ${empleado.formaPago || "-"}</p>
      <p>Incluido aumento de futuros convenios, leyes y/o resoluciones.</p>
    </div>
    
    <div style="margin-top: 30px; display: flex; justify-content: space-between;">
      <div style="text-align: center; width: 200px;"><hr style="margin-bottom: 5px;"><p style="font-size: 9px;">Firma del Empleado</p></div>
      <div style="text-align: center; width: 200px;"><hr style="margin-bottom: 5px;"><p style="font-size: 9px;">Aclaración</p></div>
      <div style="text-align: center; width: 200px;"><hr style="margin-bottom: 5px;"><p style="font-size: 9px;">Sello de la Empresa</p></div>
    </div>
  `;

  document.getElementById("vistaPreviaRecibo").innerHTML = recibo;
  cambiarTab("recibo");
}
