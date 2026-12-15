# Mi vehículo

App nativa para Android y iOS, creada con Expo SDK 58. Permite fotografiar o importar el SOAT, la licencia, la tarjeta de propiedad y otros documentos, consultarlos sin conexión y recibir avisos locales antes del vencimiento.

La ficha de la tarjeta de propiedad se completa con los datos reales del usuario y muestra el archivo original adjunto. Es una copia personal de consulta; no es una credencial digital expedida o validada por el RUNT o una autoridad de tránsito.

## Ejecutar en desarrollo

```powershell
cd mobile
npm install
npx expo start
```

Abre el proyecto en un dispositivo Android o iPhone con Expo Go para desarrollo de interfaz. Las funciones que incluyen módulos nativos requieren una development build:

```powershell
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile preview --platform android
npx eas-cli@latest build --profile preview --platform ios
```

Expo Build genera un APK para Android y un build de simulador para iOS con el perfil `preview`. Para instalar en un iPhone físico o publicar en App Store se requiere el perfil `production` y las credenciales de Apple Developer. Google Play requiere credenciales de firma.

## Datos y privacidad

- No hay documentos precargados ni información ficticia del vehículo.
- Los PDF y fotos se guardan en el directorio privado de la app; los datos de la ficha se guardan en el almacén seguro del sistema.
- Los archivos no se suben a un servidor ni se sincronizan entre teléfonos.
- Al desinstalar la app, los archivos locales pueden eliminarse. Conserva tus documentos oficiales.
- Las notificaciones de vencimiento son locales y requieren permiso del teléfono.

El prototipo web original sigue disponible en la raíz del repositorio; la app nativa está en `mobile/`.
