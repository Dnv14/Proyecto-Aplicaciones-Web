package com.example.ProyectoAplicacionesWeb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DireccionCheckoutDTO {

    @NotBlank(message = "La calle es obligatoria")
    @Size(max = 50)
    private String calle;

    @NotBlank(message = "El número es obligatorio")
    @Size(max = 10)
    private String numero;

    @NotBlank(message = "La colonia es obligatoria")
    @Size(max = 50)
    private String colonia;

    @NotBlank(message = "La ciudad es obligatoria")
    @Size(max = 50)
    private String ciudad;

    @NotBlank(message = "El estado es obligatorio")
    @Size(max = 50)
    private String estado;

    @NotBlank(message = "El código postal es obligatorio")
    @Pattern(
        regexp = "\\d{5}",
        message = "El código postal debe tener 5 dígitos"
    )
    private String codigoPostal;

    @Size(max = 100)
    private String referencias;
}