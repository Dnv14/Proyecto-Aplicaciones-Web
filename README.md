# Sport Shop

Sport Shop es una aplicación web de comercio electrónico de artículos deportivos, desarrollada para la materia de Aplicaciones Web del Instituto Tecnológico de Sonora (ITSON). Permite administrar productos, categorías, inventario y pedidos, así como realizar compras desde una interfaz dirigida al cliente final.

## Funcionalidades

### Cliente
- Registro e inicio y cierre de sesión.
- Consulta del catálogo, búsqueda y filtrado por categorías.
- Consulta del detalle de productos.
- Carrito de compras con actualización de cantidades y eliminación de artículos.
- Checkout con autocompletado de datos personales y captura de dirección de envío.
- Registro de pedidos e historial de compras con consulta de estados.
- Gestión de cuenta: consulta y actualización del nombre y teléfono, incluida la eliminación del teléfono opcional.

### Administrador
- Panel de control (dashboard).
- Gestión de productos y categorías.
- Activación y desactivación de productos.
- Consulta y ajuste de inventario.
- Consulta de órdenes.

## Tecnologías utilizadas

| Tecnología | Uso |
| --- | --- |
| Java 21 | Lenguaje del backend |
| Spring Boot 4.1.1 | Framework de aplicación |
| Spring MVC y Thymeleaf | Controladores y renderizado de vistas |
| Spring Data JPA e Hibernate | Persistencia de datos |
| Spring Security y BCrypt | Autenticación, autorización y hash de contraseñas |
| JWT (JJWT 0.12.6) | Autorización de peticiones REST |
| MySQL | Base de datos de la aplicación |
| H2 | Base de datos en memoria para pruebas |
| HTML5, CSS3 y JavaScript Vanilla | Interfaz de usuario |
| DOM, BOM, Fetch API, async/await | Interacción dinámica y consumo de servicios |
| Maven y Maven Wrapper | Gestión de dependencias y compilación |
| Lombok | Reducción de código repetitivo |
| Postman | Pruebas de la API REST |

## Arquitectura

El proyecto utiliza una arquitectura por capas: controladores, servicios, repositorios y entidades. Los DTO permiten intercambiar información entre la API y sus consumidores sin exponer directamente las entidades.

```mermaid
flowchart TD
    U[Navegador] -->|HTTP| V[Spring MVC y Thymeleaf]
    U -->|Fetch API / JSON / JWT| R[Controladores REST]
    V --> S[Servicios]
    R --> S
    S --> P[Repositorios JPA]
    P --> D[(MySQL)]
```

La aplicación tiene una arquitectura híbrida: las vistas se renderizan mediante Thymeleaf y utilizan una sesión HTTP para la navegación protegida; los servicios REST protegidos utilizan JWT sin sesión. `ClienteTokenAdvice` proporciona el token a las vistas del cliente. El archivo `auth.js` ofrece un modo adicional para probar el registro y login mediante Fetch API (`?api=1`); este modo no establece por sí mismo la sesión HTTP requerida por las vistas protegidas.

## Requisitos previos

- JDK 21.
- MySQL Server en ejecución (puerto 3306 por defecto).
- Git, si se clona el repositorio.
- Conexión a Internet para descargar las dependencias de Maven en la primera ejecución.
- IDE compatible con Java, opcional (IntelliJ IDEA o Apache NetBeans).
- Postman, opcional para probar la API.

No es necesario instalar Node.js ni un servidor frontend adicional. El repositorio incluye Maven Wrapper.

## Instalación y configuración

### 1. Obtener el código fuente

Descargar la rama `main` del repositorio desde GitHub o clonar el repositorio utilizando la URL que aparece en **Code → HTTPS**.

```bash
git clone <URL_DEL_REPOSITORIO>
```

Abrir una terminal en la carpeta `ProyectoAplicacionesWeb`, donde se encuentra `pom.xml`.

### 2. Configurar MySQL

Iniciar MySQL y, si se desea crear la base de datos manualmente, ejecutar:

