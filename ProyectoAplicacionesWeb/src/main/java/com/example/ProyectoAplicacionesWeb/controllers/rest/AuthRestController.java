package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.LoginDTO;
import com.example.ProyectoAplicacionesWeb.dto.LoginResponseDTO;
import com.example.ProyectoAplicacionesWeb.services.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthRestController {

    private final UsuarioService  usuarioService;

    @Autowired
    public AuthRestController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/login")
    public LoginResponseDTO iniciarSesion(@Valid @RequestBody LoginDTO dto){
        return usuarioService.iniciarSesion(dto);
    }
}
