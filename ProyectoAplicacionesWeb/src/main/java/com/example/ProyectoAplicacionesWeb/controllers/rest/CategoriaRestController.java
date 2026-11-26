package com.example.ProyectoAplicacionesWeb.controllers.rest;

import com.example.ProyectoAplicacionesWeb.dto.CategoriaDTO;
import com.example.ProyectoAplicacionesWeb.services.CategoriaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaRestController {

    private final CategoriaService categoriaService;

    @Autowired
    public CategoriaRestController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public List<CategoriaDTO> obtenerCategorias() {
        return categoriaService.obtenerCategorias();
    }



}
