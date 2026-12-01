# Tienda de productos

Aplicación web desarrollada con React para mostrar productos, agregarlos al carrito y registrar pedidos. Usa Firebase para la autenticación de usuarios y el almacenamiento de pedidos en Firestore.

## Tecnologías utilizadas

- React
- Vite
- Firebase
- Apache Cordova para generar la aplicación Android

## Instalación y ejecución

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Ejecutar la aplicación en modo desarrollo:

   ```bash
   npm run dev
   ```

3. Generar la versión lista para publicar:

   ```bash
   npm run build
   ```

La versión compilada se guarda en la carpeta `www`.

## Publicación en Netlify

El sitio se publicó manualmente en Netlify usando la carpeta `www`, que contiene los archivos listos para desplegar. Para actualizarlo después de hacer cambios, se debe volver a ejecutar `npm run build` y subir nuevamente esa carpeta.

URL del sitio: https://chic-tapioca-95fdf7.netlify.app

## Aplicación Android

El proyecto Android se encuentra en `platforms/android`. El APK firmado de la versión final se genera en:

`platforms/android/app/build/outputs/apk/release/app-release.apk`

## Firebase

La aplicación utiliza Firebase Authentication y Firestore. La configuración del proyecto se encuentra en `src/firebase.js`.

## Repositorio en GitHub

Enlace al repositorio: https://github.com/estbn2088/ExaFinalEstebanHernandezProgComp.git

## Autor
Esteban Hernandez

