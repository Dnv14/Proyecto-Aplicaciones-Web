package com.example.ProyectoAplicacionesWeb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ActualizarClienteDTO {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    private String nombre;

    @Size(max = 12)
    @Pattern(
            regexp = "([0-9]{10,12})?",
            message = "El teléfono debe contener entre 10 y 12 dígitos"
    )
    private String telefono;
}
