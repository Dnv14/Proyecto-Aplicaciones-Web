(() => {
    const parametros = new URLSearchParams(window.location.search);
    if (!parametros.has("api")) return;

    const formulario = document.querySelector(".auth-form");
    const boton = formulario.querySelector("button");
    const mensaje = document.querySelector("#mensajeApi");
    const esLogin = formulario.id === "login";
    const enlace = document.querySelector("[data-auth-link]");
    const destino = new URL(enlace.href);
    destino.searchParams.set("api", "1");
    enlace.href = destino.href;

    if (esLogin && parametros.has("cuentaCreada")) {
        mostrarMensaje("Cuenta registrada. Ya puedes iniciar sesión.");
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (boton.disabled) return;

        boton.disabled = true;
        mensaje.hidden = true;

        try {
            const campos = esLogin
                ? ["correo", "contrasenia"]
                : ["nombre", "correo", "confirmarCorreo", "contrasenia", "confirmarContrasenia"];
            const valores = new FormData(formulario);
            const datos = Object.fromEntries(campos.map(campo => [campo, valores.get(campo)]));
            const ruta = esLogin ? "api/auth/login" : "api/clientes";
            const respuesta = await fetch(new URL(ruta, formulario.action), {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();
            if (!respuesta.ok) {
                throw new Error(resultado.detalles?.join(". ") || resultado.message || "La solicitud falló.");
            }

            if (esLogin) {
                if (typeof resultado.token !== "string" || !resultado.token) {
                    throw new Error("La API no devolvió el token de sesión.");
                }
                sessionStorage.setItem("jwtToken", resultado.token);
                formulario.reset();
                mostrarMensaje("Sesión iniciada.");
            } else {
                destino.searchParams.set("cuentaCreada", "1");
                window.location.replace(destino.href);
            }
        } catch (error) {
            mostrarMensaje(error instanceof TypeError
                ? "No se pudo conectar con Sport Shop. Comprueba que Spring esté en ejecución."
                : error.message);
        } finally {
            boton.disabled = false;
        }
    });

    function mostrarMensaje(texto) {
        mensaje.textContent = texto;
        mensaje.hidden = false;
    }
})();
