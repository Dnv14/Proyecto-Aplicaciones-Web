package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.CrearOrdenDTO;
import com.example.ProyectoAplicacionesWeb.dto.OrdenDTO;
import com.example.ProyectoAplicacionesWeb.services.OrdenService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ordenes")
public class OrdenRestController {

    private final OrdenService ordenService;

    public OrdenRestController(OrdenService ordenService) {
        this.ordenService = ordenService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenDTO crear(Authentication auth, @Valid @RequestBody CrearOrdenDTO dto) {
        return ordenService.confirmarCompra(auth.getName(), dto);
    }

    @GetMapping
    public List<OrdenDTO> obtenerHistorial(Authentication auth) {
        return ordenService.obtenerHistorialPedidos(auth.getName());
    }
}
