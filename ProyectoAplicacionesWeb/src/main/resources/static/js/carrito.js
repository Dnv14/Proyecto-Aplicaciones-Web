(() => {
    const API_CARRITO = document.body.dataset.urlCarrito || "/api/carrito";

    let carritoActual = null;
    let procesando = false;

// Se ejecuta al cargar la página.
    document.addEventListener("DOMContentLoaded", function () {
        const btnPago = document.getElementById("btnPago");
        if (!btnPago) {
            return;
        }
        // Evita ir al checkout si el carrito está vacío.
        btnPago.addEventListener("click", function (evento) {
            if (!carritoActual || !carritoActual.productos || carritoActual.productos.length === 0) {
                evento.preventDefault();
            }
        });
        cargarCarrito();
    });

// Obtiene el token JWT desde el body (Thymeleaf) o localStorage.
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

// Realiza una petición a la API del carrito y devuelve el carrito actualizado.
    async function solicitarCarrito(url, opciones) {
        const respuesta = await fetch(url, opciones);
        if (respuesta.status === 401 || respuesta.status === 403) {
            window.location.href = document.body.dataset.urlLogin || "/login";
            throw new Error("Tu sesión expiró. Inicia sesión de nuevo.");
        }
        if (!respuesta.ok) {
            throw new Error(await obtenerMensajeError(respuesta));
        }
        return await respuesta.json();
    }

// Comparte la operación de agregar con el catálogo y el detalle del producto.
    window.agregarProductoAlCarrito = async function (idProducto, cantidad, boton) {
        if (boton && boton.disabled) {
            return;
        }
        if (!obtenerToken()) {
            window.location.href = document.body.dataset.urlLogin || "/login";
            return;
        }
        const textoOriginal = boton ? boton.textContent : "";
        if (boton) {
            boton.disabled = true;
            boton.textContent = "Agregando...";
        }
        try {
            await solicitarCarrito(API_CARRITO + "/items", {
                method: "POST",
                headers: obtenerEncabezados(true),
                body: JSON.stringify({idProducto: idProducto, cantidad: cantidad})
            });
        } catch (error) {
            alert(error.message);
            return;
        } finally {
            if (boton) {
                boton.disabled = false;
                boton.textContent = textoOriginal;
            }
        }
        const modal = document.getElementById("modalProductoAgregado");
        if (modal && !modal.open) {
            modal.showModal();
        }
    };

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

// Consulta el carrito del cliente mediante la API REST.
    async function cargarCarrito() {
        if (!obtenerToken()) {
            window.location.href = document.body.dataset.urlLogin || "/login";
            return;
        }

        try {
            carritoActual = await solicitarCarrito(API_CARRITO, {
                method: "GET",
                headers: obtenerEncabezados(false)
            });
            mostrarCarrito(carritoActual);
        } catch (error) {
            console.error("Error al cargar carrito:", error);
            document.getElementById("listaProductos").replaceChildren();
            mostrarError("No se pudo cargar el carrito. Intenta recargar la página.");
        }
    }

// Muestra los productos del carrito y actualiza el resumen.
    function mostrarCarrito(carrito) {
        const lista = document.getElementById("listaProductos");
        const productos = carrito.productos || [];
        lista.replaceChildren();
        ocultarError();
        document.getElementById("carritoVacio").hidden = productos.length > 0;
        productos.forEach(function (producto) {
            lista.appendChild(crearProductoCarrito(producto));
        });
        actualizarResumen(carrito);
    }

// Construye un producto del carrito utilizando las clases CSS existentes.
    function crearProductoCarrito(producto) {
        const article = document.createElement("article");
        article.className = "producto-carrito";

        // Imagen del producto.
        const imagen = document.createElement("img");
        imagen.className = "producto-imagen";
        imagen.src = obtenerRutaImagen(producto.imagen);
        imagen.alt = producto.nombre;
        imagen.addEventListener("error", function () {
            imagen.src = "/imgs/logo.jpg";
        }, {once: true});

        // Nombre, precio y control de cantidad.
        const info = document.createElement("div");
        info.className = "producto-info";

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const precio = document.createElement("p");
        precio.className = "producto-precio";
        precio.textContent = formatearPrecio(producto.precioUnitario);

        const cantidad = document.createElement("div");
        cantidad.className = "producto-cantidad";

        const btnDisminuir = document.createElement("button");
        btnDisminuir.type = "button";
        btnDisminuir.textContent = "-";
        btnDisminuir.setAttribute("aria-label", "Disminuir cantidad");
        btnDisminuir.disabled = producto.cantidad <= 1;
        btnDisminuir.addEventListener("click", function () {
            cambiarCantidad(producto, producto.cantidad - 1);
        });

        const valorCantidad = document.createElement("span");
        valorCantidad.textContent = producto.cantidad;

        const btnAumentar = document.createElement("button");
        btnAumentar.type = "button";
        btnAumentar.textContent = "+";
        btnAumentar.setAttribute("aria-label", "Aumentar cantidad");
        btnAumentar.addEventListener("click", function () {
            cambiarCantidad(producto, producto.cantidad + 1);
        });

        cantidad.appendChild(btnDisminuir);
        cantidad.appendChild(valorCantidad);
        cantidad.appendChild(btnAumentar);

        info.appendChild(nombre);
        info.appendChild(precio);
        info.appendChild(cantidad);

        // Botón de eliminar y subtotal.
        const columnaSubtotal = document.createElement("div");
        columnaSubtotal.className = "producto-subtotal";

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "btn-eliminar";
        btnEliminar.setAttribute("aria-label", "Eliminar " + producto.nombre);

        const signo = document.createElement("span");
        signo.className = "signo-menos";
        signo.textContent = "−";
        btnEliminar.appendChild(signo);
        btnEliminar.addEventListener("click", function () {
            eliminarProducto(producto);
        });

        const subtotalInfo = document.createElement("div");
        subtotalInfo.className = "subtotal-info";

        const etiqueta = document.createElement("span");
        etiqueta.textContent = "Subtotal";

        const subtotal = document.createElement("strong");
        subtotal.textContent = formatearPrecio(producto.subtotal);

        subtotalInfo.appendChild(etiqueta);
        subtotalInfo.appendChild(subtotal);

        columnaSubtotal.appendChild(btnEliminar);
        columnaSubtotal.appendChild(subtotalInfo);

        article.appendChild(imagen);
        article.appendChild(info);
        article.appendChild(columnaSubtotal);

        return article;
    }

// Actualiza el resumen del pedido y el botón de pago.
    function actualizarResumen(carrito) {
        const productos = carrito.productos || [];
        const piezas = productos.reduce(function (suma, producto) {
            return suma + producto.cantidad;
        }, 0);
        const texto = piezas === 1 ? " producto)" : " productos)";
        document.getElementById("resumenCantidad").textContent = "Subtotal (" + piezas + texto;
        document.getElementById("resumenSubtotal").textContent = formatearPrecio(carrito.total);
        document.getElementById("resumenTotal").textContent = formatearPrecio(carrito.total);

        const btnPago = document.getElementById("btnPago");
        const hayProductos = productos.length > 0;
        btnPago.classList.toggle("deshabilitado", !hayProductos);
        btnPago.setAttribute("aria-disabled", String(!hayProductos));
    }

    async function cambiarCantidad(producto, nuevaCantidad) {
        if (procesando || nuevaCantidad < 1) {
            return;
        }
        await ejecutarOperacion(
            API_CARRITO + "/items/" + encodeURIComponent(producto.idProducto),
            {
                method: "PATCH",
                headers: obtenerEncabezados(true),
                body: JSON.stringify({cantidad: nuevaCantidad})
            }
        );
    }

    async function eliminarProducto(producto) {
        if (procesando) {
            return;
        }
        await ejecutarOperacion(
            API_CARRITO + "/items/" + encodeURIComponent(producto.idProducto),
            {
                method: "DELETE",
                headers: obtenerEncabezados(false)
            }
        );
    }

// Ejecuta una operación sobre el carrito y muestra el resultado.
    async function ejecutarOperacion(url, opciones) {
        const lista = document.getElementById("listaProductos");
        procesando = true;
        lista.classList.add("procesando");
        try {
            carritoActual = await solicitarCarrito(url, opciones);
            mostrarCarrito(carritoActual);
        } catch (error) {
            console.error("Error al actualizar carrito:", error);
            mostrarError(error.message);
        } finally {
            procesando = false;
            lista.classList.remove("procesando");
        }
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
    }

// Oculta el mensaje de error.
    function ocultarError() {
        const mensajeError = document.getElementById("mensajeError");
        mensajeError.textContent = "";
        mensajeError.hidden = true;
    }
})();
