package com.example.ProyectoAplicacionesWeb.dto;

import lombok.Data;

@Data
public class LoginResponseDTO {
    private Long idUsuario;
    private String nombre;
    private String correo;
    private String token;
}
