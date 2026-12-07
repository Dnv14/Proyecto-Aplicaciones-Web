package com.example.ProyectoAplicacionesWeb.config;

import com.example.ProyectoAplicacionesWeb.security.JwtFilter;
import com.example.ProyectoAplicacionesWeb.services.JwtService;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    @Order(1)
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtFilter jwtFilter) throws Exception {
        http
                .securityMatcher("/api/**")
                .csrf(csrf->csrf.disable())
                .sessionManagement(session->session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth->auth
                        .requestMatchers(HttpMethod.GET, "/api/productos/**", "/api/categorias").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/clientes", "/api/auth/login").permitAll()
                        .requestMatchers("/api/carrito/**", "/api/ordenes/**").hasRole("CLIENTE")
                        .requestMatchers("/api/clientes/me").hasRole("CLIENTE")
                        .anyRequest().denyAll()
                ).addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, exception) -> {
                            response.setStatus(401);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"message\":\"Se requiere autenticacion\"}");
                        })
                        .accessDeniedHandler((request, response, exception) -> {
                            response.setStatus(403);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"message\":\"Acceso denegado\"}");
                        })
                );
        return http.build();
    }

    @Bean
    public FilterRegistrationBean<JwtFilter> jwtFilterRegistration(JwtFilter jwtFilter) {
        FilterRegistrationBean<JwtFilter> registration = new FilterRegistrationBean<>(jwtFilter);
        registration.setEnabled(false);
        return registration;
    }

    //registramos la configuración de seguridad para que Spring la utilice
    @Bean
    @Order(2)
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtService jwtService,
            ObjectMapper objectMapper) throws Exception{
        http
                //definimos quién puede acceder a cada ruta
                .authorizeHttpRequests(auth -> auth
                        //permitimos abrir el login, el registro, los estilos y las imágenes sin iniciar sesión
                        .requestMatchers("/login", "/registro" , "/styles/**", "/imgs/**").permitAll()
                        //permitimos entrar a las rutas de administración solamente con el rol ADMIN
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        //permitimos entrar a las rutas del cliente solamente con el rol CLIENTE
                        .requestMatchers("/cliente/**").hasRole("CLIENTE")
                        //dejamos públicas las demás rutas
                        .anyRequest().permitAll()
                )
                //configuramos el inicio de sesión mediante el formulario
                .formLogin(login -> login
                        //indicamos la dirección donde se muestra el formulario
                        .loginPage("/login")
                        //indicamos la dirección que recibe los datos del formulario por POST
                        .loginProcessingUrl("/login")
                        //indicamos el nombre del input que contiene el correo
                        .usernameParameter("correo")
                        //indicamos el nombre del input que contiene la contraseña
                        .passwordParameter("contrasenia")
                        //ejecutamos esta parte cuando las credenciales son correctas
                        .successHandler((request, response,authentication) ->{
                           boolean esAdmin=authentication.getAuthorities().stream().anyMatch(p->p.getAuthority().equals("ROLE_ADMIN"));
                           boolean esCliente=authentication.getAuthorities().stream().anyMatch(p->p.getAuthority().equals("ROLE_CLIENTE"));
                           String destino=esAdmin?"/admin":"/cliente";
                           if("application/json".equals(request.getHeader("Accept"))){
                               response.setContentType("application/json");
                               response.setCharacterEncoding("UTF-8");
                               response.setHeader("Cache-Control", "no-store");

                               if(esAdmin){
                                   objectMapper.writeValue(response.getWriter(), Map.of("rol","ADMIN","destino",request.getContextPath()+destino));
                               } else if (esCliente) {
                                   String token = jwtService.generateToken(authentication.getName());
                                   objectMapper.writeValue(response.getWriter(), Map.of(
                                           "rol", "CLIENTE",
                                           "token", token,
                                           "destino", request.getContextPath() + destino
                                   ));
                               }else{
                                   response.setStatus(403);
                               }

                           }else{
                               response.sendRedirect(request.getContextPath()+destino);
                           }
                        })
                        //si las credenciales fallan volvemos al login con el parámetro de error
                        .failureUrl("/login?error")
                        //permitimos acceder a las rutas del login sin estar autenticado
                        .permitAll()
                )
                //configuramos el cierre de sesión
                .logout(logout -> logout
                        //indicamos la dirección que recibe el POST para cerrar sesión
                        .logoutUrl("/logout")
                        //después de salir volvemos al login
                        .logoutSuccessUrl("/login?logout")
                        //invalidamos la sesión HTTP y eliminamos sus datos
                        .invalidateHttpSession(true)
                        //permitimos acceder a las rutas de cierre de sesión
                        .permitAll()
                );
        //construimos y devolvemos los filtros con las reglas configuradas
        return http.build();
    }

    @Bean
    //registramos BCrypt para generar hashes de las contraseñas y comprobarlas al iniciar sesión
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }

}
