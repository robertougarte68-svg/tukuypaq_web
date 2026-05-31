async function reservar() {
  if (!validarReserva()) return;

  // aquí sigue: construir payload + fetch
  console.log("Validación OK → continuar");

  const payload = construirPayload();

  console.log("Payload construido, enviando reserva...");
  const res = await fetch(
    "http://localhost:3000/api/hotel/reservas/pendiente",
    {
      method: "POST",
      body: payload,
    },
  );

  const data = await res.json();

  if (data.ok) {
    alert("Reserva confirmada. Su codigo de reserva es: " + data.cod_reserva);
    console.log("Respuesta del servidor:", data);
    return location.reload();
  } else {
    alert("Error  reserva no confirmada, vuelva a intentarlo mas tarde");
    console.error("Respuesta del servidor:", data);
  }
}

function validarReserva() {
  // 1. Estancia
  const tipo = document.getElementById("roomtypes").value;
  const personas = document.querySelector("[name='numero_personas']").value;
  const fechaIn = document.querySelector("[name='fecha_ingreso']").value;
  const fechaOut = document.querySelector("[name='fecha_salida']").value;

  if (!tipo) return alert("Selecciona tipo de habitación");
  if (!personas || personas < 1) return alert("Personas inválido");
  if (!fechaIn || !fechaOut) return alert("Fechas requeridas");

  if (new Date(fechaIn) >= new Date(fechaOut)) {
    return alert("Fecha de salida debe ser mayor");
  }

  // 2. Habitaciones seleccionadas
  const rooms = document.querySelectorAll("input[class='room-check']:checked");
  if (rooms.length === 0) {
    return alert("Selecciona al menos una habitación");
  }

  // 3. Titular
  const nombre = document.querySelector("[name='nombre[]']").value;
  const ci = document.querySelector("[name='ci[]']").value;
  const birth = document.querySelector("[name='birth[]']").value;
  const contacto = document.querySelector("[name='contacto[]']").value;

  if (!nombre || !ci || !birth || !contacto) {
    return alert("Completa datos del titular");
  }

  // 4. Pago
  const total = document.getElementById("total").value;
  if (!total || total == 0) {
    return alert("Total inválido");
  }

  const comprobante = document.querySelector("[name='comprobante']").files[0];
  if (!comprobante) {
    return alert("Sube el comprobante de pago");
  }

  return true;
}

function construirPayload() {
  // ESTANCIA
  const form = document.getElementById("formfetch");
  const fd = new FormData(form);

  const estancia = {
    hotel_id: fd.get("id_hotel"),
    cat: fd.get("tipo_habitacion"),
    n_personas: fd.get("numero_personas"),
    fecha_in: fd.get("fecha_ingreso"),
    fecha_out: fd.get("fecha_salida"),
    total: document.querySelector("input[id='total']").value,
    anticipo: document.getElementById("anticipo").value,
    metodo_pago: "QR",
    // comprobante: document.querySelector("input[name='comprobante']"),
  };

  // HABITACIONES (checkboxes seleccionados)
  const habitaciones = [
    ...document.querySelectorAll(".room-check:checked"),
  ].map((el) => el.dataset.id);

  // TITULAR (solo el primero)
  const titular = {
    name: document.querySelector("input[name='nombre[]']").value,
    ci: document.querySelector("input[name='ci[]']").value,
    birth: document.querySelector("input[name='birth[]']").value,
    addr: document.querySelector("input[name='addr[]']").value,
    phone: document.querySelector("input[name='contacto[]']").value,
  };

  // FORM DATA FINAL
  const formData = new FormData();
  formData.append("data", JSON.stringify({ estancia, habitaciones, titular }));

  if (document.querySelector("input[name='comprobante']").files[0]) {
    console.log("Archivo comprobante incluido:");
    formData.append(
      "comprobante",
      document.querySelector("input[name='comprobante']").files[0],
    );
    return formData;
  } else {
    return false;
  }
}

// ================== FUNCIONES MODAL QR ==================
async function abrirQR() {
  const modal = document.getElementById("modalQR");
  const img = document.getElementById("qrImg");

  modal.style.display = "block";

  // llamar a tu endpoint
  // try {
  //   const res = await fetch("http://localhost:3000/api/hotel/pago/qr", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify({ monto: 10, reserva_id: 123 }),
  //   });

  //   if (!res.ok) {
  //     console.error("Error HTTP:", res.status, res.statusText);
  //     img.alt = "Error al generar QR";
  //     return;
  //   }

  //   const data = await res.json();
  //   img.src = data.qr;
  // } catch (err) {
  //   console.error(err);
  //   img.alt = "Error con el servidor";
  // }
}

async function cerrarQR() {
  const modal = document.getElementById("modalQR");
  if (modal) {
    modal.style.display = "none";
  }
}

window.onclick = function (e) {
  const modal = document.getElementById("modalQR");
  if (!modal) return;

  if (e.target === modal) {
    modal.style.display = "none";
  }
};

// ================== FORM DISPONIBILIDAD ==================
document.getElementById("formfetch").addEventListener("submit", async (e) => {
  e.preventDefault();

  const availableContainer = document.getElementById("available");
  availableContainer.innerHTML = "<p>Cargando...</p>";

  try {
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    const res = await fetch("http://localhost:3000/api/hotel/reservas/free", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("Error servidor");

    const habitaciones = await res.json();

    if (!habitaciones.length) {
      availableContainer.innerHTML = "<p>No disponibles</p>";
      return;
    }

    availableContainer.innerHTML = habitaciones
      .map(
        (h) => `
      <div class="card">
        <h3>Habitación ${h.number}</h3>
        <p><b>Categoría:</b> ${h.cat}</p>
        <p><b>Capacidad:</b> ${h.slots}</p>
        <p><b>Precio:</b> $${h.price}</p>

        <input 
          type="checkbox"
          class="room-check"
          data-id="${h.id}"
          data-precio="${h.price}"
        >
        Seleccionar
      </div>
    `,
      )
      .join("");
  } catch (err) {
    console.error(err);
    availableContainer.innerHTML = `
      <p>Error conexión</p>
      <button onclick="location.reload()">Reintentar</button>
    `;
  }
});

// ================== SELECCIÓN HABITACIONES ==================
const totalInput = document.getElementById("total");
const roomsContainer = document.getElementById("roomsSelected");

document.addEventListener("change", (e) => {
  if (!e.target.classList.contains("room-check")) return;

  let total = 0;
  roomsContainer.innerHTML = "";

  document.querySelectorAll(".room-check:checked").forEach((c) => {
    total += parseFloat(c.dataset.precio);

    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "rooms[]";
    input.value = c.dataset.id;

    roomsContainer.appendChild(input);
  });

  totalInput.value = total;
});
// ================== START WITH SELECTED TYPE OF ROOM ==================
document.getElementById("roomtypes").value = new URLSearchParams(
  window.location.search,
)
  .get("tipo")
  .toUpperCase();
