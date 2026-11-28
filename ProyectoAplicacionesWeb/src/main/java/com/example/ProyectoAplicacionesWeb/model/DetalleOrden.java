package com.example.ProyectoAplicacionesWeb.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;

//guardamos la cantidad, el precio unitario y el subtotal de cada producto de la orden
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "DetalleOrden")
public class DetalleOrden {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDetalleOrden;

    @Column
    private Integer cantidad;

    @Column
    private BigDecimal subtotal;

    @Column
    private BigDecimal precioUnitario;

    @ManyToOne
    @JoinColumn(name = "id_orden")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Orden orden;

    @ManyToOne
    @JoinColumn(name = "id_producto")
    private Producto producto;
}
