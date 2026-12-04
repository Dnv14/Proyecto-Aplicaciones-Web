
(() => {
    const API_ORDENES = document.body.dataset.urlOrdenes || "/api/ordenes";

    // Consultamos los pedidos al cargar la página.
    document.addEventListener("DOMContentLoaded", function () {
        cargarHistorial();
    });

    // Obtenemos el token JWT.
    function obtenerToken() {
        return document.body.dataset.token || localStorage.getItem("token") || "";
    }

    // Consultamos el historial mediante la API REST.
    async function cargarHistorial() {

        const mensajeCarga = document.getElementById("mensajeCarga");
        const mensajeError = document.getElementById("mensajeError");
        const historialVacio = document.getElementById("historialVacio");

        mensajeCarga.hidden = false;
        mensajeError.hidden = true;
        historialVacio.hidden = true;

        try {
            if (!obtenerToken()) {
                window.location.href = document.body.dataset.urlLogin || "/login";
                return;
            }

            const respuesta = await fetch(API_ORDENES, {
                method: "GET",
                headers: {
                    "Accept": "application/json",
                    "Authorization": "Bearer " + obtenerToken()
                }
            });

            // Validamos que la sesión siga siendo válida.
            if (respuesta.status === 401 || respuesta.status === 403) {
                window.location.href = document.body.dataset.urlLogin || "/login";
                return;
            }
            if (!respuesta.ok) {
                throw new Error("No se pudo consultar el historial de pedidos.");
            }
            const pedidos = await respuesta.json();
            mostrarPedidos(pedidos);

        } catch (error) {
            mensajeError.textContent = error.message;
            mensajeError.hidden = false;
        } finally {
            mensajeCarga.hidden = true;
        }
    }

    // Mostramos dinámicamente los pedidos.
    function mostrarPedidos(pedidos) {
        const listaPedidos = document.getElementById("listaPedidos");
        const historialVacio = document.getElementById("historialVacio");
        listaPedidos.innerHTML = "";

        if (pedidos.length === 0) {
            historialVacio.hidden = false;
            return;
        }

        historialVacio.hidden = true;
        pedidos.forEach(pedido => {
            const tarjeta = crearTarjetaPedido(pedido);
            listaPedidos.appendChild(tarjeta);
        });
    }

    // Creamos una tarjeta para cada pedido.
    function crearTarjetaPedido(pedido) {

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-pedido";
        tarjeta.innerHTML = `
            <div class="pedido-encabezado">
                <div>
                    <h2 class="pedido-folio"></h2>
                    <p class="pedido-fecha"></p>
                </div>
                <span class="pedido-estado"></span>
            </div>
            <div class="pedido-tabla-container">
                <table class="pedido-tabla">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Cantidad</th>
                            <th>Precio unitario</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>

                    <tbody class="pedido-productos">
                    </tbody>
                </table>
            </div>
            <div class="pedido-total">
                <span>Total del pedido:</span>
                <strong></strong>
            </div>
        `;
        tarjeta.querySelector(".pedido-folio").textContent = "Pedido " + pedido.folioOrden;
        tarjeta.querySelector(".pedido-fecha").textContent = "Fecha: " + formatearFecha(pedido.fecha);
        const estado = tarjeta.querySelector(".pedido-estado");
        estado.textContent = formatearEstado(pedido.estado);
        estado.classList.add(
                "estado-" + pedido.estado.toLowerCase()
        );
        const productos = tarjeta.querySelector(".pedido-productos");
        pedido.productos.forEach(producto => {
            productos.appendChild(crearFilaProducto(producto));
        });
        tarjeta.querySelector(".pedido-total strong").textContent = formatearPrecio(pedido.total);
        return tarjeta;
    }

    // Creamos una fila para cada producto del pedido.
    function crearFilaProducto(producto) {

        const fila = document.createElement("tr");
        const datos = [
            producto.nombre,
            producto.cantidad,
            formatearPrecio(producto.precioUnitario),
            formatearPrecio(producto.subtotal)
        ];

        datos.forEach(dato => {
            const celda = document.createElement("td");
            celda.textContent = dato;
            fila.appendChild(celda);
        });
        return fila;
    }

    // Mostramos el precio en pesos mexicanos.
    function formatearPrecio(precio) {
        return new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN"
        }).format(precio);
    }

    // Convertimos la fecha a día/mes/año.
    function formatearFecha(fecha) {
        const partes = fecha.split("-");
        return partes[2] + "/" + partes[1] + "/" + partes[0];
    }

    // Mostramos el estado de forma más amigable.
    function formatearEstado(estado) {
        const estados = {
            PENDIENTE: "Pendiente",
            PROCESANDO: "Procesando",
            ENVIADO: "Enviado",
            ENTREGADO: "Entregado"
        };
        return estados[estado] || estado;
    }

})();