```sql
CREATE DATABASE IF NOT EXISTS sportshop;
```

La configuración original está en `src/main/resources/application.properties`. La URL incluye `createDatabaseIfNotExist=true` y Hibernate utiliza `ddl-auto=update` para crear o actualizar las tablas.

Configurar las credenciales locales mediante variables de entorno. En PowerShell:

```powershell
$env:SPRING_DATASOURCE_USERNAME = "root"
$env:SPRING_DATASOURCE_PASSWORD = "TU_CONTRASENA_MYSQL"
```

En Linux o macOS:

```bash
export SPRING_DATASOURCE_USERNAME=root
export SPRING_DATASOURCE_PASSWORD='TU_CONTRASENA_MYSQL'
```

Si MySQL utiliza otro puerto o servidor, configurar también `SPRING_DATASOURCE_URL` con la URL JDBC correspondiente. No publicar contraseñas reales en GitHub.

### 3. Configurar JWT

La propiedad `jwt.secret=${JWT_SECRET}` requiere una variable de entorno con una clave de al menos 32 bytes. Para generar una clave aleatoria de desarrollo en PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
```

En Linux o macOS, si se dispone de OpenSSL:

```bash
export JWT_SECRET="$(openssl rand -base64 32)"
```

La duración configurada del JWT es de 24 horas (`86400000` milisegundos). Mantener la clave fuera del repositorio. Si se ejecuta desde un IDE, configurar estas variables en su configuración de ejecución.

## Ejecución del backend y frontend

Desde la misma terminal donde se configuraron las variables de entorno, ejecutar:

**Windows (PowerShell):**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**

```bash
chmod +x mvnw
./mvnw spring-boot:run
```

También se puede ejecutar la clase `ProyectoAplicacionesWebApplication.java` desde el IDE.

Una vez iniciado Spring Boot, abrir el navegador en [http://localhost:8080/login](http://localhost:8080/login). El frontend se sirve desde la misma aplicación; no requiere un proceso separado.

| Ruta | Pantalla |
| --- | --- |
| `/login` | Inicio de sesión |
| `/registro` | Registro |
| `/cliente` | Catálogo del cliente |
| `/cliente/carrito` | Carrito |
| `/cliente/checkout` | Checkout |
| `/cliente/historial` | Historial de pedidos |
| `/cliente/cuenta` | Mi cuenta |
| `/admin` | Acceso al panel administrativo |

## Cuentas de prueba

No se requiere una cuenta preexistente. Crear las cuentas en la instalación local siguiendo estos pasos. Las credenciales siguientes son propuestas de prueba, no cuentas precargadas.

| Rol | Correo sugerido | Contraseña de prueba sugerida |
| --- | --- | --- |
| Cliente | cliente@ejemplo.com | ClientePrueba2026! |
| Administrador | admin@ejemplo.com | AdminPrueba2026! |

### Cliente

Registrar la cuenta desde [http://localhost:8080/registro](http://localhost:8080/registro) e iniciar sesión con los datos elegidos.

### Administrador

Registrar una segunda cuenta reservada para administración. Antes de utilizar su carrito o realizar pedidos, consultar su ID en MySQL:

```sql
USE sportshop;
SELECT id_usuario, correo FROM usuarios
WHERE correo = 'admin@ejemplo.com';
```

Con el ID obtenido, ejecutar el procedimiento del README original. Sustituir `2` por el ID real de la cuenta reservada:

```sql
START TRANSACTION;
INSERT INTO administradores (id_usuario) VALUES (2);
DELETE FROM clientes WHERE id_usuario = 2;
COMMIT;
```

Iniciar sesión con el mismo correo y contraseña. Spring Security redirigirá al panel administrativo. Si alguna operación SQL falla, ejecutar `ROLLBACK` en lugar de confirmar la transacción. Usar este procedimiento únicamente con una cuenta nueva de prueba.

### Datos para la demostración

Desde el panel administrativo, crear categorías y productos y registrar existencias suficientes. Después, iniciar sesión como cliente para probar el catálogo, carrito, checkout e historial. El ZIP no incluye un script SQL de datos iniciales; las tablas se generan mediante Hibernate.

## Estructura general del proyecto

```text
ProyectoAplicacionesWeb/
├── pom.xml
├── mvnw
├── mvnw.cmd
├── README.md
├── postman/
└── src/
    ├── main/
    │   ├── java/com/example/ProyectoAplicacionesWeb/
    │   │   ├── config/          # Configuración web y seguridad
    │   │   ├── controllers/     # Controladores MVC
    │   │   │   └── rest/        # Controladores REST
    │   │   ├── dto/             # Objetos de transferencia
    │   │   ├── exceptions/      # Manejo de errores
    │   │   ├── model/           # Entidades y enumeradores
    │   │   ├── repository/      # Acceso a datos
    │   │   ├── security/        # Filtro JWT
    │   │   ├── services/        # Lógica de negocio
    │   │   └── ProyectoAplicacionesWebApplication.java
    │   └── resources/
    │       ├── application.properties
    │       ├── static/
    │       │   ├── imgs/
    │       │   ├── js/
    │       │   └── styles/
    │       └── templates/
    │           ├── FramesAdmin/
    │           ├── FramesUsuario/
    │           ├── FrameError/
    │           ├── frmLogin.html
    │           └── frmRegistro.html
    └── test/                    # Pruebas automatizadas
