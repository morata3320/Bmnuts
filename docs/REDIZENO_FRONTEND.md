# Rediseño de BM Nuts

La actualización reorganiza Inicio, catálogo, fichas y Quiénes somos sobre la SPA existente. La dirección visual usa las referencias adjuntas y toma de [El Granero de Lima](https://elgranerodelima.pe/) el principio de alternar superficies y jerarquizar categorías. Las imágenes de la interfaz proceden del proyecto y del paquete suministrado.

- `src/main.tsx` y `src/style.css` reúnen la navegación, búsqueda, catálogo, detalles, portada y páginas institucionales.
- `src/components/editorial.tsx` contiene el mosaico, el selector de ingredientes y la reproducción del stand. Las colecciones usan una cuadrícula que se apila en móvil.
- `src/catalog.ts`, `src/data/condimentImages.ts` y `src/data/productImagePresentation.ts` integran los recursos por ID y slug.
- `src/redesign.test.tsx` cubre las imágenes, la búsqueda y el stand. `scripts/redesign-visual-qa.mjs` genera las capturas en `../tmp/redizeno/capturas`.

## Inventario y rutas

La comparación de los 345 registros antes y después conserva IDs, slugs, variantes, precios aprobados, unidades, categorías, modalidades y políticas de disponibilidad. Nuez mantiene `BMN-007` y `/producto/nuez-comun`. Sus búsquedas admiten también «nuez común». El código de dominio de granel permanece intacto. La ficha omite las fracciones normales por debajo del mínimo y abre en una libra cuando está habilitada.

Se mantienen las rutas de Inicio, catálogo y categorías, fichas, combinaciones, Quiénes somos y Contacto. El build conserva `_redirects` con el fallback a `index.html`.

## Imágenes pendientes

Se integraron 66 ilustraciones WebP cuadradas. Tres archivos quedan pendientes de confirmar su ficha y presentación, comino molido, cardamomo en pepa y sal marina en grano. Cuatro no tienen ficha pública exacta, comino en grano, cúrcuma molida, azafrán en hebras y salvia.

Maní salado, haba de dulce, pasa negra, arándano negro y ciruela pasa muestran el marcador de fotografía pendiente hasta contar con sustituciones aprobadas. Se conservan sus archivos históricos y el marcador anterior de dátil sin pepa.

Los anexos de revisión, referencias y mapas de auditoría se consultaron desde la carpeta de trabajo externa al sitio.
