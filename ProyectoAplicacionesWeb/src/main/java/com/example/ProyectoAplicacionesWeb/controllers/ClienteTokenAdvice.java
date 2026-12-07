package com.example.ProyectoAplicacionesWeb.controllers;

import com.example.ProyectoAplicacionesWeb.services.JwtService;
import org.springframework.security.core.Authentication;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

//@ControllerAdvice(assignableTypes = {InicioController.class, ProductoController.class})
public class ClienteTokenAdvice {

    private final JwtService jwtService;

    public ClienteTokenAdvice(JwtService jwtService) {
        this.jwtService = jwtService;
    }
    // Permite que las vistas del cliente usen la API JWT con su sesión actual.
    @ModelAttribute
    public void agregarToken(Authentication authentication, Model model) {
        if (authentication != null && authentication.isAuthenticated()
                && authentication.getAuthorities().stream()
                .anyMatch(permiso -> permiso.getAuthority().equals("ROLE_CLIENTE"))) {
            model.addAttribute("token", jwtService.generateToken(authentication.getName()));
        }
    }
}