```

## Principales endpoints REST

| Método | Endpoint | Descripción | Acceso |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Obtener JWT | Público |
| POST | `/api/clientes` | Registrar cliente | Público |
| GET | `/api/productos` | Listar productos | Público |
| GET | `/api/productos/{id}` | Consultar producto | Público |
| GET | `/api/categorias` | Listar categorías | Público |
| GET | `/api/carrito` | Consultar carrito | Cliente |
| POST | `/api/carrito/items` | Agregar producto | Cliente |
| PATCH | `/api/carrito/items/{id}` | Actualizar cantidad | Cliente |
| DELETE | `/api/carrito/items/{id}` | Eliminar artículo | Cliente |
| POST | `/api/ordenes` | Confirmar compra | Cliente |
| GET | `/api/ordenes` | Consultar historial propio | Cliente |
| GET | `/api/clientes/me` | Consultar perfil | Cliente |
| PUT | `/api/clientes/me` | Actualizar perfil | Cliente |

Los endpoints protegidos requieren el encabezado `Authorization: Bearer <JWT>`.

## Pruebas con Postman

1. Importar la [colección Sport Shop](postman/SportShop.postman_collection.json) y el [entorno local](postman/SportShop-Local.postman_environment.json).
2. Seleccionar el entorno **Sport Shop - Local** y configurar `correo` y `contrasenia` con una cuenta de cliente registrada.
3. Ejecutar **Autenticación → Iniciar sesión** para obtener el JWT.
4. Consultar los productos activos y configurar `idProducto` con un producto que tenga existencias.
5. Probar las operaciones del carrito y órdenes. Para el perfil y el historial, crear las solicitudes GET o PUT correspondientes si no aparecen en la colección.

También se puede probar el modo REST de autenticación desde `/login?api=1` y `/registro?api=1`. Para recorrer el flujo completo de las vistas, utilizar `/login`.

## Verificación funcional

1. Iniciar sesión como administrador y preparar productos con existencias.
2. Registrar e iniciar sesión como cliente.
3. Buscar un producto, consultar su detalle y agregarlo al carrito.
4. Actualizar los datos personales desde Mi cuenta.
5. Abrir el checkout, verificar el autocompletado y capturar la dirección.
6. Confirmar el pedido y comprobar su aparición en el historial.
7. Verificar que las peticiones protegidas sin JWT sean rechazadas.

## Contexto académico

Proyecto de la materia Aplicaciones Web, Unidad IV — Desarrollo de Módulos de Clientes, Ingeniería en Software, Instituto Tecnológico de Sonora.
