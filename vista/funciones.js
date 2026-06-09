let clienteCancion = null;

function setConectado(conectado) {

  document.getElementById('btnConectar').disabled = conectado;
  document.getElementById('btnDesconectar').disabled = !conectado;

  document.getElementById('nicknameOrigen').disabled = conectado;
  document.getElementById('idCancion').disabled = conectado;

  document
    .querySelectorAll('[data-control="reaccion"]')
    .forEach(btn => btn.disabled = !conectado);

  document
    .querySelectorAll('[data-control="pausa"]')
    .forEach(btn => btn.disabled = !conectado);

  document
    .querySelectorAll('[data-control="inicio"]')
    .forEach(btn => btn.disabled = !conectado);
}

function conectar() {
  const socket = new SockJS('http://localhost:5000/ws');
  clienteCancion = Stomp.over(socket);

  const nickname = document.getElementById('nicknameOrigen').value;

  clienteCancion.connect(
    { nickname: nickname },
    suscripcionACancion
  );
}

function desconectar() {
  if (clienteCancion !== null) {
    clienteCancion.disconnect(() => {
      setConectado(false);
    });
    clienteCancion = null;
  }
}

function suscripcionACancion(frame) {
  const idCancion = document.getElementById('idCancion').value;

  // Suscripción a los tres canales de la canción
  clienteCancion.subscribe(`/cancion/${idCancion}/reacciones`, recibirReaccion);
  clienteCancion.subscribe(`/cancion/${idCancion}/pausa`, recibirPausa);
  clienteCancion.subscribe(`/cancion/${idCancion}/inicio`, recibirInicio);

  setConectado(true);
}

// === Funciones para recibir mensajes ===
function recibirReaccion(message) {
  console.log("REACCIÓN RECIBIDA:", message.body);
  const data = JSON.parse(message.body);
  const div = document.getElementById('divReacciones');
  const burbuja = document.createElement('div');
  burbuja.className = 'burbujaReaccion';
  burbuja.textContent = data.tipoReaccion;
  div.appendChild(burbuja);
  animarBurbuja(burbuja, 'arriba'); // animación hacia arriba
  setTimeout(() => burbuja.remove(), 3000);
}

function recibirPausa(message) {
  const data = JSON.parse(message.body);
  const div = document.getElementById('divPausa');
  const burbuja = document.createElement('div');
  burbuja.className = 'burbujaPausa';
  burbuja.textContent = data.nickname;
  div.appendChild(burbuja);
  animarBurbuja(burbuja, 'abajo'); // animación hacia abajo
  setTimeout(() => burbuja.remove(), 3000);
}

function recibirInicio(message) {
  const data = JSON.parse(message.body);
  const div = document.getElementById('divInicio');
  const burbuja = document.createElement('div');
  burbuja.className = 'burbujaInicio';
  burbuja.textContent = data.nickname;
  div.appendChild(burbuja);
  animarBurbuja(burbuja, 's'); // animación hacia arriba en forma de S
  setTimeout(() => burbuja.remove(), 3000);
}

// === Funciones para enviar mensajes ===
function enviarReaccionServidor(tipoReaccion) {
  const nickname = document.getElementById('nicknameOrigen').value;
  const idCancion = document.getElementById('idCancion').value;

  if (clienteCancion && clienteCancion.connected) {
    const mensaje = {
      nickname: nickname,
      tipoReaccion: tipoReaccion,
      idCancion: idCancion
    };
    clienteCancion.send("/apiCancion/enviarReaccion", {}, JSON.stringify(mensaje));
  } else {
    alert("No estás conectado.");
  }
}

function enviarPausaServidor(enPausa) {
  const nickname = document.getElementById('nicknameOrigen').value;
  const idCancion = document.getElementById('idCancion').value;

  if (clienteCancion && clienteCancion.connected) {
    const mensaje = {
      nickname: nickname,
      idCancion: idCancion,
      enPausa: enPausa
    };
    clienteCancion.send("/apiCancion/enviarPausa", {}, JSON.stringify(mensaje));
  } else {
    alert("No estás conectado.");
  }
}

function enviarInicioServidor() {
  const nickname = document.getElementById('nicknameOrigen').value;
  const idCancion = document.getElementById('idCancion').value;

  if (clienteCancion && clienteCancion.connected) {
    const mensaje = {
      nickname: nickname,
      idCancion: idCancion
    };
    clienteCancion.send("/apiCancion/enviarInicio", {}, JSON.stringify(mensaje));
  } else {
    alert("No estás conectado.");
  }
}
