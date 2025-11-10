// -------------------------
// UTILIDADES BÁSICAS
// -------------------------
function formatoDinero(n) {
  return "$" + Number(n).toFixed(2);
}

// quita acentos y pasa a MAYÚSCULAS
function norm(s) {
  return String(s || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

function getUsuarioActivo() {
  const data = localStorage.getItem("usuarioActivo");
  if (!data) {
    window.location.href = "index.html";
    return null;
  }
  return JSON.parse(data);
}

function setUsuarioActivo(user) {
  localStorage.setItem("usuarioActivo", JSON.stringify(user));
}

function pushMovimiento(tipo, detalle, monto, saldoFinal) {
  const lista = JSON.parse(localStorage.getItem("movimientos") || "[]");
  const registro = {
    fecha: new Date().toLocaleString(),
    tipo,           
    detalle,         
    monto,
    saldo: saldoFinal
  };
  lista.push(registro);
  localStorage.setItem("movimientos", JSON.stringify(lista));
  return registro;
}

// -------------------------
// RENDER DATOS DEL USUARIO
// -------------------------
function renderUserData() {
  const user = getUsuarioActivo();
  if (!user) return;

  document.getElementById("nombreUsuario").textContent = user.username || "(sin nombre)";
  document.getElementById("numeroCuenta").textContent = user.cuenta || "0000 0000 0000 0000";
  document.getElementById("saldoActual").textContent = formatoDinero(user.saldo || 0);

  document.getElementById("cardHolder").textContent = user.username || "(sin nombre)";
  document.getElementById("cardNumber").textContent = user.cuenta || "0000 0000 0000 0000";
  document.getElementById("cardBalance").textContent = formatoDinero(user.saldo || 0);
}

// -------------------------
// MANEJO DE PANTALLAS
// -------------------------
function showPantalla(id) {
  document.querySelectorAll(".pantalla").forEach(p => p.classList.remove("activa"));
  document.getElementById("pantalla-" + id).classList.add("activa");
}

// -------------------------
// BUFFERS MONTOS
// -------------------------
let montoBufferDeposito = "0";
let montoBufferRetiro   = "0";
let montoBufferPago     = "0";

function updateMontoDisplay(which) {
  if (which === "Deposito") {
    document.getElementById("montoDeposito").textContent = montoBufferDeposito;
  } else if (which === "Retiro") {
    document.getElementById("montoRetiro").textContent = montoBufferRetiro;
  } else if (which === "Pago") {
    document.getElementById("montoPago").textContent = montoBufferPago;
  }
}

// -------------------------
// TECLADO NUMÉRICO
// -------------------------
document.addEventListener("click", (e) => {
  const tecla = e.target.closest(".tecla-btn");
  if (!tecla) return;

  const num = tecla.getAttribute("data-num");
  const isClear = tecla.getAttribute("data-clear");

  const activa = document.querySelector(".pantalla.activa");
  if (!activa) return;
  const idActiva = activa.id; 

  if (isClear) {
    if (idActiva === "pantalla-depositar") {
      montoBufferDeposito = "0";
      updateMontoDisplay("Deposito");
    } else if (idActiva === "pantalla-retirar") {
      montoBufferRetiro = "0";
      updateMontoDisplay("Retiro");
    } else if (idActiva === "pantalla-pagar") {
      montoBufferPago = "0";
      updateMontoDisplay("Pago");
    }
    return;
  }

  function append(buffer, d) {
    if (d === "." && buffer.includes(".")) return buffer;
    if (buffer === "0" && d !== ".") return d;
    return buffer + d;
  }

  if (idActiva === "pantalla-depositar") {
    montoBufferDeposito = append(montoBufferDeposito, num);
    updateMontoDisplay("Deposito");
  } else if (idActiva === "pantalla-retirar") {
    montoBufferRetiro = append(montoBufferRetiro, num);
    updateMontoDisplay("Retiro");
  } else if (idActiva === "pantalla-pagar") {
    montoBufferPago = append(montoBufferPago, num);
    updateMontoDisplay("Pago");
  }
});

// -------------------------
// COMPROBANTE
// -------------------------
let ultimoComprobante = null;

function renderComprobanteVista() {
  if (!ultimoComprobante) return;
  const user = getUsuarioActivo();
  if (!user) return;

  document.getElementById("voucherFecha").textContent   = ultimoComprobante.fecha;
  document.getElementById("voucherCliente").textContent = user.username;
  document.getElementById("voucherCuenta").textContent  = user.cuenta;
  document.getElementById("voucherTipo").textContent    = ultimoComprobante.tipo;
  document.getElementById("voucherDetalle").textContent = ultimoComprobante.detalle;
  document.getElementById("voucherMonto").textContent   = formatoDinero(ultimoComprobante.monto);
  document.getElementById("voucherSaldo").textContent   = formatoDinero(ultimoComprobante.saldo);
}

function generarComprobantePDF() {
  if (!ultimoComprobante) return;
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const user = getUsuarioActivo();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Pokémon Bank", 20, 20);
  doc.setFontSize(10);
  doc.text("Atrapa tus finanzas, controla tu futuro", 20, 26);
  doc.text("---------------------------------------------", 20, 30);

  doc.setFontSize(12);
  doc.text(`Fecha: ${ultimoComprobante.fecha}`, 20, 40);
  doc.text(`Cliente: ${user.username}`, 20, 48);
  doc.text(`Cuenta: ${user.cuenta}`, 20, 56);
  doc.text(`Transacción: ${ultimoComprobante.tipo}`, 20, 64);
  doc.text(`Detalle: ${ultimoComprobante.detalle}`, 20, 72);
  doc.text(`Monto: $${Number(ultimoComprobante.monto).toFixed(2)}`, 20, 80);
  doc.text(`Saldo final: $${Number(ultimoComprobante.saldo).toFixed(2)}`, 20, 88);
  doc.text("---------------------------------------------", 20, 94);

  doc.setFontSize(11);
  doc.text("Gracias por usar Pokémon Bank", 20, 104);
  doc.text("¡Atrapa tus finanzas y controla tu futuro!", 20, 110);

  doc.save(`Comprobante_${ultimoComprobante.tipo}_${Date.now()}.pdf`);
}

document.addEventListener("click", (e) => {
  if (e.target.id === "btnDescargarPDF") generarComprobantePDF();
  if (e.target.id === "btnVolverMenu") {
    showPantalla("menu");
    renderUserData();
  }
});

// -------------------------
// HISTORIAL + GRÁFICAS
// -------------------------
let chartCantidadInstance = null;
let chartMontosInstance = null;

function renderTablaHistorial(movsFiltrados) {
  const tbody = document.querySelector("#tablaHistorial tbody");
  tbody.innerHTML = "";

  movsFiltrados.forEach(tx => {
    const tr = document.createElement("tr");
    const tNorm = norm(tx.tipo);
    let badgeHTML = "";

    if (tNorm.includes("DEP")) {
      badgeHTML = '<span class="badge badge-dep text-white">Depósito</span>';
    } else if (tNorm.includes("RETI")) {
      badgeHTML = '<span class="badge badge-ret text-white">Retiro</span>';
    } else if (
      tNorm.includes("PAG") ||
      tNorm.includes("ENERG") ||
      tNorm.includes("INTERNET") ||
      tNorm.includes("TEL") ||
      tNorm.includes("AGUA")
    ) {
      badgeHTML = '<span class="badge badge-pag text-white">Pago</span>';
    } else {
      badgeHTML = `<span class="badge bg-secondary">${tx.tipo || "N/A"}</span>`;
    }

    tr.innerHTML = `
      <td>${tx.fecha}</td>
      <td>${badgeHTML}</td>
      <td>${tx.detalle || "—"}</td>
      <td class="text-end">$${Number(tx.monto).toFixed(2)}</td>
      <td class="text-end">$${Number(tx.saldo).toFixed(2)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function calcStats(movsFiltrados) {
  const counts = { DEPOSITO: 0, RETIRO: 0, PAGO: 0 };
  const totals = { DEPOSITO: 0, RETIRO: 0, PAGO: 0 };

  movsFiltrados.forEach(tx => {
    const t = norm(tx.tipo); 
    if (t.includes("DEP")) {
      counts.DEPOSITO++;
      totals.DEPOSITO += Number(tx.monto);
    } else if (t.includes("RETI")) {
      counts.RETIRO++;
      totals.RETIRO += Number(tx.monto);
    } else {
      counts.PAGO++;
      totals.PAGO += Number(tx.monto);
    }
  });

  return {
    labels: ["Depósitos", "Retiros", "Pagos"],
    cantidadData: [counts.DEPOSITO, counts.RETIRO, counts.PAGO],
    montoData: [totals.DEPOSITO, totals.RETIRO, totals.PAGO]
  };
}

function renderGraficasBarras(movsFiltrados) {
  const stats = calcStats(movsFiltrados);
  const ctxCantidad = document.getElementById("chartCantidad");
  const ctxMontos = document.getElementById("chartMontos");

  if (chartCantidadInstance) chartCantidadInstance.destroy();
  if (chartMontosInstance) chartMontosInstance.destroy();

  chartCantidadInstance = new Chart(ctxCantidad, {
    type: "bar",
    data: {
      labels: stats.labels,
      datasets: [{
        label: "Cantidad",
        data: stats.cantidadData,
        backgroundColor: "#3B4CCA"
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });

  chartMontosInstance = new Chart(ctxMontos, {
    type: "bar",
    data: {
      labels: stats.labels,
      datasets: [{
        label: "Monto total (USD)",
        data: stats.montoData,
        backgroundColor: "#FFCC00"
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
}

function renderPantallaGrafica() {
  const movimientos = JSON.parse(localStorage.getItem("movimientos") || "[]");
  const filtroSel = document.getElementById("filtroTipoGraf").value; //  DEPOSITO | RETIRO | PAGO
  const filtro = norm(filtroSel); // sin acentos

  const movsFiltrados = movimientos.filter(tx => {
    if (filtro === "ALL") return true;
    return norm(tx.tipo).includes(filtro); // comparación insensible a acentos/mayúsculas
  });

  // ordenar más reciente primero
  movsFiltrados.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  renderTablaHistorial(movsFiltrados);
  renderGraficasBarras(movsFiltrados);
}

// -------------------------
// EVENTOS DE LA INTERFAZ DE USUARIO
// -------------------------
document.getElementById("goDepositar").onclick = () => {
  montoBufferDeposito = "0";
  updateMontoDisplay("Deposito");
  showPantalla("depositar");
};

document.getElementById("goRetirar").onclick = () => {
  montoBufferRetiro = "0";
  updateMontoDisplay("Retiro");
  showPantalla("retirar");
};

document.getElementById("goPagar").onclick = () => {
  montoBufferPago = "0";
  updateMontoDisplay("Pago");
  showPantalla("pagar");
};

document.getElementById("btnSaldo").onclick = () => {
  const user = getUsuarioActivo();
  Swal.fire("Saldo actual", "Tu saldo es " + formatoDinero(user.saldo), "info");
};

document.getElementById("goGrafica").onclick = () => {
  renderPantallaGrafica();
  showPantalla("grafica");
};

document.getElementById("btnVolverDelGrafico").onclick = () => {
  showPantalla("menu");
};

document.getElementById("filtroTipoGraf").onchange = renderPantallaGrafica;

document.getElementById("btnResetGraf").onclick = () => {
  document.getElementById("filtroTipoGraf").value = "ALL";
  renderPantallaGrafica();
};

document.querySelectorAll("[data-back='menu']").forEach(btn => {
  btn.onclick = () => showPantalla("menu");
});

// CONFIRMAR DEPÓSITO
document.getElementById("confirmDeposito").onclick = () => {
  const cantidad = parseFloat(montoBufferDeposito);
  if (isNaN(cantidad) || cantidad <= 0) {
    return Swal.fire("Error", "Monto inválido.", "error");
  }
  const user = getUsuarioActivo();
  if (!user) return;

  user.saldo += cantidad;
  setUsuarioActivo(user);

  const registro = pushMovimiento("Depósito", "Depósito en efectivo", cantidad, user.saldo);
  ultimoComprobante = registro;

  Swal.fire("Depósito exitoso", "Nuevo saldo: " + formatoDinero(user.saldo), "success")
    .then(() => {
      renderComprobanteVista();
      showPantalla("comprobante");
    });
};

// CONFIRMAR RETIRO
document.getElementById("confirmRetiro").onclick = () => {
  const cantidad = parseFloat(montoBufferRetiro);
  if (isNaN(cantidad) || cantidad <= 0) {
    return Swal.fire("Error", "Monto inválido.", "error");
  }

  const user = getUsuarioActivo();
  if (!user) return;

  if (cantidad > user.saldo) {
    return Swal.fire("Fondos insuficientes", "No puedes retirar más que tu saldo.", "warning");
  }

  user.saldo -= cantidad;
  setUsuarioActivo(user);

  const registro = pushMovimiento("Retiro", "Retiro en efectivo", cantidad, user.saldo);
  ultimoComprobante = registro;

  Swal.fire("Retiro exitoso", "Nuevo saldo: " + formatoDinero(user.saldo), "success")
    .then(() => {
      renderComprobanteVista();
      showPantalla("comprobante");
    });
};

// CONFIRMAR PAGO
document.getElementById("confirmPago").onclick = () => {
  const cantidad = parseFloat(montoBufferPago);
  const servicio = document.getElementById("tipoServicio").value;

  if (isNaN(cantidad) || cantidad <= 0) {
    return Swal.fire("Error", "Monto inválido.", "error");
  }

  const user = getUsuarioActivo();
  if (!user) return;

  if (cantidad > user.saldo) {
    return Swal.fire("Fondos insuficientes", "No puedes pagar más que tu saldo.", "warning");
  }

  user.saldo -= cantidad;
  setUsuarioActivo(user);

  const registro = pushMovimiento("Pago", servicio, cantidad, user.saldo);
  ultimoComprobante = registro;

  Swal.fire("Pago realizado", `Servicio: ${servicio}\nNuevo saldo: ${formatoDinero(user.saldo)}`, "success")
    .then(() => {
      renderComprobanteVista();
      showPantalla("comprobante");
    });
};

// SALIR
document.getElementById("btnSalir").onclick = () => {
  Swal.fire({
    icon: "question",
    title: "¿Cerrar sesión?",
    text: "¿Deseas salir de Pokémon Bank?",
    showCancelButton: true,
    confirmButtonText: "Sí, salir",
    cancelButtonText: "Cancelar"
  }).then(r => {
    if (r.isConfirmed) {
      localStorage.removeItem("usuarioActivo");
      // localStorage.removeItem("movimientos")
      Swal.fire("Sesión cerrada", "Redirigiendo...", "info").then(() => {
        window.location.href = "Login.html";
      });
    }
  });
};

// -------------------------
// TEMA OSCURO / CLARO
// -------------------------
function actualizarBotonTema() {
  const btn = document.getElementById("btnTema");
  const oscuroActivo = document.body.classList.contains("dark-mode");
  btn.textContent = oscuroActivo ? "☀ Modo claro" : "🌙 Modo oscuro";
}

function aplicarTemaGuardado() {
  const tema = localStorage.getItem("temaBanco"); // "dark" o "light"
  if (tema === "dark") {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  actualizarBotonTema();
}

function toggleTema() {
  const oscuroActivo = document.body.classList.toggle("dark-mode");
  localStorage.setItem("temaBanco", oscuroActivo ? "dark" : "light");
  actualizarBotonTema();
}

document.getElementById("btnTema").addEventListener("click", toggleTema);

// -------------------------
// INICIO
// -------------------------
renderUserData();
showPantalla("menu");
aplicarTemaGuardado();