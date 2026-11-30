package com.example.ProyectoAplicacionesWeb.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.ProyectoAplicacionesWeb.dto.ActualizarCantidadDTO;
import com.example.ProyectoAplicacionesWeb.dto.AgregarProductoCarritoDTO;
import com.example.ProyectoAplicacionesWeb.dto.CarritoDTO;
import com.example.ProyectoAplicacionesWeb.dto.DetalleCarritoDTO;
import com.example.ProyectoAplicacionesWeb.exceptions.ResourceNotFoundException;
import com.example.ProyectoAplicacionesWeb.exceptions.StockInsuficienteException;
import com.example.ProyectoAplicacionesWeb.model.Carrito;
import com.example.ProyectoAplicacionesWeb.model.Cliente;
import com.example.ProyectoAplicacionesWeb.model.DetalleCarrito;
import com.example.ProyectoAplicacionesWeb.model.Producto;
import com.example.ProyectoAplicacionesWeb.model.Usuario;
import com.example.ProyectoAplicacionesWeb.repository.CarritoRepository;
import com.example.ProyectoAplicacionesWeb.repository.DetalleCarritoRepository;
import com.example.ProyectoAplicacionesWeb.repository.ProductoRepository;
import com.example.ProyectoAplicacionesWeb.repository.UsuarioRepository;

@Service 
public class CarritoService {
    
    @Autowired 
    private CarritoRepository carritoRepository;
    @Autowired 
    private DetalleCarritoRepository detalleRepository;
    @Autowired
    private ProductoRepository productoRepository;
    @Autowired
    private UsuarioRepository usuarioRepository;

    public Cliente clienteAutenticado(String correo){
        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        if (!(usuario instanceof Cliente cliente)) {
            throw new IllegalArgumentException("El usuario autenticado no es un cliente");
        }
        return cliente;
    }

    @Transactional 
    public Carrito ObtenerOCrear(Cliente cliente) {
        return carritoRepository.findByCliente_IdUsuario(cliente.getIdUsuario())
                .orElseGet(() -> {
                    Carrito carrito = new Carrito();
                    carrito.setCliente(cliente);
                    carrito.setFechaCreacion(LocalDateTime.now());
                    carrito.setFechaActualizacion(LocalDateTime.now());
                    return carritoRepository.save(carrito);
                });
    }

    @Transactional(readOnly = true)
    public Carrito obtenerCarrito(String correo) {

        Cliente cliente = clienteAutenticado(correo);

        return carritoRepository.findByCliente_IdUsuario(cliente.getIdUsuario())
                .orElseThrow(() -> new ResourceNotFoundException("El cliente no tiene carrito"));
    }

    @Transactional(readOnly = true)
    public CarritoDTO consultar(String correo) {
        Cliente cliente = clienteAutenticado(correo);

        return carritoRepository
                .findByCliente_IdUsuario(cliente.getIdUsuario())
                .map(this::aDTO)
                .orElseGet(() -> new CarritoDTO(
                        null,
                        List.of(),
                        BigDecimal.ZERO
                ));
    }

    @Transactional
    public CarritoDTO agregar(String correo, AgregarProductoCarritoDTO dto) {
        Cliente cliente = clienteAutenticado(correo);
        Carrito carrito = ObtenerOCrear(cliente);

        Producto producto = productoRepository
                .findById(dto.getIdProducto())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Producto no encontrado"
                        )
                );

        if (!Boolean.TRUE.equals(producto.getActivo())) {
            throw new IllegalArgumentException("El producto no está disponible");
        }

        DetalleCarrito detalle = detalleRepository
                .findByCarrito_IdCarritoAndProducto_IdProducto(
                        carrito.getIdCarrito(),
                        producto.getIdProducto()
                )
                .orElseGet(() -> {
                    DetalleCarrito nuevo = new DetalleCarrito();
                    nuevo.setCarrito(carrito);
                    nuevo.setProducto(producto);
                    nuevo.setCantidad(0);
                    return nuevo;
                });

        int cantidad;

        try {
            cantidad = Math.addExact(detalle.getCantidad(), dto.getCantidad());
        } catch (ArithmeticException ex) {
            throw new IllegalArgumentException("La cantidad solicitada es demasiado grande");
        }

        validarStock(producto, cantidad);
        detalle.setCantidad(cantidad);
        detalle.setSubtotalCalculado(
                producto.getPrecio().multiply(
                        BigDecimal.valueOf(cantidad)
                )
        );

        detalleRepository.save(detalle);
        carrito.setFechaActualizacion(LocalDateTime.now());
        return aDTO(carrito);
    }

    @Transactional
    public CarritoDTO actualizar(String correo, Long idProducto, ActualizarCantidadDTO dto) {
        Carrito carrito = obtenerCarrito(correo);

        DetalleCarrito detalle = detalleRepository
                .findByCarrito_IdCarritoAndProducto_IdProducto(carrito.getIdCarrito(), idProducto)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Producto no encontrado en el carrito")
                );

        Producto producto = detalle.getProducto();
        validarStock(producto, dto.getCantidad());
        detalle.setCantidad(dto.getCantidad());

        detalle.setSubtotalCalculado(
                producto.getPrecio().multiply(
                        BigDecimal.valueOf(dto.getCantidad())
                )
        );

        detalleRepository.save(detalle);
        carrito.setFechaActualizacion(LocalDateTime.now());
        return aDTO(carrito);
    }

    @Transactional
    public CarritoDTO eliminar(String correo, Long idProducto) {
        Carrito carrito = obtenerCarrito(correo);
        DetalleCarrito detalle = detalleRepository
                .findByCarrito_IdCarritoAndProducto_IdProducto(carrito.getIdCarrito(), idProducto)
                .orElseThrow(() ->
                        new ResourceNotFoundException( "Producto no encontrado en el carrito")
                );

        detalleRepository.delete(detalle);
        detalleRepository.flush();
        carrito.setFechaActualizacion(LocalDateTime.now());
        return aDTO(carrito);
    }

    private void validarStock(Producto producto, int cantidad) {
        if (!Boolean.TRUE.equals(producto.getActivo())) {
            throw new IllegalArgumentException("El producto no está disponible");
        }

        if (cantidad > producto.getStock()) {
            throw new StockInsuficienteException(
                    "Stock insuficiente de: "+ producto.getNombre()
            );
        }
    }

    private CarritoDTO aDTO(Carrito carrito) {
        List<DetalleCarritoDTO> productos = detalleRepository
                .findByCarrito_IdCarrito(carrito.getIdCarrito())
                .stream()
                .map(detalle -> {
                    Producto producto = detalle.getProducto();
                    BigDecimal subtotal = producto.getPrecio()
                            .multiply(BigDecimal.valueOf(detalle.getCantidad()));

                    return new DetalleCarritoDTO(
                            detalle.getIdDetalleCarrito(),
                            producto.getIdProducto(),
                            producto.getNombre(),
                            producto.getImagen(),
                            detalle.getCantidad(),
                            producto.getPrecio(),
                            subtotal
                    );
                })
                .toList();

        BigDecimal total = productos.stream()
                .map(DetalleCarritoDTO::getSubtotal)
                .reduce(BigDecimal.ZERO,BigDecimal::add);

        return new CarritoDTO(
                carrito.getIdCarrito(),
                productos,
                total
        );
    }
}
