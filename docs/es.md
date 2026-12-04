# Klassroom

Cuaderno de enlace digital de primaria: muestra en Gladys los mensajes sin leer y las firmas pendientes de cada niño.

## Instalación

En Gladys, abra **Integraciones**, luego la tienda de integraciones externas, busque **Klassroom** y pulse **Instalar**. Espere a que arranque el contenedor.

## Configuración

Introduzca el correo y la contraseña de su cuenta de padres (la de la app Klassroom) y guarde. El botón **Probar la conexión** los comprueba. El intervalo de actualización es de 10 minutos por defecto. Las credenciales se quedan en Gladys y solo se envían a Klassroom.

## Uso

Pulse **Buscar** para crear un dispositivo por niño, con dos contadores: _Mensajes sin leer_ y _Firmas pendientes_.

## Escenas y paneles

**Disparadores**: _Nuevo mensaje_ y _Firma solicitada_ (variables: niño, número, título). **Acción**: _Actualizar Klassroom_ (salidas: children, unread_messages, pending_signatures). **Widget**: _Resumen de Klassroom_ muestra los contadores por niño, con un botón Actualizar.

## Límites

Klassroom no tiene API pública documentada: las peticiones son una hipótesis que habrá que verificar y ajustar. Solo nube, disponible en todo el mundo.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-klassroom/issues).
