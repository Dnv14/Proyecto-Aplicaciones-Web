const API_PRODUCTOS = "/api/productos";
const API_CARRITO = "/api/carrito";

let productoActual = null;
let agregando = false;

// Se ejecuta al cargar la página.
document.addEventListener("DOMContentLoaded", function () {
    const idProducto = document.body.dataset.idProducto;
    if (!idProducto || !/^\d+$/.test(idProducto)) {
        mostrarErrorFatal("No se seleccionó ningún producto.");
        return;
    }

    cargarProducto(idProducto);
});

// Obtiene el token JWT guardado en el body (Thymeleaf) o en localStorage.
function obtenerToken() {
    return document.body.dataset.token || localStorage.getItem("token") || "";
}

// Genera los encabezados que necesita la API protegida con JWT.
function obtenerEncabezados(conCuerpo) {
    const encabezados = {
        "Accept": "application/json",
        "Authorization": "Bearer " + obtenerToken()
    };
    if (conCuerpo) {
        encabezados["Content-Type"] = "application/json";
    }
    return encabezados;
}

// Obtiene el mensaje de error que envía el backend.
async function obtenerMensajeError(respuesta) {
    try {
        const error = await respuesta.json();
        if (error.detalles && error.detalles.length > 0) {
            return error.detalles.join(". ");
        }
        if (error.message) {
            return error.message;
        }
    } catch (e) {
        // La respuesta no tenía cuerpo JSON.
    }
    return "No se pudo completar la operación.";
}

// Consulta el producto seleccionado mediante la API pública REST.
async function cargarProducto(idProducto) {
    try {
        const respuesta = await fetch(
            API_PRODUCTOS + "/" + encodeURIComponent(idProducto),
            {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            }
        );
        if (!respuesta.ok) {
            throw new Error("Error al consultar producto: " + respuesta.status);
        }
        productoActual = await respuesta.json();
        mostrarProducto(productoActual);
    } catch (error) {
        console.error("Error al cargar producto:", error);
        mostrarErrorFatal("No se pudo cargar el producto.");
    }
}

// Muestra los datos del producto en el HTML.
function mostrarProducto(producto) {
    document.title = "Sport Shop - " + producto.nombre;
    document.getElementById("nombreProducto").textContent = producto.nombre;
    document.getElementById("categoriaProducto").textContent = producto.categoria;
    document.getElementById("descripcionProducto").textContent = producto.descripcion;
    document.getElementById("precioProducto").textContent = formatearPrecio(producto.precio);
    document.getElementById("stockProducto").textContent = "Stock disponible: " + producto.stock;
    cargarImagenes(producto);
    configurarStock(producto.stock);
    actualizarSubtotal();
}

// Carga la imagen principal y la miniatura.
function cargarImagenes(producto) {
    const ruta = obtenerRutaImagen(producto.imagen);
    const imagenPrincipal = document.getElementById("imagenProducto");
    const miniatura = document.getElementById("miniaturaProducto");
    imagenPrincipal.onerror = function () {
        this.onerror = null;
        this.src = "/imgs/logo.jpg";
    };
    miniatura.onerror = function () {
        this.onerror = null;
        this.src = "/imgs/logo.jpg";
    };
    imagenPrincipal.alt = producto.nombre;
    miniatura.alt = producto.nombre;
    imagenPrincipal.src = ruta;
    miniatura.src = ruta;
}

// Obtiene la ruta de la imagen del producto.
function obtenerRutaImagen(imagen) {
    if (!imagen) {
        return "/imgs/logo.jpg";
    }
    if (imagen.startsWith("/")) {
        return imagen;
    }
    return "/uploads/productos/" + imagen;
}

// Configura los controles según el stock disponible.
function configurarStock(stock) {
    const cantidad = document.getElementById("cantidad");
    const estadoStock = document.getElementById("estadoStock");
    const btnAumentar = document.getElementById("btnAumentar");
    const btnDisminuir = document.getElementById("btnDisminuir");
    const btnAgregar = document.getElementById("btnAgregarCarrito");

    if (stock > 0) {
        estadoStock.textContent = "En existencia";
        cantidad.min = 1;
        cantidad.max = stock;
        cantidad.value = 1;
        cantidad.disabled = false;
        btnAumentar.disabled = stock <= 1;
        btnDisminuir.disabled = true;
        btnAgregar.disabled = false;
        btnAgregar.textContent = "Agregar al carrito";
    } else {
        estadoStock.textContent = "Agotado";
        cantidad.min = 0;
        cantidad.max = 0;
        cantidad.value = 0;
        cantidad.disabled = true;
        btnAumentar.disabled = true;
        btnDisminuir.disabled = true;
        btnAgregar.disabled = true;
        btnAgregar.textContent = "Producto agotado";
    }
}

