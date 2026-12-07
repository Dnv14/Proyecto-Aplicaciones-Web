const API_CARRITO = "/api/carrito";
const API_ORDENES = "/api/ordenes";
const API_PERFIL = document.body.dataset.urlPerfil || "/api/clientes/me";

let carritoActual = null;
let enviando = false;
let perfilCargado = false;

// Se ejecuta al cargar la página.
document.addEventListener("DOMContentLoaded", async function () {
    document.getElementById("form-checkout").addEventListener("submit", enviarOrden);
    await cargarPerfil();
    await cargarResumen();
});

// Genera los encabezados que necesita la API protegida con JWT.
function obtenerEncabezados(conCuerpo) {
    const encabezados = {
        "Accept": "application/json",
        "Authorization": "Bearer " + (sessionStorage.getItem("jwtToken") || ""),
    };
    if (conCuerpo) {
        encabezados["Content-Type"] = "application/json";
    }
    return encabezados;
}

// Realiza una petición a la API y devuelve la respuesta en JSON.
async function solicitarAPI(url, opciones) {
    const respuesta = await fetch(url, opciones);
    if (respuesta.status === 401 || respuesta.status === 403) {
        window.location.href = "/login";
        throw new Error("Tu sesión expiró. Inicia sesión de nuevo.");
    }
    if (!respuesta.ok) {
        const error = new Error(await obtenerMensajeError(respuesta));
        error.status = respuesta.status;
        throw error;
    }
    return await respuesta.json();
}

// Obtiene el mensaje de error que envía el backend.
async function obtenerMensajeError(respuesta) {
    try {
        const error = await respuesta.json();
        if (error.detalles && error.detalles.length > 0) {
            // Los detalles vienen como "campo: mensaje", se muestra solo el mensaje.
            return error.detalles.map(function (detalle) {
                return detalle.substring(detalle.indexOf(":") + 1).trim();
            }).join(". ");
        }
        if (error.message) {
            return error.message;
        }
    } catch (e) {
        // La respuesta no tenía cuerpo JSON.
    }
    return "No se pudo completar la operación.";
}

// Consulta los datos personales del cliente autenticado.
async function cargarPerfil() {
    const mensajePerfil = document.getElementById("mensajePerfil");
    try {
        const cliente = await solicitarAPI(API_PERFIL, {
            method: "GET",
            headers: obtenerEncabezados(false)
        });
        document.getElementById("nombre").value = cliente.nombre || "";
        document.getElementById("correo").value = cliente.correo || "";
        document.getElementById("telefono").value = cliente.telefono || "";
        perfilCargado = true;
        if (!cliente.telefono) {
            mensajePerfil.textContent = "No tienes un teléfono registrado. Puedes agregarlo desde Mi cuenta.";
        } else {
            mensajePerfil.textContent = "Tus datos personales se cargaron automáticamente.";
        }
    } catch (error) {
        perfilCargado = false;
        console.error("Error al cargar el perfil:", error);
        mensajePerfil.textContent = "No se pudieron cargar tus datos personales. Recarga la página.";
    }
}

// Consulta el carrito para mostrar el resumen del pedido.
async function cargarResumen() {
    try {
        carritoActual = await solicitarAPI(API_CARRITO, {
            method: "GET",
            headers: obtenerEncabezados(false)
        });
        mostrarResumen(carritoActual);
    } catch (error) {
        console.error("Error al cargar resumen:", error);
        document.getElementById("resumenProductos").replaceChildren();
        mostrarError("No se pudo cargar el resumen del pedido. Intenta recargar la página.");
    }
}

// Muestra los productos y el total del pedido.
function mostrarResumen(carrito) {
    const contenedor = document.getElementById("resumenProductos");
    const productos = carrito.productos || [];
    contenedor.replaceChildren();
    document.getElementById("totalCheckout").textContent = formatearPrecio(carrito.total);
    document.getElementById("checkoutVacio").hidden = productos.length > 0;
    document.getElementById("btnPagar").disabled = productos.length === 0 || !perfilCargado;
    productos.forEach(function (producto) {
        contenedor.appendChild(crearProductoResumen(producto));
    });
}

// Construye una fila del resumen utilizando las clases CSS existentes.
function crearProductoResumen(producto) {
    const fila = document.createElement("div");
    fila.className = "checkout-producto";
    const nombre = document.createElement("span");
    nombre.textContent = producto.nombre;
    const cantidad = document.createElement("span");
    cantidad.textContent = "Cantidad: " + producto.cantidad;
    const subtotal = document.createElement("span");
    subtotal.textContent = formatearPrecio(producto.subtotal);
    fila.appendChild(nombre);
    fila.appendChild(cantidad);
    fila.appendChild(subtotal);
    return fila;
}

// Obtiene el valor de un campo sin espacios al inicio ni al final.
function obtenerValor(id) {
    return document.getElementById(id).value.trim();
}

// Envía los datos del formulario para generar la orden.
async function enviarOrden(evento) {
    evento.preventDefault();
    if (enviando || !perfilCargado || !carritoActual || carritoActual.productos.length === 0) {
        return;
    }
    const datos = {
        direccion: {
            calle: obtenerValor("calle"),
            numero: obtenerValor("numero"),
            colonia: obtenerValor("colonia"),
            ciudad: obtenerValor("ciudad"),
            estado: obtenerValor("estado"),
            codigoPostal: obtenerValor("codigo-postal"),
            referencias: obtenerValor("referencias") || null
        }
    };
    const btnPagar = document.getElementById("btnPagar");
    enviando = true;
    btnPagar.disabled = true;
    btnPagar.textContent = "Procesando...";
    ocultarError();
    try {
        const orden = await solicitarAPI(API_ORDENES, {
            method: "POST",
            headers: obtenerEncabezados(true),
            body: JSON.stringify(datos)
        });
        mostrarConfirmacion(orden);
    } catch (error) {
        console.error("Error al crear la orden:", error);
        let mensaje = error.message;
        // Si no alcanza el stock, el cliente debe ajustar su carrito.
        if (error.status === 409) {
            mensaje += ". Regresa al carrito para ajustar la cantidad.";
        }
        mostrarError(mensaje);
        btnPagar.disabled = false;
        btnPagar.textContent = "Pagar";
    } finally {
        enviando = false;
    }
}

// Muestra la confirmación de la orden en lugar del formulario.
function mostrarConfirmacion(orden) {
    document.getElementById("seccionFormulario").hidden = true;
    document.getElementById("seccionResumen").hidden = true;
    document.getElementById("confirmacionFolio").textContent = orden.folioOrden;
    document.getElementById("confirmacionTotal").textContent = formatearPrecio(orden.total);
    document.getElementById("seccionConfirmacion").hidden = false;
    window.scrollTo(0, 0);
}

// Formatea los precios en pesos mexicanos.
function formatearPrecio(precio) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(precio) + " MXN";
}

// Muestra un mensaje de error.
function mostrarError(mensaje) {
    const mensajeError = document.getElementById("mensajeError");
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
    mensajeError.scrollIntoView({ behavior: "smooth", block: "center" });
}

// Oculta el mensaje de error.
function ocultarError() {
    const mensajeError = document.getElementById("mensajeError");
    mensajeError.textContent = "";
    mensajeError.hidden = true;
}