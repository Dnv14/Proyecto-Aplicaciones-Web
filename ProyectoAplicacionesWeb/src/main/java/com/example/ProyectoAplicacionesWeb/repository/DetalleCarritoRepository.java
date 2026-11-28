package com.example.ProyectoAplicacionesWeb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.ProyectoAplicacionesWeb.model.DetalleCarrito;

public interface DetalleCarritoRepository extends JpaRepository<DetalleCarrito, Long> {

    List<DetalleCarrito> findByCarrito_IdCarrito(Long idCarrito);

    Optional<DetalleCarrito> findByCarrito_IdCarritoAndProducto_IdProducto(Long idCarrito, Long idProducto);

    Optional<DetalleCarrito> findByIdDetalleCarritoAndCarrito_IdCarrito(Long idDetalleCarrito, Long idCarrito);

    void deleteByCarrito_IdCarrito(Long idCarrito);

}
