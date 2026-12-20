# Board game Craft

Editor visual de nodos para diseñar juegos de mesa. App web offline: se instala en el iPad o en el móvil desde Safari con «Añadir a pantalla de inicio».

- La raíz del repositorio es la app que sirve GitHub Pages (`index.html`, `manifest.webmanifest`, `sw.js`, `icons/`).
- Los datos NO van aquí (Pages es público): se sincronizan con un repositorio privado aparte usando un token fine-grained que se pone en la app.
- Instrucciones completas en `LEEME.txt`.

## Librerías
- `libs/three-bgc.min.js`: [three.js](https://threejs.org) r187 (licencia MIT) con OrbitControls, RoundedBoxGeometry y STLLoader, empaquetado para la vista 3D del juego. Se guarda en caché para funcionar sin conexión.
