package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.ClienteDTO;
import com.example.ProyectoAplicacionesWeb.dto.RegistroDTO;
import com.example.ProyectoAplicacionesWeb.services.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/clientes")
public class ClienteRestController {
    private final UsuarioService usuarioService;

    @Autowired
    public ClienteRestController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping
    public ClienteDTO registrarCliente(@Valid @RequestBody RegistroDTO dto) {
        return usuarioService.registrarCliente(dto);
    }

}
