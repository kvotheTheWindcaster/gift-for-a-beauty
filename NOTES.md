# Salud y Arte by Guadalupe Resendez — Notas de Implementación y Aproximaciones

Este documento resume las decisiones de localización, tipografía, activos locales y datos de contacto de ejemplo aplicados sobre la landing page responsiva.

## 1. Localización y Marca
- **Nombre comercial**: Toda referencia a *Aura Dorada — Non-Medical Aesthetic Studio* fue reemplazada por **Salud y Arte by Guadalupe Resendez**.
- **Idioma**: Todo el copywriting visible, atributos accesibles (`lang="es-MX"`, `aria-label`, textos `alt`), mensajes dinámicos de estado (`src/ts/catalog.ts`) y guías interactivas (`src/ts/learningModal.ts`) están redactados en español natural de México.
- **Ubicación**: Todas las referencias a Barcelona / España / Europa fueron reemplazadas por **Ciudad de México** (con dirección de ejemplo en Roma Norte, Cuauhtémoc, 06700 Ciudad de México y prefijo telefónico mexicano `+52`).
- **Google Reviews**: Se eliminó por completo el contador de reseñas de Google tanto en el encabezado de escritorio como en el menú lateral móvil, ajustando la alineación vertical del header a `align-items: center`.

## 2. Tipografía
- **Serif editorial (`--font-display`)**: `Playfair Display` (500, 600, 700) mediante Google Fonts con respaldo local `Georgia, 'Times New Roman', serif`.
- **Sans de interfaz (`--font-sans`)**: `Inter` (400, 500, 600, 700) con respaldo de fuentes nativas del sistema.

## 3. Activos Visuales Locales
- **Fotografía de estudio (`public/images/*.jpg`)**: Siete fotografías progresivas en JPEG adaptadas al encuadre, iluminación cálida y formato comparativo 50/50 de la referencia (`hero-treatment.jpg`, `standard-*.jpg`, `result-microblading.jpg`, `result-lip-blushing.jpg`).
- **Mapa vectorial de Ciudad de México (`public/images/cdmx-map.svg`)**: Mapa editorial ligero en SVG que muestra Roma Norte, Parque México, Plaza Río de Janeiro, Av. Álvaro Obregón y Av. Insurgentes Sur con marcador de ubicación para **Salud y Arte by Guadalupe Resendez**, sin depender de llaves de API externas.

## 4. Datos de Contacto de Ejemplo
- Los enlaces de WhatsApp (`https://wa.me/525500000000?...`), Instagram (`https://instagram.com/saludyarte.cdmx`) y la dirección exacta (`Calle Colima 220, Roma Norte, Cuauhtémoc, 06700 Ciudad de México`) son marcadores de posición listos para sustituirse por los datos reales del estudio antes de publicar.
