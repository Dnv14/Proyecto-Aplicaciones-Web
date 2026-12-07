(() => {
    const parametros = new URLSearchParams(window.location.search);
    const formulario = document.querySelector(".auth-form");
    const boton = formulario.querySelector("button");
    const mensaje = document.querySelector("#mensajeApi");
    const esLogin = formulario.id === "login";
    if(!esLogin && !parametros.has("api"))return;
    const enlace = document.querySelector("[data-auth-link]");
    const destino = new URL(enlace.href);

    if(parametros.has("api")){
        destino.searchParams.set("api", "1");
        enlace.href = destino.href;
    }


    if (esLogin && parametros.has("cuentaCreada")) {
        mostrarMensaje("Cuenta registrada. Ya puedes iniciar sesión.");
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (boton.disabled) return;

        boton.disabled = true;
        mensaje.hidden = true;

        try {
            const valores = new FormData(formulario);
            let respuesta;

            if (esLogin) {

                // Inicio de sesión para clientes y administradores
                respuesta = await fetch(formulario.action, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "Accept": "application/json"
                    },
                    credentials: "same-origin",
                    body: new URLSearchParams(valores)
                });

                //Validamos si las credenciales son incorrectas
                if (respuesta.redirected &&
                    new URL(respuesta.url).searchParams.has("error")) {
                    throw new Error("Correo o contraseña incorrectos.");
                }

                if (!respuesta.ok) {
                    throw new Error("No se pudo iniciar sesión.");
                }

                if (!respuesta.headers.get("Content-Type")?.includes("application/json")) {
                    throw new Error("El servidor no devolvió la respuesta esperada.");
                }

            } else {
                //Registro de clientes mediante la API REST
                const campos = ["nombre", "correo", "confirmarCorreo", "contrasenia", "confirmarContrasenia"];
                const datos = Object.fromEntries(campos.map(campo => [campo, valores.get(campo)]));
                respuesta = await fetch(new URL("api/clientes", formulario.action), {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify(datos)
                });
            }
            const resultado = await respuesta.json();
            if (!respuesta.ok) {
                throw new Error(resultado.detalles?.join(". ") || resultado.message || "La solicitud falló.");
            }
            if (esLogin) {
                //omprobamos el rol del usuario
                if (resultado.rol === "CLIENTE") {
                    if (typeof resultado.token !== "string" || !resultado.token) {
                        throw new Error("No se recibió el token de sesión.");
                    }
                    //Almacenamos el JWT en el navegador
                    sessionStorage.setItem("jwtToken", resultado.token);
                } else if (resultado.rol === "ADMIN") {
                    //El administrador utiliza sesión HTTP
                    sessionStorage.removeItem("jwtToken");
                } else {
                    throw new Error("Rol de usuario no reconocido.");
                }
                //Redirigimos al usuario según su rol
                window.location.replace(resultado.destino);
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
