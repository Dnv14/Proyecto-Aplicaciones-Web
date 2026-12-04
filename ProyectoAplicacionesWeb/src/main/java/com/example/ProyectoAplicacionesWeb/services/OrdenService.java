package com.example.ProyectoAplicacionesWeb.services;

import com.example.ProyectoAplicacionesWeb.dto.CrearOrdenDTO;
import com.example.ProyectoAplicacionesWeb.dto.DetalleOrdenDTO;
import com.example.ProyectoAplicacionesWeb.dto.DireccionCheckoutDTO;
import com.example.ProyectoAplicacionesWeb.dto.OrdenDTO;
import com.example.ProyectoAplicacionesWeb.exceptions.ResourceNotFoundException;
import com.example.ProyectoAplicacionesWeb.exceptions.StockInsuficienteException;
import com.example.ProyectoAplicacionesWeb.model.Carrito;
import com.example.ProyectoAplicacionesWeb.model.Cliente;
import com.example.ProyectoAplicacionesWeb.model.DetalleCarrito;
import com.example.ProyectoAplicacionesWeb.model.DetalleOrden;
import com.example.ProyectoAplicacionesWeb.model.Direccion;
import com.example.ProyectoAplicacionesWeb.model.Orden;
import com.example.ProyectoAplicacionesWeb.model.Producto;
import com.example.ProyectoAplicacionesWeb.model.enums.EstadoOrden;
import com.example.ProyectoAplicacionesWeb.repository.DetalleCarritoRepository;
import com.example.ProyectoAplicacionesWeb.repository.DireccionRepository;
import com.example.ProyectoAplicacionesWeb.repository.OrdenRepository;
import com.example.ProyectoAplicacionesWeb.repository.ProductoRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class OrdenService {

    @Autowired
    private OrdenRepository ordenRepository;
    @Autowired
    private CarritoService carritoService;
    @Autowired
    private DetalleCarritoRepository detalleCarritoRepository;
    @Autowired
    private ProductoRepository productoRepository;
    @Autowired
    private DireccionRepository direccionRepository;

    //obtenemos las órdenes que se van a mostrar en el listado
    @Transactional(readOnly = true)
    public List<Orden> obtenerTodasLasOrdenes() { return ordenRepository.findAll(); }

    //validamos los datos de la orden antes de guardarla
    @Transactional 
    public Orden crearOrden(Orden orden) throws IOException {
        //revisamos que se haya recibido una orden
        if(orden == null){
            throw new IllegalArgumentException("La orden no existe.");
        }
        //este método exige que la orden ya tenga un ID
        if(orden.getIdOrden() == null){
            throw new IOException("El ID de la orden es obligatorio.");
        }
        //validamos que la orden tenga una fecha
        if(orden.getFecha() == null){
            throw new IllegalArgumentException("La fecha de la orden es obligatoria.");
        }
        //no permitimos una fecha posterior al día actual
        if(orden.getFecha().isAfter(LocalDate.now())){
            throw new IllegalArgumentException("La fecha de la orden no puede ser mayor a la fecha actual.");
        }
        //revisamos que se haya indicado el total
        if(orden.getTotal() == null){
            throw new IllegalArgumentException("El total de la orden es obligatorio.");
        }
        //comprobamos que el total no sea negativo
        if(orden.getTotal().compareTo(BigDecimal.ZERO) < 0){
            throw new IllegalArgumentException("El total de la orden no puede ser un negativo.");
        }
        //validamos que la orden esté asociada a un cliente
        if(orden.getCliente() == null){
            throw new IllegalArgumentException("La orden debe tener un cliente asociado.");
        }
        //validamos que tenga una dirección asociada
        if(orden.getDireccion() == null){
            throw new IllegalArgumentException("La orden debe tener un direccion asociada.");
        }
        return ordenRepository.save(orden);
    }

    @Transactional(readOnly = true)
    public Optional<Orden> buscarOrdenPorId(Long id) { return ordenRepository.findById(id); }

    @Transactional(readOnly = true)
    public List<OrdenDTO> obtenerHistorialPedidos(String correo) {
        Cliente cliente = carritoService.clienteAutenticado(correo);
        List<Orden> ordenes = ordenRepository.findByCliente_IdUsuarioOrderByFechaDescIdOrdenDesc(cliente.getIdUsuario());
        return ordenes.stream().map(orden -> convertirOrdenDTO(orden)).toList();
    }

    @Transactional
    public OrdenDTO confirmarCompra(String correo, CrearOrdenDTO dto) {

        System.out.println("OrdenService utilizado: " + this);
    System.out.println("CarritoService utilizado: " + carritoService);

        Cliente cliente = carritoService.clienteAutenticado(correo);
        Carrito carrito = carritoService.obtenerCarrito(correo);

        List<DetalleCarrito> items = detalleCarritoRepository
                .findByCarrito_IdCarrito(carrito.getIdCarrito());

        if (items.isEmpty()) {
            throw new IllegalArgumentException("No puedes generar una orden con el carrito vacío");
        }

        DireccionCheckoutDTO datosDireccion = dto.getDireccion();
        Direccion direccion = new Direccion();
        direccion.setCalle(datosDireccion.getCalle());
        direccion.setNumero(datosDireccion.getNumero());
        direccion.setColonia(datosDireccion.getColonia());
        direccion.setCiudad(datosDireccion.getCiudad());
        direccion.setEstado(datosDireccion.getEstado());
        direccion.setCodigoPostal(datosDireccion.getCodigoPostal());
        direccion.setReferencias(datosDireccion.getReferencias());
        direccion.setCliente(cliente);
        direccionRepository.save(direccion);

        Orden orden = new Orden();
        orden.setCliente(cliente);
        orden.setDireccion(direccion);
        orden.setEstado(EstadoOrden.PENDIENTE);
        orden.setFecha(LocalDate.now());

        String folio = "O-" + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 10)
                .toUpperCase();

        orden.setFolioOrden(folio);

        List<DetalleOrden> detalles = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        items.sort(Comparator.comparing(
                item -> item.getProducto().getIdProducto()
        ));

        for (DetalleCarrito item : items) {
            Long idProducto = item.getProducto().getIdProducto();
            Producto producto = productoRepository.findByIdProducto(idProducto);

            if (producto == null) {
                throw new ResourceNotFoundException(
                        "Producto no encontrado: " + idProducto
                );
            };

            int cantidad = item.getCantidad();

            if (!Boolean.TRUE.equals(producto.getActivo())) {
                throw new IllegalArgumentException(
                        "El producto no está disponible: "
                                + producto.getNombre()
                );
            }

            if (cantidad < 1) {
                throw new IllegalArgumentException(
                        "Cantidad inválida en el carrito"
                );
            }

            if (producto.getStock() < cantidad) {
                throw new StockInsuficienteException(
                        "Stock insuficiente para: "
                                + producto.getNombre()
                );
            }

            BigDecimal precio = producto.getPrecio();
            BigDecimal subtotal = precio.multiply(
                    BigDecimal.valueOf(cantidad)
            );

            DetalleOrden detalle = new DetalleOrden();
            detalle.setOrden(orden);
            detalle.setProducto(producto);
            detalle.setCantidad(cantidad);
            detalle.setPrecioUnitario(precio);
            detalle.setSubtotal(subtotal);
            detalles.add(detalle);
            total = total.add(subtotal);

            producto.setStock(
                    producto.getStock() - cantidad
            );

            productoRepository.save(producto);
        }

        orden.setDetalles(detalles);
        orden.setTotal(total);
        Orden ordenGuardada = ordenRepository.saveAndFlush(orden);
        detalleCarritoRepository.deleteByCarrito_IdCarrito(carrito.getIdCarrito());

        List<DetalleOrdenDTO> productos = detalles.stream()
                .map(detalle -> new DetalleOrdenDTO(
                        detalle.getProducto().getIdProducto(),
                        detalle.getProducto().getNombre(),
                        detalle.getCantidad(),
                        detalle.getPrecioUnitario(),
                        detalle.getSubtotal()
                ))
                .toList();

        return new OrdenDTO(
                ordenGuardada.getIdOrden(),
                ordenGuardada.getFolioOrden(),
                ordenGuardada.getEstado(),
                ordenGuardada.getFecha(),
                ordenGuardada.getTotal(),
                productos
        );
    }

    // Convertimos una orden y sus productos en un DTO.
    private OrdenDTO convertirOrdenDTO(Orden orden) {

        List<DetalleOrdenDTO> productos = orden.getDetalles()
                .stream()
                .map(detalle -> new DetalleOrdenDTO(
                        detalle.getProducto().getIdProducto(),
                        detalle.getProducto().getNombre(),
                        detalle.getCantidad(),
                        detalle.getPrecioUnitario(),
                        detalle.getSubtotal()
                ))
                .toList();

        return new OrdenDTO(
                orden.getIdOrden(),
                orden.getFolioOrden(),
                orden.getEstado(),
                orden.getFecha(),
                orden.getTotal(),
                productos
        );
    }

}
