// ==================== PUNTO DE ENTRADA PRINCIPAL ====================

document.addEventListener("DOMContentLoaded", () => {
  // Inicializar Store
  Store.init();

  // Renderizar inicial
  const empleados = Store.getEmpleados();
  DOM.renderizarTabla(empleados);
  DOM.renderizarResumen(empleados);

  // Suscribirse a cambios
  Store.suscribir((nuevosEmpleados) => {
    DOM.renderizarTabla(nuevosEmpleados);
    DOM.renderizarResumen(nuevosEmpleados);
  });

  // Eventos de botones
  document.getElementById("btnGuardar")?.addEventListener("click", () => {
    const datos = DOM.obtenerDatosFormulario();
    const { isValid, errores } = validarEmpleado(datos);
    if (!isValid) {
      alert("Errores:\n" + errores.join("\n"));
      return;
    }
    Store.agregar(datos);
    DOM.limpiarFormulario();
  });

  document.getElementById("btnLimpiar")?.addEventListener("click", () => {
    DOM.limpiarFormulario();
  });

  document.getElementById("btnImprimir")?.addEventListener("click", () => {
    DOM.imprimirRecibo();
  });

  document.getElementById("closeModal")?.addEventListener("click", () => {
    DOM.cerrarModal();
  });

  document.getElementById("btnCerrarModal")?.addEventListener("click", () => {
    DOM.cerrarModal();
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      DOM.cambiarTab(btn.dataset.tab);
    });
  });

  // Event delegation para acciones de la tabla
  document.getElementById("listaEmpleados")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    if (btn.hasAttribute("data-verdetalle")) {
      const id = parseInt(btn.getAttribute("data-verdetalle"));
      DOM.mostrarDetalle(id);
    } else if (btn.hasAttribute("data-verrecibo")) {
      const id = parseInt(btn.getAttribute("data-verrecibo"));
      DOM.mostrarRecibo(id);
      DOM.cambiarTab("recibo");
    } else if (btn.hasAttribute("data-verrecibofull")) {
      const id = parseInt(btn.getAttribute("data-verrecibofull"));
      DOM.mostrarReciboFull(id);
      DOM.cambiarTab("recibo");
    } else if (btn.hasAttribute("data-eliminar")) {
      const id = parseInt(btn.getAttribute("data-eliminar"));
      if (confirm("¿Eliminar este empleado?")) {
        Store.eliminar(id);
      }
    }
  });

  // Cerrar modal haciendo click fuera
  window.addEventListener("click", (e) => {
    if (e.target === document.getElementById("modal")) {
      DOM.cerrarModal();
    }
  });
});
