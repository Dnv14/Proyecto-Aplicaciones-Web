package com.example.ProyectoAplicacionesWeb.services;

import com.example.ProyectoAplicacionesWeb.dto.ClienteDTO;
import com.example.ProyectoAplicacionesWeb.dto.LoginDTO;
import com.example.ProyectoAplicacionesWeb.dto.LoginResponseDTO;
import com.example.ProyectoAplicacionesWeb.dto.RegistroDTO;
import com.example.ProyectoAplicacionesWeb.model.Cliente;
import com.example.ProyectoAplicacionesWeb.model.Usuario;
import com.example.ProyectoAplicacionesWeb.repository.UsuarioRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UsuarioService {
    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private HttpSession session;

    @Autowired
    private JwtService jwtService;

    //registramos al usuario guardando la contraseña como un hash de BCrypt
    public Usuario registrarUsuario(Usuario usuario) {
        usuario.setContrasenia(passwordEncoder.encode(usuario.getContrasenia()));
        return usuarioRepository.save(usuario);
    }

    //buscamos al usuario por correo y comprobamos la contraseña recibida
    public Usuario autenticarUsuario(String email, String password) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByCorreo(email);

        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();
            //comparamos la contraseña con el hash guardado, no se necesita descifrarlo
            if (passwordEncoder.matches(password, usuario.getContrasenia())) {
                return usuario;
            }
        }
        return null;
    }

    //buscamos al usuario con el ID guardado en la sesión, si no está disponible devolvemos null
    public Usuario obtenerUsuarioLogeado(){
        //leemos el atributo usuario_id, este método depende de que se haya guardado antes en la sesión
        Long usuarioId = (Long) session.getAttribute("usuario_id");

        if(usuarioId != null){
            Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);
            if(usuarioOpt.isPresent()){
                return usuarioOpt.get();
            }
        }

        return null;
    }

    //revisamos si ya hay un usuario registrado con ese correo
    public boolean existeCorreo(String correo){
        return usuarioRepository.findByCorreo(correo).isPresent();
    }

    public ClienteDTO registrarCliente(RegistroDTO dto) {
        if (!dto.getCorreo().equals(dto.getConfirmarCorreo())) {
            throw new IllegalArgumentException("Los correos no coinciden");
        }
        if (!dto.getContrasenia().equals(dto.getConfirmarContrasenia())) {
            throw new IllegalArgumentException("Las contraseñas no coinciden");
        }
        if (existeCorreo(dto.getCorreo())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        Cliente cliente = new Cliente();
        cliente.setNombre(dto.getNombre());
        cliente.setCorreo(dto.getCorreo());
        cliente.setContrasenia(dto.getContrasenia());
        return convertirADTO(registrarUsuario(cliente));
    }

    private ClienteDTO convertirADTO(Usuario usuario) {
        ClienteDTO dto = new ClienteDTO();
        dto.setIdUsuario(usuario.getIdUsuario());
        dto.setNombre(usuario.getNombre());
        dto.setCorreo(usuario.getCorreo());
        return dto;
    }

    public LoginResponseDTO iniciarSesion(LoginDTO dto) {
        Usuario usuario = autenticarUsuario(dto.getCorreo(), dto.getContrasenia());
        if(usuario == null || !(usuario instanceof Cliente)){
            throw new BadCredentialsException("Correo o contraseña incorrectos");
        }
        LoginResponseDTO respuesta = new LoginResponseDTO();
        respuesta.setIdUsuario(usuario.getIdUsuario());
        respuesta.setNombre(usuario.getNombre());
        respuesta.setCorreo(usuario.getCorreo());
        respuesta.setToken(jwtService.generateToken(usuario.getCorreo()));
        return respuesta;
    }

}
