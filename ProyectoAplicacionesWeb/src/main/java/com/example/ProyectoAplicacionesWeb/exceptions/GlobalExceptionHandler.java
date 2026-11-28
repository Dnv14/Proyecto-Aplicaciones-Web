package com.example.ProyectoAplicacionesWeb.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestControllerAdvice(basePackages = "com.example.ProyectoAplicacionesWeb.controllers.rest")
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorDTO> manejarValidaciones(MethodArgumentNotValidException ex){
        List<String> detalles =new ArrayList<>();
        for(FieldError error: ex.getBindingResult().getFieldErrors()){
            detalles.add(error.getField() + ": " + error.getDefaultMessage());
        }
        ErrorDTO errorDTO = new ErrorDTO("Error de validacion en los datos enviados",detalles, LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorDTO> manejarNoEncontrado(ResourceNotFoundException ex) {
        ErrorDTO errorDTO = new ErrorDTO(ex.getMessage(),List.of(),LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorDTO> manejarArgumentosInvalidos(IllegalArgumentException ex) {
        ErrorDTO errorDTO = new ErrorDTO(ex.getMessage(),List.of(),LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorDTO> manejarErrorGeneral(Exception ex) {
        ErrorDTO errorDTO=new ErrorDTO("Ocurrio un error interno en el servidor",List.of(),LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @ExceptionHandler({
            MethodArgumentTypeMismatchException.class,
            HttpMessageNotReadableException.class
    })
    public ResponseEntity<ErrorDTO> manejarFormatoIncorrecto(Exception ex) {
        ErrorDTO errorDTO = new ErrorDTO("El formato de los datos enviados no es valido",List.of(), LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorDTO> manejarCredencialesIncorrectas(BadCredentialsException ex) {
        ErrorDTO errorDTO = new ErrorDTO(ex.getMessage(),List.of(),LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(StockInsuficienteException.class)
    public ResponseEntity<ErrorDTO> manejarStockInsuficiente(StockInsuficienteException ex) {
        ErrorDTO errorDTO = new ErrorDTO(ex.getMessage(), List.of(), LocalDateTime.now());
        return new ResponseEntity<>(errorDTO, HttpStatus.CONFLICT);
    }
}