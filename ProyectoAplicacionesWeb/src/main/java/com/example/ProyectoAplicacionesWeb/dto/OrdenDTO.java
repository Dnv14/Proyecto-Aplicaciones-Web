package com.example.ProyectoAplicacionesWeb.dto;

import com.example.ProyectoAplicacionesWeb.model.enums.EstadoOrden;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdenDTO {

    private Long idOrden;
    private String folioOrden;
    private EstadoOrden estado;
    private LocalDate fecha;
    private BigDecimal total;
    private List<DetalleOrdenDTO> productos;
}
