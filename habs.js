document.querySelectorAll(".btn_reservar").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tipo = btn.dataset.tipo;
    window.location.href = "reservas.html?tipo=" + encodeURIComponent(tipo);
  });
});

document.getElementById("btn_estado").addEventListener("click", () => {
  window.location.href = "estadoReserva.html";
});
