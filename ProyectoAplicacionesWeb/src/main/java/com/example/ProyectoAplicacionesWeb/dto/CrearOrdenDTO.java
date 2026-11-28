package com.example.ProyectoAplicacionesWeb.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CrearOrdenDTO {

    @Valid
    @NotNull(message = "La dirección es obligatoria")
    private DireccionCheckoutDTO direccion;
}