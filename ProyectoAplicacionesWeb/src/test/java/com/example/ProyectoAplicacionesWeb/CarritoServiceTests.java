package com.example.ProyectoAplicacionesWeb;

import java.math.BigDecimal;

import com.example.ProyectoAplicacionesWeb.dto.ActualizarCantidadDTO;
import com.example.ProyectoAplicacionesWeb.dto.AgregarProductoCarritoDTO;
import com.example.ProyectoAplicacionesWeb.dto.DetalleCarritoDTO;
import com.example.ProyectoAplicacionesWeb.model.Categoria;
import com.example.ProyectoAplicacionesWeb.model.Cliente;
import com.example.ProyectoAplicacionesWeb.model.Producto;
import com.example.ProyectoAplicacionesWeb.repository.CategoriaRepository;
import com.example.ProyectoAplicacionesWeb.repository.ProductoRepository;
import com.example.ProyectoAplicacionesWeb.repository.UsuarioRepository;
import com.example.ProyectoAplicacionesWeb.services.CarritoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:prueba-carrito",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "jwt.secret=clave-exclusiva-de-pruebas-del-carrito"
})
@DirtiesContext
class CarritoServiceTests {

    @Autowired
    private CarritoService carritoService;
    @Autowired
    private UsuarioRepository usuarioRepository;
    @Autowired
    private CategoriaRepository categoriaRepository;
    @Autowired
    private ProductoRepository productoRepository;

    @Test
    void permiteEliminarDosProductosYActualizarElRestanteEntreEliminaciones() {
        Cliente cliente = new Cliente();
        cliente.setNombre("Cliente de prueba");
        cliente.setCorreo("carrito@example.com");
        cliente.setContrasenia("prueba");
        String correo = usuarioRepository.save(cliente).getCorreo();

        Categoria categoria = new Categoria();
        categoria.setNombre("Deportes");
        categoria = categoriaRepository.save(categoria);
        Long primerProducto = crearProducto("Balon", categoria);
        Long segundoProducto = crearProducto("Raqueta", categoria);

        AgregarProductoCarritoDTO agregar = new AgregarProductoCarritoDTO();
        agregar.setCantidad(1);
        agregar.setIdProducto(primerProducto);
        carritoService.agregar(correo, agregar);
        agregar.setIdProducto(segundoProducto);
        carritoService.agregar(correo, agregar);

        assertThat(carritoService.eliminar(correo, primerProducto).getProductos())
                .extracting(DetalleCarritoDTO::getIdProducto)
                .containsExactly(segundoProducto);

        ActualizarCantidadDTO actualizar = new ActualizarCantidadDTO();
        actualizar.setCantidad(2);
        assertThat(carritoService.actualizar(correo, segundoProducto, actualizar).getProductos())
                .extracting(DetalleCarritoDTO::getCantidad)
                .containsExactly(2);

        assertThat(carritoService.eliminar(correo, segundoProducto).getProductos()).isEmpty();
        assertThat(carritoService.consultar(correo).getProductos()).isEmpty();
    }

    private Long crearProducto(String nombre, Categoria categoria) {
        Producto producto = new Producto();
        producto.setNombre(nombre);
        producto.setCategoria(categoria);
        producto.setPrecio(BigDecimal.TEN);
        producto.setStock(5);
        return productoRepository.save(producto).getIdProducto();
    }
}
