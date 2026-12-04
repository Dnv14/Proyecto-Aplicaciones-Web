package com.example.ProyectoAplicacionesWeb.dto;

import lombok.Data;

@Data
public class ClienteDTO {
    private Long idUsuario;
    private String nombre;
    private String correo;
    private String telefono;
}
