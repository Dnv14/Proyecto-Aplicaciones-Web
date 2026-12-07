
(() => {

    const API_PERFIL = document.body.dataset.urlPerfil || "/api/clientes/me";
    let datosOriginales = null;

    // Inicializamos la pantalla.
    document.addEventListener("DOMContentLoaded", function () {
        document.getElementById("formCuenta").addEventListener("submit", guardarCambios);
        document.getElementById("btnCancelar").addEventListener("click", cancelarCambios);
        cargarPerfil();
    });

    // Obtenemos el token JWT.
    function obtenerToken() {
        return sessionStorage.getItem("jwtToken") || "";
    }

    // Realizamos las peticiones a la API REST.
    async function solicitarPerfil(metodo, datos = null) {
        const token = obtenerToken();
        if (!token) {
            window.location.href = document.body.dataset.urlLogin || "/login";
            throw new Error("Se requiere autenticación.");
        }

        const opciones = {
            method: metodo,
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            }
        };
        if (datos !== null) {
            opciones.body = JSON.stringify(datos);
        }
        const respuesta = await fetch(API_PERFIL, opciones);
        if (respuesta.status === 401) {
            window.location.href = document.body.dataset.urlLogin || "/login";
            throw new Error("La sesión ha expirado.");
        }
        if (respuesta.status === 403) {
            throw new Error("No tienes permiso para realizar esta operación.");
        }

        if (!respuesta.ok) {
            const error = await respuesta.json().catch(() => ({}));
            throw new Error(error.message || "No se pudo realizar la operación." );
        }
        return await respuesta.json();
    }

    // Consultamos los datos personales del cliente.
    async function cargarPerfil() {
        const mensajeCarga = document.getElementById("mensajeCarga");
        const formulario = document.getElementById("formCuenta");
        mensajeCarga.hidden = false;
        try {
            const cliente = await solicitarPerfil("GET");
            datosOriginales = cliente;
            llenarFormulario(cliente);
            formulario.hidden = false;
        } catch (error) {
            mostrarError(error.message);
        } finally {
            mensajeCarga.hidden = true;
        }
    }

    // Llenamos los campos del formulario.
    function llenarFormulario(cliente) {
        document.getElementById("nombre").value = cliente.nombre || "";
        document.getElementById("correo").value = cliente.correo || "";
        document.getElementById("telefono").value = cliente.telefono || "";
    }

    // Guardamos los cambios realizados.
    async function guardarCambios(evento) {

        evento.preventDefault();
        const btnGuardar = document.getElementById("btnGuardar");
        const btnCancelar = document.getElementById("btnCancelar");
        limpiarMensajes();

        const datos = {
            nombre: document.getElementById("nombre").value.trim(),
            telefono: document.getElementById("telefono").value.trim()
        };
        if (!datos.nombre) {
            mostrarError("El nombre es obligatorio.");
            return;
        }
        if (datos.telefono !== "" && !/^[0-9]{10,12}$/.test(datos.telefono)) {
            mostrarError("El teléfono debe contener entre 10 y 12 dígitos.");
            return;
        }
        btnGuardar.disabled = true;
        btnCancelar.disabled = true;
        btnGuardar.textContent = "Guardando...";

        try {
            const cliente = await solicitarPerfil("PUT", datos);
            datosOriginales = cliente;
            llenarFormulario(cliente);
            mostrarExito("Tus datos se actualizaron correctamente.");

        } catch (error) {
            mostrarError(error.message);

        } finally {
            btnGuardar.disabled = false;
            btnCancelar.disabled = false;
            btnGuardar.textContent = "Guardar cambios";
        }
    }

    // Restauramos los últimos datos guardados.
    function cancelarCambios() {
        if (datosOriginales !== null) {
            llenarFormulario(datosOriginales);
        }
        limpiarMensajes();
    }

    // Mostramos un mensaje de error.
    function mostrarError(mensaje) {
        const mensajeError = document.getElementById("mensajeError");
        mensajeError.textContent = mensaje;
        mensajeError.hidden = false;
        document.getElementById("mensajeExito").hidden = true;
    }

    // Mostramos un mensaje de confirmación.
    function mostrarExito(mensaje) {
        const mensajeExito = document.getElementById("mensajeExito");
        mensajeExito.textContent = mensaje;
        mensajeExito.hidden = false;
        document.getElementById("mensajeError").hidden = true;
    }

    // Ocultamos los mensajes anteriores.
    function limpiarMensajes() {
        document.getElementById("mensajeError").hidden = true;
        document.getElementById("mensajeExito").hidden = true;
    }

})();
