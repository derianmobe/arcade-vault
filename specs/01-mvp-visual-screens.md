# SPEC 01 — MVP visual de Arcade Vault

> **Status:** Implemented
> **Depends on:** Ninguno (los estilos globales ya están en `app/globals.css`)
> **Date:** 2026-12-31
> **Objective:** Portar a Next.js todas las pantallas de `references/templates/` como MVP solo visual, sin juegos ni persistencia.

---

## Scope

**In:**

- Cinco pantallas, cada una con su ruta real del App Router:

| Ruta                 | Pantalla                      | Plantilla         |
| -------------------- | ----------------------------- | ----------------- |
| `/`                  | Biblioteca                    | `library.jsx`  |
| `/games/[id]`       | Detalle del juego             | `game-detail.jsx`     |
| `/games/[id]/play` | Reproductor                   | `game-player.jsx` |
| `/auth`            | Iniciar sesión / crear cuenta | `auth.jsx`        |
| `/hall-of-fame`             | Salón de la Fama              | `hall-of-fame.jsx`       |

- Barra de navegación, menú móvil y pie de página compartidos en el layout (`nav.jsx`, `app.jsx`).
- Datos de prueba tipados, portados de `data.jsx`.
- Estado de interfaz: búsqueda, filtros por categoría, pestañas, menú móvil, inclinación de las tarjetas y estado vacío.
- Partida simulada en el reproductor: puntuación que sube sola, pausa, fin de juego, modal y reinicio.
- Sesión falsa en memoria, que se pierde al recargar.

**Out of scope (para specs futuros):**

- Cualquier juego jugable o controles de juego.
- Persistencia de cualquier tipo (`localStorage`, cookies, base de datos).
- Autenticación real y acceso con Google o GitHub.
- Puntuaciones reales, ranking y contador de créditos funcional.
- API, Server Actions o backend.
- Internacionalización. La interfaz es solo en español.
- Rediseño visual respecto a la plantilla.

---

## Data model

Todo son datos estáticos en `lib/`. No se guarda nada.

```ts
// lib/games.ts
export type Category = 'ARCADE' | 'PUZZLE' | 'SHOOTER' | 'VERSUS';

export type Game = {
  id: string; // slug usado en la URL, p. ej. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string; // clase CSS, p. ej. "cover-bricks"
  color: 'cyan' | 'magenta' | 'yellow' | 'green';
  best: number;
  plays: string; // p. ej. "12.4K"
};

export const GAMES: Game[]; // los 8 juegos de data.jsx
export const CATS: readonly ('TODOS' | Category)[];

// lib/scores.ts
export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // DD/MM/AAAA
};

export function seededScores(seed: number, count?: number): ScoreRow[];
```

Sesión en memoria, en un contexto de React montado en el layout:

```ts
type User = { name: string } | null; // name en mayúsculas, máximo 10 caracteres
```

Convenciones:

- Los números se formatean con `toLocaleString("es-ES")`.
- `seededScores` es determinista y usa las mismas semillas que la plantilla, para que servidor y cliente pinten lo mismo.

---

## Implementation plan

Antes de cada paso, leer la guía correspondiente en `node_modules/next/dist/docs/` (ver `AGENTS.md`).

1. Crear `lib/games.ts` y `lib/scores.ts` portando `data.jsx`. Comprobar con el type check.
2. Crear `components/session-provider.tsx`, `components/nav.tsx` y `components/footer.tsx`, y montarlos en `app/layout.tsx`. `Nav` va dentro de `<Suspense>` porque usa `usePathname`.
3. Crear `components/library.tsx` y `components/game-card.tsx`, y sustituir el contenido de `app/page.tsx` por la biblioteca.
4. Crear `app/games/[id]/page.tsx` con `generateStaticParams`, `notFound()` para ids desconocidos y la tabla de mejores puntuaciones.
5. Crear `components/game-player.tsx` y `app/games/[id]/play/page.tsx` con HUD, pantalla CRT y partida simulada.
6. Añadir a `components/game-player.tsx` el modal de fin de juego, con "guardar puntuación" solo visual y reinicio.
7. Crear `components/auth-form.tsx` y `app/auth/page.tsx`, conectados a la sesión en memoria.
8. Crear `components/hall-of-fame.tsx` y `app/hall-of-fame/page.tsx` con pestañas, podio, tabla y la fila "tu mejor marca".

Estilos, en todos los pasos:

- Reusar las clases que ya existen en `app/globals.css`, y corregirlas si no coinciden con la plantilla.
- Usar utilidades de Tailwind para lo demás, incluido lo que la plantilla resuelve con `style={{…}}`.

---

## Acceptance criteria

