package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.ProductoDTO;
import com.example.ProyectoAplicacionesWeb.services.ProductoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoRestController{
    private final ProductoService productoService;

    @Autowired
    public ProductoRestController(ProductoService productoService){
        this.productoService = productoService;
    }

    @GetMapping
    public List<ProductoDTO> obtenerProductos(@RequestParam(required = false) String buscar,
                                              @RequestParam(required = false) Long categoria,
                                              @RequestParam(required = false) String orden){
        if(buscar != null && !buscar.isBlank()){
            return productoService.obtenerProductosActivosPorNombre(buscar);
        }

        if(categoria != null){
            return productoService.obtenerProductosActivosPorCategoria(categoria);
        }

        if("masVendidos".equals(orden)){
            return productoService.obtenerProductosMasVendidos();
        }

        return productoService.obtenerProductosActivos();
    }

    @GetMapping("/{id}")
    public ProductoDTO obtenerProductoPorId(@PathVariable Long id){
        return productoService.obtenerProductoActivoPorId(id);
    }



}
