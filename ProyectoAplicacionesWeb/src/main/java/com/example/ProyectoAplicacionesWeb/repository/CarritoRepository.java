package com.example.ProyectoAplicacionesWeb.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.ProyectoAplicacionesWeb.model.Carrito;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {
    Optional<Carrito> findByCliente_IdUsuario(Long usuarioId);
}