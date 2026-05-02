// Valores actualizados a 2026
const CONFIG = {
  // Límites legales (ACTUALIZADO 2026)
  TOPE_JUBILATORIO: 1750000, // Ya actualizado
  TOPE_GANANCIAS: 2400000, // Pendiente confirmación
  HORAS_MAX_MENSUALES: 360,

  // Salario Mínimo (NUEVO)
  SALARIO_MINIMO: 322000, // ← NUEVO

  // Jubilación Mínima (NUEVO - referencia)
  JUBILACION_MINIMA: 380319.31, // ← NUEVO

  // Inflación proyectada (NUEVO)
  INFLACION_PROYECTADA: 0.094, // 9.40% ← NUEVO

  // Aportes del empleado (sin cambios)
  APORTES: {
    JUBILACION: 0.11,
    OBRA_SOCIAL: 0.03,
    LEY_19032: 0.03,
  },

  // Contribuciones patronales (sin cambios)
  CONTRIBUCIONES: {
    GENERAL: 0.275,
    RIFL: 0.15,
    FAL_GENERAL: 0.01,
    FAL_PYME: 0.025,
  },
};
// Congelar para evitar modificaciones accidentales
Object.freeze(CONFIG);
Object.freeze(CONFIG.APORTES);
Object.freeze(CONFIG.CONTRIBUCIONES);
