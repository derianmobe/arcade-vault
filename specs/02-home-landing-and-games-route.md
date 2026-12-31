# SPEC 02 — Home de presentación y ruta `/games`

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-12-31
> **Objective:** Poner en `/` la landing de `references/templates/home-about/` y mover la biblioteca de juegos a `/games`.

---

## Scope

**In:**

- `/` muestra la landing de `home.jsx`, con todas sus secciones: hero, "¿Por qué Arcade Vault?", juegos disponibles, estadísticas, actividad en vivo, precios y CTA final.
- Ruta nueva `/games` con la biblioteca actual, sin cambios de aspecto ni de comportamiento.
- Nav de escritorio y menú móvil como en `nav.jsx`: Inicio · Biblioteca · Salón de la Fama · Acerca de.
- "Acerca de" visible, atenuado y no clicable.
- Actualizar los enlaces y redirecciones que hoy apuntan a `/`.
- Animaciones de la plantilla: siluetas flotantes y aparición de secciones al hacer scroll.

**Out of scope (para specs futuros):**

- Página "Acerca de" y formulario de contacto (`about.jsx`). No se crea la ruta `/about`.
- Datos reales en estadísticas, actividad en vivo o ranking.
- Gamepad, temas y demás estilos de `home-about/styles.css` que no usa el home.
- Cambios en el detalle, el reproductor, el acceso o el salón, salvo sus enlaces.
- Juegos jugables, persistencia, autenticación real y backend.

---

## Data model

No hay estructuras persistentes. Los juegos destacados son `GAMES.slice(0, 6)` de `lib/games.ts`.

El contenido fijo de la landing (ventajas, estadísticas, últimas puntuaciones, top de jugadores y preguntas frecuentes) se porta de `home.jsx` como constantes tipadas en `lib/home.ts`.

---

## Navigation

| Ruta               | Pantalla    | Enlace activo                    |
| ------------------ | ----------- | -------------------------------- |
| `/`                | Landing     | Inicio                           |
| `/games`           | Biblioteca  | Biblioteca                       |
| `/games/[id]`      | Detalle     | Biblioteca                       |
| `/games/[id]/play` | Reproductor | Biblioteca                       |
| `/hall-of-fame`    | Salón       | Salón de la Fama                 |
| `/auth`            | Acceso      | Iniciar Sesión (solo menú móvil) |

Destinos:

| Origen                                                        | Destino         |
| ------------------------------------------------------------- | --------------- |
| Logo                                                          | `/`             |
| "VOLVER AL VAULT" en la página 404                            | `/`             |
| "VOLVER AL VAULT" en el detalle y en el fin de juego          | `/games`        |
| "VOLVER A LA BIBLIOTECA" en el salón                          | `/games`        |
| Enviar el formulario de acceso o "JUGAR COMO INVITADO"        | `/games`        |
| "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS" e "INSERTAR MONEDA" | `/games`        |
| "CREAR CUENTA" y "EMPEZAR GRATIS"                             | `/auth`         |
| Cada juego destacado                                          | `/games/[id]`   |
| "VER SALÓN"                                                   | `/hall-of-fame` |

---

## Implementation plan

Antes de cada paso, leer la guía correspondiente en `node_modules/next/dist/docs/` (ver `AGENTS.md`). Usar `/frontend-design` para el trabajo de interfaz (ver `CLAUDE.md`).

1. Crear `app/games/page.tsx`, que renderiza `components/library.tsx`. La biblioteca queda disponible en `/games` y todavía en `/`.
2. Apuntar a `/games` los enlaces y redirecciones de la tabla: `app/games/[id]/page.tsx`, `components/game-player.tsx`, `components/hall-of-fame.tsx` y `components/auth-form.tsx`.
3. Portar a `app/globals.css` los estilos del home desde `references/templates/home-about/styles.css`: hero, siluetas, secciones, tarjetas, estadísticas, actividad, precios, CTA final, `.reveal` y sus `@keyframes` y media queries.
4. Crear `lib/home.ts` y `components/home.tsx` (más los subcomponentes necesarios) y sustituir el contenido de `app/page.tsx` por la landing.
5. Actualizar `components/nav.tsx`: enlaces "Inicio", "Biblioteca" (`/games`) y "Acerca de" atenuado, con los estados activos de la tabla.

Condiciones de la landing:

- La aparición al hacer scroll usa un `IntersectionObserver` en un componente cliente, que se desconecta en la limpieza del efecto y funciona al volver a `/` (`cacheComponents` usa `<Activity>`).
- El resto de la landing se renderiza en el servidor.
- El contenido es visible sin JavaScript y con `prefers-reduced-motion`. Con movimiento reducido no hay animaciones.
- Los elementos que en la plantilla usan `onClick` para navegar son `<Link>`.

---

## Acceptance criteria

**Rutas y navegación**

- [x] `/` muestra la landing y `/games` la biblioteca con los 8 juegos, entrando directamente por URL.
- [x] En `/games`, la búsqueda, los filtros y "NO HAY RESULTADOS" funcionan como antes.
- [x] El nav muestra Inicio, Biblioteca, Salón de la Fama y Acerca de, en escritorio y en el menú móvil.
- [x] El enlace activo coincide con la tabla de rutas.
- [x] "Acerca de" se ve atenuado, no responde al clic ni recibe foco, y tiene `aria-disabled="true"`.
- [x] Cada enlace y redirección lleva al destino de la tabla.

**Landing**

- [x] Se ven las siete secciones en el orden de la plantilla.
- [x] "JUEGOS DISPONIBLES AHORA" muestra los 6 primeros juegos.
- [x] Las secciones aparecen al hacer scroll, también al volver a `/` desde otra ruta.
- [x] Con `prefers-reduced-motion`, todo el contenido es visible y sin animaciones.

**Calidad**

- [x] `npm run lint` termina sin errores.
- [x] `npx next typegen && npx tsc --noEmit` termina sin errores.
- [x] `npm run build` termina sin errores.
- [x] La consola del navegador no muestra errores ni avisos de hidratación.
- [x] La landing coincide con la plantilla a 1280 px y 375 px.
- [x] El nav no se desborda a 375 px ni entre 720 px y 1280 px.

---

## Decisions

- **Sí:** la biblioteca vive en `/games`, junto al detalle y el reproductor, que ya cuelgan de ahí.
- **No:** redirigir `/` a `/games`. `/` pasa a ser la landing.
- **Sí:** "Acerca de" visible pero sin enlace.
- **No:** página "Próximamente" ni enlace a un 404.
- **Sí:** portar todas las secciones, con datos inventados como en el SPEC 01.
- **Sí:** tras el acceso ir a `/games`, para elegir juego directamente.
- **Sí:** mantener el nombre "Biblioteca" en el nav, como en la plantilla.
- **Sí:** portar solo los estilos que usa el home. Los de "Acerca de" irán con su spec.

---

## Risks

| Riesgo                                                                                               | Mitigación                                                                   |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Con cuatro enlaces, el nav puede desbordarse en anchos intermedios.                                  | Comprobar esos anchos y pasar antes al menú móvil si hace falta.             |
| Las secciones `.reveal` empiezan invisibles y pueden quedarse así si el observador no se ejecuta.    | Ocultarlas solo cuando hay JavaScript y movimiento permitido.                |
| Los estilos de `home-about/styles.css` pueden diferir de clases que ya existen en `app/globals.css`. | Añadir solo lo que falte y revisar que las pantallas del SPEC 01 no cambian. |
