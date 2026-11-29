const API_PRODUCTOS = "/api/productos";
let productoActual = null;

// Se ejecuta al cargar la página.
document.addEventListener("DOMContentLoaded", function () {
    const idProducto = document.body.dataset.idProducto;
    if (!idProducto || !/^\d+$/.test(idProducto)) {
        mostrarError("No se seleccionó ningún producto.");
        return;
    }

    cargarProducto(idProducto);
});

// Consulta el producto seleccionado mediante la API REST.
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
            throw new Error(
                "Error al consultar producto: " + respuesta.status
            );
        }
        productoActual = await respuesta.json();
        mostrarProducto(productoActual);
    } catch (error) {
        console.error("Error al cargar producto:", error);
        mostrarError("No se pudo cargar el producto.");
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

// Función pendiente de conectar con la API del carrito.
function agregarAlCarrito() {
    if (!productoActual || productoActual.stock <= 0) {
        return;
    }
    validarCantidad();
    const cantidad = Number(
        document.getElementById("cantidad").value
    );
    const datos = {
        idProducto: productoActual.idProducto,
        cantidad: cantidad
    };
    console.log("Datos para agregar al carrito:", datos);
    alert("La funcionalidad del carrito sigue en desarrollo.");
}   

// Muestra un mensaje de error.
function mostrarError(mensaje) {
    document.getElementById("contenidoProducto").style.display = "none";
    const mensajeError = document.getElementById("mensajeError");
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
}