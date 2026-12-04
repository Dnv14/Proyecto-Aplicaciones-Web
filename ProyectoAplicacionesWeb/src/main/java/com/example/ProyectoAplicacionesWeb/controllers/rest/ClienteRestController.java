package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.ActualizarClienteDTO;
import com.example.ProyectoAplicacionesWeb.dto.ClienteDTO;
import com.example.ProyectoAplicacionesWeb.dto.RegistroDTO;
import com.example.ProyectoAplicacionesWeb.services.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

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

    @GetMapping("/me")
    public ClienteDTO consultarPerfil(Authentication auth) {
        return usuarioService.consultarPerfil(auth.getName());
    }

    @PutMapping("/me")
    public ClienteDTO actualizarPerfil(Authentication auth, @Valid @RequestBody ActualizarClienteDTO dto) {
        return usuarioService.actualizarPerfil(auth.getName(), dto);
    }

}