**Navegación**

- [ ] Las cinco rutas cargan directamente por URL.
- [ ] `/games/no-existe` y `/games/no-existe/play` muestran la página 404.
- [ ] El enlace "Biblioteca" aparece activo en `/`, en el detalle y en el reproductor.
- [ ] El enlace "Salón de la Fama" aparece activo en `/hall-of-fame`.
- [ ] El menú móvil se abre, y se cierra al elegir un enlace o pulsar el fondo.
- [ ] El botón atrás del navegador vuelve a la pantalla anterior.

**Biblioteca y detalle**

- [ ] La biblioteca muestra los 8 juegos.
- [ ] La búsqueda filtra por título sin distinguir mayúsculas y se combina con la categoría.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] La tarjeta y su botón "JUGAR" llevan al detalle del juego.
- [ ] El detalle muestra 10 puntuaciones y "JUGAR AHORA" lleva al reproductor.

**Reproductor**

- [ ] La puntuación sube sola.
- [ ] "PAUSA" detiene la puntuación y muestra "EN PAUSA". "REANUDAR" la continúa.
- [ ] "FIN" detiene la puntuación y abre el modal con la puntuación final.
- [ ] "GUARDAR PUNTUACIÓN" muestra "PUNTUACIÓN GUARDADA" y no guarda nada.
- [ ] "JUGAR DE NUEVO" deja puntuación 0, 3 vidas y nivel 01.
- [ ] Salir del reproductor y volver a entrar empieza una partida nueva.

**Acceso y salón**

- [ ] La pestaña "CREAR CUENTA" añade el campo de correo.
- [ ] Enviar el formulario vuelve a `/` y el nav muestra el nombre (`PLAYER1` si el campo está vacío).
- [ ] "JUGAR COMO INVITADO" vuelve a `/` sin sesión.
- [ ] Los botones de Google y GitHub no hacen nada.
- [ ] Pulsar el nombre en el nav cierra la sesión.
- [ ] Recargar la página cierra la sesión.
- [ ] El salón muestra una pestaña por juego, un podio de 3 y una tabla de 12 filas.
- [ ] La fila "TU MEJOR MARCA" aparece solo con sesión.

**Calidad**

- [ ] `npm run lint` termina sin errores.
- [ ] `npx next typegen && npx tsc --noEmit` termina sin errores.
- [ ] `npm run build` termina sin errores.
- [ ] La consola del navegador no muestra errores ni avisos de hidratación.
- [ ] Cada pantalla coincide con la plantilla en escritorio (1280 px) y móvil (375 px).

---

## Decisions

- **Sí:** rutas reales del App Router. Dan URLs compartibles y botón atrás nativo.
- **No:** navegación por hash en una sola página, como la plantilla. Habría que rehacerla después.
- **Sí:** solo estado de interfaz. El MVP es visual.
- **No:** `localStorage` como en la plantilla (`av_user`, `av_scores`). La persistencia tendrá su propio spec.
- **Sí:** sesión falsa en memoria, para poder ver los estados con usuario.
- **Sí:** mantener la partida simulada. Permite revisar el HUD, la pausa y el modal.
- **Sí:** reusar las clases de `app/globals.css` y usar Tailwind para lo demás.
- **No:** reescribir los estilos ya migrados como utilidades. Mucho trabajo y riesgo de diferencias.
- **Sí:** componentes en `components/` y datos en `lib/`. `app/` queda para rutas.
- **Sí:** usar `<Link>` donde la plantilla usa `onClick` para navegar. Es accesible y permite prefetch.
- **Sí:** un solo spec. Todo es capa visual y cada paso deja la app funcionando.

---

## Risks

| Riesgo                                                                                                                                          | Mitigación                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Con `cacheComponents`, las rutas ocultas conservan su estado (`<Activity>`). El reproductor o el menú móvil podrían reaparecer como se dejaron. | Reiniciar ese estado en la limpieza de un `useLayoutEffect`. El intervalo de la simulación se limpia en la de su efecto. |
| `usePathname` en el layout suspende en rutas con parámetros no prerenderizados, como un id desconocido.                                         | `Nav` dentro de `<Suspense>` y `generateStaticParams` en las rutas de juego.                                             |
| Sin Preflight de Tailwind, los enlaces y botones conservan estilos del navegador. Cambiar `div` por `<Link>` puede alterar el aspecto.          | Ajustar las clases en `app/globals.css` y comparar contra la plantilla.                                                  |

---

## What is **not** in this spec

- Juegos jugables.
- Persistencia.
- Autenticación real.
- Puntuaciones y ranking reales.
- Backend.

Cada uno irá en su propio spec.