// Aumenta la cantidad seleccionada.
function aumentarCantidad() {
    if (!productoActual || productoActual.stock <= 0) {
        return;
    }
    validarCantidad();
    const input = document.getElementById("cantidad");
    const cantidad = Number(input.value);
    if (cantidad < productoActual.stock) {
        input.value = cantidad + 1;
    }
    actualizarSubtotal();
}

// Disminuye la cantidad seleccionada.
function disminuirCantidad() {
    if (!productoActual || productoActual.stock <= 0) {
        return;
    }
    validarCantidad();
    const input = document.getElementById("cantidad");
    const cantidad = Number(input.value);
    if (cantidad > 1) {
        input.value = cantidad - 1;
    }
    actualizarSubtotal();
}

// Valida la cantidad ingresada manualmente.
function validarCantidad() {
    if (!productoActual) {
        return;
    }
    const input = document.getElementById("cantidad");
    if (productoActual.stock <= 0) {
        input.value = 0;
        actualizarSubtotal();
        return;
    }
    let cantidad = Math.trunc(Number(input.value));
    if (!Number.isFinite(cantidad) || cantidad < 1) {
        cantidad = 1;
    }
    if (cantidad > productoActual.stock) {
        cantidad = productoActual.stock;
    }
    input.value = cantidad;
    actualizarSubtotal();
}

// Calcula el subtotal y actualiza los botones.
function actualizarSubtotal() {
    if (!productoActual) {
        return;
    }
    const cantidad = Number(document.getElementById("cantidad").value);
    const subtotal = Number(productoActual.precio) * cantidad;
    document.getElementById("subtotalProducto").textContent = formatearPrecio(subtotal);
    document.getElementById("btnDisminuir").disabled = cantidad <= 1;
    document.getElementById("btnAumentar").disabled = cantidad >= productoActual.stock;
}

// Formatea los precios en pesos mexicanos.
function formatearPrecio(precio) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(precio) + " MXN";
}

// Envía el producto y la cantidad a la API protegida del carrito.
async function agregarAlCarrito() {
    if (agregando || !productoActual || productoActual.stock <= 0) {
        return;
    }

    if (!obtenerToken()) {
        window.location.href = "/login";
        return;
    }

    validarCantidad();
    ocultarError();

    const cantidad = Number(document.getElementById("cantidad").value);
    const btnAgregar = document.getElementById("btnAgregarCarrito");
    const datos = {
        idProducto: productoActual.idProducto,
        cantidad: cantidad
    };

    agregando = true;
    btnAgregar.disabled = true;
    btnAgregar.textContent = "Agregando...";

    try {
        const respuesta = await fetch(API_CARRITO + "/items", {
            method: "POST",
            headers: obtenerEncabezados(true),
            body: JSON.stringify(datos)
        });

        if (respuesta.status === 401 || respuesta.status === 403) {
            window.location.href = "/login";
            return;
        }

        if (!respuesta.ok) {
            throw new Error(await obtenerMensajeError(respuesta));
        }

        btnAgregar.textContent = "¡Agregado al carrito!";
        // Si prefieres mandar directo a la vista del carrito al agregar, descomenta la siguiente línea:
        // window.location.href = "/carrito";
        setTimeout(function () {
            if (productoActual && productoActual.stock > 0) {
                btnAgregar.disabled = false;
                btnAgregar.textContent = "Agregar al carrito";
            }
        }, 1500);
    } catch (error) {
        console.error("Error al agregar al carrito:", error);
        mostrarErrorOperacion(error.message);
        btnAgregar.disabled = false;
        btnAgregar.textContent = "Agregar al carrito";
    } finally {
        agregando = false;
    }
}

// Muestra un error sin ocultar la tarjeta del producto (ej. stock insuficiente).
function mostrarErrorOperacion(mensaje) {
    const mensajeError = document.getElementById("mensajeError");
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
}

// Oculta el mensaje de error.
function ocultarError() {
    const mensajeError = document.getElementById("mensajeError");
    mensajeError.textContent = "";
    mensajeError.hidden = true;
}

// Muestra un error crítico cuando no existe o no carga el producto.
function mostrarErrorFatal(mensaje) {
    document.getElementById("contenidoProducto").style.display = "none";
    mostrarErrorOperacion(mensaje);
}
