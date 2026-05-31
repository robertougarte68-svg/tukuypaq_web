document.getElementById("btn_buscar").addEventListener("click", async () => {
  const cod = document.getElementById("codigo").value.trim();

  if (!cod) return alert("Ingrese código");

  try {
    const res = await fetch(`http://localhost:3000/api/hotel/reservas/${cod}`);

    if (res.status === 404) {
      alert("Reserva no encontrada");
      return location.reload();
    }

    const data = await res.json();

    // ROOMS (pueden ser varias)
    const roomsText = data.rooms
      .map((r) => {
        return `
      <p>
      <strong>Numero:</strong> ${r.number} <br>
      <strong>Categoria: </strong> ${r.cat}<br>
      <strong>Capacidad: </strong> ${r.slots}<br>
      <strong>Precio:</strong> ${r.price}<br>
      <strong>Features:</strong> ${r.features}<br>
      </p>
      `;
      })
      .join("<br>");

    // CLIENTE
    document.getElementById("resultado").innerHTML = `
    <h2>DETALLE:</h2>
      <h3>Titular</h3>
      <p>
       <strong>Nombre:</strong> ${data.client.name}  <br>
       <strong>CI:</strong> &nbsp\t ${data.client.ci} <br>
       <strong>Nacimiento:</strong>  ${data.client.birth} <br>
       <strong>Direccion: </strong>${data.client.addr} <br>
       <strong>Telefono: </strong> ${data.client.phone} <br>
      </p>
      <br>
      <h3>Habitacion(es)</h3>
        ${roomsText}
        <br>
      <h3>Estancia</h3>
      <p>
       <strong>Personas: </strong> ${data.n_personas} <br>
       <strong>Total/pagar:</strong> ${data.total} <br>
       <strong>Anticipo:</strong> ${data.anticipo} <br>
       <strong>MetodoPago:</strong> ${data.metodo_pago} <br>
       <strong>Reserva:</strong> ${data.fecha_reserva} <br>
       <strong>Check-in:</strong> ${data.fecha_in} <br>
       <strong>Check-out:</strong> ${data.fecha_out} <br>
        <strong>Estado:</strong> ${data.estado} <br>
       <strong>Motivo/observacion:</strong> ${data.observaciones} <br>
       </p>
       `;

    // MOSTRAR
    document.getElementById("resultado").classList.remove("hidden");
  } catch (err) {
    console.log(err);
    alert("Error de conexión");
  }
});

// FORMATO FECHA
function formatFecha(f) {
  if (!f) return "";
  const d = new Date(f);
  return d.toLocaleDateString();
}
