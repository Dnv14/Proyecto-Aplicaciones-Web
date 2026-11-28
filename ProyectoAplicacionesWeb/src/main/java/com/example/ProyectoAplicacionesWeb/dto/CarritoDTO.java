package com.example.ProyectoAplicacionesWeb.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CarritoDTO {

    private Long idCarrito;
    private List<DetalleCarritoDTO> productos;
    private BigDecimal total;
}