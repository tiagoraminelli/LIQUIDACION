// ==================== VALIDADORES Y SANITIZACIÓN ====================

function sanitizeHTML(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validarNumero(valor, defaultValue = 0, min = null, max = null) {
  let num = parseFloat(valor);
  if (isNaN(num)) return defaultValue;
  if (min !== null && num < min) return min;
  if (max !== null && num > max) return max;
  return num;
}

function validarEntero(valor, defaultValue = 0, min = null, max = null) {
  let num = parseInt(valor);
  if (isNaN(num)) return defaultValue;
  if (min !== null && num < min) return min;
  if (max !== null && num > max) return max;
  return num;
}

function validarHoras(horas, maxPorMes = CONFIG.HORAS_MAX_MENSUALES) {
  return validarEntero(horas, 0, 0, maxPorMes);
}

function validarPorcentaje(valor, max = 100) {
  return validarNumero(valor, 0, 0, max);
}

function validarEmpleado(emp) {
  const errores = [];

  if (!emp.nombre || emp.nombre.trim() === "") {
    errores.push("El nombre del empleado es obligatorio");
  }

  if (!emp.cargo || emp.cargo.trim() === "") {
    errores.push("El cargo es obligatorio");
  }

  if (emp.aplicaRifl === undefined) {
    emp.aplicaRifl = false;
  }

  if (emp.valorHora <= 0) {
    errores.push("El valor hora debe ser mayor a 0");
  }

  return { isValid: errores.length === 0, errores };
}

function formatearFechaSegura(fecha) {
  if (!fecha) return "-";
  // Formato ISO YYYY-MM-DD a DD/MM/YYYY sin zona horaria
  const partes = fecha.split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return fecha;
}

function validarSalarioMinimo(sueldoBruto) {
  if (sueldoBruto < CONFIG.SALARIO_MINIMO && sueldoBruto > 0) {
    console.warn(
      `El sueldo bruto ($${sueldoBruto}) es menor al salario mínimo ($${CONFIG.SALARIO_MINIMO})`,
    );
    return false;
  }
  return true;
}

function formatearPeso(monto) {
  const num = validarNumero(monto, 0);
  return `$${num.toFixed(2)}`;
}

function numeroALetras(numero) {
  const entero = Math.floor(validarNumero(numero, 0));
  const decimal = Math.round((numero - entero) * 100);
  return `${entero.toLocaleString("es-AR")} con ${decimal.toString().padStart(2, "0")}/100`;
}
