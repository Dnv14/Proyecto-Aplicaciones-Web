# Sport Shop
Arrancar el proyecto. 
Cuando termine de arrancar, abre [Sport Shop](http://localhost:8080/login).

### Crear una cuenta de administrador de prueba

1. Registra una cuenta nueva en `/registro` y resérvala para el administrador. Haz este paso antes de usar el carrito o realizar pedidos con esa cuenta.

2. Ejecuta estos comandos con el ID que devolvió la consulta. En el ejemplo, el ID es `2`. 
   ```sql
   INSERT INTO administradores (id_usuario)
   VALUES (2);

   DELETE FROM clientes
   WHERE id_usuario = 2;
   ```

3. Entra en `/login` con el mismo correo y la misma contraseña que usaste al registrar la cuenta. La aplicación te llevará al panel de administración.

### Crear una cuenta de usuario de prueba
/registro de manera normal

## Probar la API con Postman

1. Importa la [colección](postman/SportShop.postman_collection.json) y el [entorno local](postman/SportShop-Local.postman_environment.json).
2. Selecciona **Sport Shop - Local** y completa `correo` y `contrasenia` con los datos de la cuenta de prueba.
3. Ejecuta **Autenticación → Iniciar sesión**. La colección guarda el JWT automáticamente y lo usa en **Carrito** y **Órdenes**.
4. Ejecuta **Productos → Listar productos activos** y copia el ID de un producto con existencias a `idProducto` para probar el carrito.

## Tecnologías utilizadas

- Java 21 y Spring Boot, con Spring MVC, Spring Data JPA, Hibernate y Spring Security.
- Thymeleaf, HTML, CSS y JavaScript para las pantallas.
- MySQL para la aplicación y H2 en memoria para la prueba del carrito.
- JWT para autorizar las peticiones de la API y BCrypt para guardar las contraseñas.
- Maven para compilar y Postman para probar las rutas REST.
