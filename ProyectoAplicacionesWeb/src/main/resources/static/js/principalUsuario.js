const API_PRODUCTOS = "/api/productos";
const API_CATEGORIAS = "/api/categorias";

let temporizadorBusqueda;
let ultimaConsulta = 0;

// Se ejecuta cuando termina de cargar la página.
document.addEventListener("DOMContentLoaded", function () {
    cargarCategorias();
    cargarMasVendidos();
    const buscador = document.getElementById("buscador");
    buscador.addEventListener("input", function () {
        clearTimeout(temporizadorBusqueda);
        temporizadorBusqueda = setTimeout(function () {
            buscarProductos();
        }, 300);
    });
});

// Realiza una petición GET al backend.
async function consultarAPI(url) {
    const respuesta = await fetch(url, {
        method: "GET",
        headers: {
            "Accept": "application/json"
        }
    });
    if (!respuesta.ok) {
        throw new Error(
            "Error en la petición: " + respuesta.status
        );
    }
    return await respuesta.json();
}

// Obtiene las categorías desde el backend.
async function cargarCategorias() {
    try {
        const categorias = await consultarAPI(API_CATEGORIAS);
        renderizarCategorias(categorias);

    } catch (error) {
        console.error("Error al cargar categorías:", error);
        mostrarMensaje("No se pudieron cargar las categorías.");

    }
}

// Genera el menú de categorías.
function renderizarCategorias(categorias) {
    const contenedor = document.getElementById("listaCategorias");
    contenedor.replaceChildren();
    agregarEnlaceCategoria(
        contenedor,
        "Todos",
        cargarProductos
    );
    categorias.forEach(function (categoria) {
        agregarEnlaceCategoria(
            contenedor,
            categoria.nombre,
            function () {
                filtrarPorCategoria(
                    categoria.idCategoria,
                    categoria.nombre
                );
            }
        );
    });
}

// Crea un enlace dentro del menú de categorías.
function agregarEnlaceCategoria(contenedor, nombre, accion) {
    const li = document.createElement("li");
    const enlace = document.createElement("a");
    enlace.href = "#";
    enlace.textContent = nombre;
    enlace.addEventListener("click", function (evento) {
        evento.preventDefault();
        clearTimeout(temporizadorBusqueda);
        document.getElementById("buscador").value = "";
        accion();
    });
    li.appendChild(enlace);
    contenedor.appendChild(li);
}

// Consulta los productos activos.
async function cargarProductos() {
    await consultarProductos(
        API_PRODUCTOS,
        "Todos los productos"
    );
}

// Consulta los productos más vendidos.
async function cargarMasVendidos() {
    await consultarProductos(
        API_PRODUCTOS + "?orden=masVendidos",
        "Lo más vendido"
    );
}

// Busca productos por nombre.
async function buscarProductos() {
    const nombre = document.getElementById("buscador")
        .value.trim();
    if (nombre === "") {
        await cargarMasVendidos();
        return;
    }
    const url = API_PRODUCTOS + "?buscar=" + encodeURIComponent(nombre);
    await consultarProductos(
        url,
        "Resultados de búsqueda"
    );
}

// Filtra los productos por categoría.
async function filtrarPorCategoria(idCategoria, nombre) {
    const url = API_PRODUCTOS + "?categoria=" + encodeURIComponent(idCategoria);
    await consultarProductos(url, nombre);
}

// Consulta y muestra los productos solicitados.
async function consultarProductos(url, titulo) {
    const numeroConsulta = ++ultimaConsulta;
    try {
        const productos = await consultarAPI(url);
        // Evita mostrar resultados de consultas anteriores.
        if (numeroConsulta !== ultimaConsulta) {
            return;
        }
        document.getElementById("tituloProductos").textContent = titulo;
        renderizarProductos(productos);
    } catch (error) {
        if (numeroConsulta !== ultimaConsulta) {
            return;
        }
        console.error("Error al consultar productos:", error);
        document.getElementById("contenedorProductos").replaceChildren();
        mostrarMensaje("No se pudieron cargar los productos.");
    }
}

// Genera las tarjetas de productos dinámicamente.
function renderizarProductos(productos) {
    const contenedor = document.getElementById(
        "contenedorProductos"
    );
    contenedor.replaceChildren();
    if (productos.length === 0) {
        const mensaje = document.createElement("p");
        mensaje.textContent = "No se encontraron productos.";
        contenedor.appendChild(mensaje);
        return;
    }
    productos.forEach(function (producto) {
        const tarjeta = crearTarjetaProducto(producto);
        contenedor.appendChild(tarjeta);
    });
}

// Construye una tarjeta utilizando las clases CSS existentes.
function crearTarjetaProducto(producto) {
    const article = document.createElement("article");
    article.className = "product-card";
    // Contenedor de la imagen.
    const cardImage = document.createElement("div");
    cardImage.className = "card-image";
    const imagen = document.createElement("img");
    imagen.src = obtenerRutaImagen(producto.imagen);
    imagen.alt = producto.nombre;
    imagen.addEventListener("error", function () {
        imagen.onerror = null;
        if (!imagen.src.endsWith("/imgs/logo.jpg")) {
            imagen.src = "/imgs/logo.jpg";
        }
    });
    const enlaceImagen = document.createElement("a");
    enlaceImagen.href = document.getElementById("contenedorProductos").dataset.urlProducto + "/" + producto.idProducto;
    enlaceImagen.appendChild(imagen);
    cardImage.appendChild(enlaceImagen);
    // Cuerpo de la tarjeta.
    const cardBody = document.createElement("div");
    cardBody.className = "card-body";
    const nombre = document.createElement("h3");
    nombre.textContent = producto.nombre;
    const precio = document.createElement("p");
    precio.className = "price";
    precio.textContent = formatearPrecio(producto.precio);
    const boton = document.createElement("button");
    boton.className = "btn-agregar";
    boton.type = "button";
    if (producto.stock > 0) {
        boton.textContent = "AGREGAR AL CARRITO";
        boton.addEventListener("click", function () {
            agregarAlCarrito(producto.idProducto);

        });
    } else {
        boton.textContent = "AGOTADO";
        boton.disabled = true;

    }
    cardBody.appendChild(nombre);
    cardBody.appendChild(precio);
    cardBody.appendChild(boton);
    article.appendChild(cardImage);
    article.appendChild(cardBody);
    return article;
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

// Formatea el precio en pesos mexicanos.
function formatearPrecio(precio) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(precio) + " MXN";
}

// Función pendiente de conectar con el backend del carrito.
function agregarAlCarrito(idProducto) {
    console.log("Producto seleccionado:", idProducto);
    mostrarMensaje(
        "La funcionalidad del carrito sigue en desarrollo."
    );
}

// Muestra un mensaje al usuario.
function mostrarMensaje(mensaje) {
    alert(mensaje);
}

// Redirige a la pantalla de detalles del producto.
function verProducto(idProducto) {
    window.location.href = document.getElementById("contenedorProductos").dataset.urlProducto + "/" + idProducto;
}
