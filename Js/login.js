
    const USERNAME_CORRECTO = "ash.ketchum";
    const PIN_CORRECTO = "1234";

    document.getElementById("loginForm").addEventListener("submit", function(e) {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const pin = document.getElementById("pin").value.trim();

      if (!username) {
        return Swal.fire("Atención", "Ingresa tu nombre de usuario.", "warning");
      }
      if (!/^[0-9]{4}$/.test(pin)) {
        return Swal.fire("Atención", "El PIN debe tener 4 dígitos.", "warning");
      }

      if (username.toLowerCase() === USERNAME_CORRECTO && pin === PIN_CORRECTO) {
  // Guardar datos base del usuario para Acciones
  const usuarioActivo = {
    username: username,
    saldo: 500.00,
    cuenta: "001-234-567"
  };
  localStorage.setItem("usuarioActivo", JSON.stringify(usuarioActivo));
 

  Swal.fire({
    icon: "success",
    title: "Bienvenido",
    text: `Hola, ${username}. Accediendo...`,
    timer: 1200,
    showConfirmButton: false
  }).then(() => window.location.href = "acciones.html");
} else {
  Swal.fire("Error", "Usuario o PIN incorrecto.", "error");
}
     
    });
