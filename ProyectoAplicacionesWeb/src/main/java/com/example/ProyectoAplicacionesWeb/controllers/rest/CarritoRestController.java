package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.*;
import com.example.ProyectoAplicacionesWeb.services.CarritoService;

import jakarta.validation.Valid;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/carrito")
public class CarritoRestController {
 
    private final CarritoService carritoService;

    public CarritoRestController(CarritoService carritoService) {
        this.carritoService = carritoService;
    }

    @GetMapping
    public CarritoDTO consultar(Authentication auth) {
        return carritoService.consultar(auth.getName());
    }

    @PostMapping("/items")
    public CarritoDTO agregar(
            Authentication auth,
            @Valid @RequestBody AgregarProductoCarritoDTO dto) {
        return carritoService.agregar(auth.getName(), dto);
    }

    @PatchMapping("/items/{id}")
    public CarritoDTO actualizar(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody ActualizarCantidadDTO dto) {
        return carritoService.actualizar(auth.getName(), id, dto);
    }

    @DeleteMapping("/items/{id}")
    public CarritoDTO eliminar(Authentication auth, @PathVariable Long id) {
        return carritoService.eliminar(auth.getName(), id);
    } 
}
