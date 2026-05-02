// ==================== FUNCIONES UTILITARIAS ====================

function numeroALetras(numero) {
  let entero = Math.floor(numero);
  let decimal = Math.round((numero - entero) * 100);
  return `${entero.toLocaleString("es-AR")} con ${decimal.toString().padStart(2, "0")}/100`;
}

function formatearFecha(fecha) {
  if (!fecha) return "-";
  return new Date(fecha).toLocaleDateString("es-AR");
}

function formatearPeso(monto) {
  return `$${monto.toFixed(2)}`;
}

function limpiarFormularioMensual() {
  const campos = [
    "legajo",
    "nombre",
    "cuil",
    "fechaIngreso",
    "cargo",
    "sindicato",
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
    "porcentajeSindical",
    "seguroVida",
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
  document.getElementById("valorHora").value = "4773";
  document.getElementById("aplicaRifl").checked = false;
  document.getElementById("esPyme").checked = false;
  document.getElementById("formaPago").value = "Depositado en cuenta";
}

function cambiarTab(tab) {
  document
    .querySelectorAll(".tab-content")
    .forEach((c) => c.classList.remove("active"));
  const tabMap = {
    mensual: "tabMensual",
    recibo: "tabRecibo",
  };
  const targetTab = document.getElementById(tabMap[tab]);
  if (targetTab) targetTab.classList.add("active");

  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  const buttons = document.querySelectorAll(".tab-btn");
  const btnIndex = { mensual: 0, recibo: 1 };
  if (buttons[btnIndex[tab]]) {
    buttons[btnIndex[tab]].classList.add("active");
  }
}

function cerrarModal() {
  document.getElementById("modal").style.display = "none";
}

function guardarEmpleados() {
  localStorage.setItem("empleados", JSON.stringify(empleados));
}

function cargarEmpleados() {
  let guardados = localStorage.getItem("empleados");
  if (guardados) {
    empleados = JSON.parse(guardados);
  }
}
