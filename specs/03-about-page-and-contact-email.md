# SPEC 03 — Página "Acerca de" y envío del formulario de contacto

> **Status:** Implemented
> **Depends on:** SPEC 02
> **Date:** 2026-12-31
> **Objective:** Crear `/about` igual que `about.jsx` de `references/templates/home-about/`, con un formulario de contacto que envía un correo real mediante Resend.

---

## Scope

**In:**

- Ruta nueva `/about`, visualmente igual a la plantilla: hero con la misión, tres tarjetas destacadas, divisor de píxeles y sección de contacto.
- "Acerca de" pasa a ser un enlace en el nav de escritorio y en el menú móvil, con estado activo en `/about`.
- Envío real del formulario con Resend: un solo correo al buzón del equipo.
- Estados que la plantilla no tiene: "enviando" y "error", con el estilo de terminal de la plantilla.
- Protección contra spam: campo trampa (honeypot), validación en el servidor y longitud máxima.
- Variables de entorno documentadas en `.env.example`.

**Out of scope (para specs futuros):**

- Dominio propio verificado en Resend.
- Correo de confirmación al jugador.
- Límite de envíos por IP y CAPTCHA.
- Guardar los mensajes en una base de datos.
- Plantillas HTML de correo.
- Gamepad, temas y demás estilos de `home-about/styles.css` que no usa esta página.

---

## Data model

No hay estructuras persistentes. `lib/contact.ts` define lo que comparten el formulario y el servidor:

```ts
export type ContactInput = {
  name: string;
  email: string;
  message: string;
  website: string; // honeypot: las personas lo dejan vacío
};

export type ContactResult = { ok: true } | { ok: false };

export const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 } as const;
```

Variables de entorno, solo de servidor (sin prefijo `NEXT_PUBLIC_`):

| Variable           | Contenido                                   |
| ------------------ | ------------------------------------------- |
| `RESEND_API_KEY`   | Clave de API de Resend.                     |
| `CONTACT_TO_EMAIL` | Buzón que recibe los mensajes del contacto. |

Sin dominio verificado, `CONTACT_TO_EMAIL` tiene que ser el correo de la cuenta de Resend.

El correo enviado:

| Campo    | Valor                                    |
| -------- | ---------------------------------------- |
| From     | `Arcade Vault <onboarding@resend.dev>`   |
| To       | `CONTACT_TO_EMAIL`                       |
| Reply-To | Correo escrito en el formulario          |
| Subject  | `[Arcade Vault] Mensaje de {nombre}`     |
| Cuerpo   | Texto plano con nombre, correo y mensaje |

---

## UX and states

| Estado   | Qué se ve                                                                                                             |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| Inicial  | Formulario de la plantilla.                                                                                           |
| Vacíos   | El formulario tiembla 400 ms y no se envía nada, como en la plantilla.                                                |
| Enviando | Botón deshabilitado con el texto "ENVIANDO…".                                                                         |
| Éxito    | Terminal verde de la plantilla, con el nombre en mayúsculas y "ENVIAR OTRO MENSAJE", que vacía el formulario.         |
| Error    | Terminal igual a la de éxito, en magenta: "> NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO." y botón "REINTENTAR". |

"REINTENTAR" vuelve al formulario con lo escrito intacto. El estado de error cubre fallos de Resend, de red, de configuración y de validación en el servidor.

Si el correo tiene un formato inválido, actúa la validación nativa del navegador, como en la plantilla.

---

## Implementation plan

Antes de cada paso, leer la guía correspondiente en `node_modules/next/dist/docs/` (ver `AGENTS.md`). Usar `/frontend-design` para el trabajo de interfaz (ver `CLAUDE.md`).

1. Portar a `app/globals.css` los estilos de la sección "ABOUT PAGE" de `references/templates/home-about/styles.css`, añadiendo solo las clases y `@keyframes` que falten.
2. Crear `app/about/page.tsx` y `components/about.tsx` con el hero, las tarjetas (iconos SVG incluidos), el divisor y la columna de introducción del contacto. Extender `components/reveal.tsx` para que también pueda renderizar un `div` (divisor).
3. Crear `components/contact-form.tsx` (cliente) con el formulario, el temblor y la terminal de éxito, todavía sin envío real. La página queda igual que la plantilla.
4. Actualizar `components/nav.tsx`: "Acerca de" pasa a `<Link href="/about">` con clase activa, en escritorio y móvil. Comprobar que el estilo `aria-disabled` queda sin usos y quitarlo si es así.
5. Instalar `resend`. Crear `.env.example` y añadir `!.env.example` a `.gitignore`, que hoy ignora `.env*`.
6. Crear `lib/contact.ts` (tipos, límites y validación) y `app/about/actions.ts` con una Server Action que valida, descarta el honeypot y envía con Resend.
7. Conectar el formulario con la acción y añadir los estados "enviando" y "error".

Condiciones:

- Todo se renderiza en el servidor salvo el formulario y la aparición al hacer scroll.
- El cliente de Resend se crea dentro de la acción, para que `npm run build` funcione sin variables de entorno.
- La acción comprueba el campo `error` que devuelve Resend (no lanza excepción ante errores de la API) y también captura excepciones.
- Si el honeypot llega relleno, la acción responde éxito sin enviar nada.
- El honeypot está fuera de la vista, sin foco (`tabIndex={-1}`), sin autocompletado y oculto a lectores de pantalla.
- El temporizador del temblor se limpia al desmontar u ocultar la página (`cacheComponents` usa `<Activity>`).

---

## Acceptance criteria

**Página y navegación**

- [x] `/about` carga entrando directamente por URL.
- [x] La página coincide con la plantilla a 1280 px y 375 px.
- [x] El divisor y la sección de contacto aparecen al hacer scroll, también al volver a `/about` desde otra ruta.
- [x] Con `prefers-reduced-motion`, todo el contenido es visible y sin animaciones.
- [x] "Acerca de" navega a `/about` y se marca como activo, en escritorio y en el menú móvil.

**Formulario**

- [x] Con algún campo vacío o solo con espacios, el formulario tiembla y no se envía nada.
- [x] Un correo con formato inválido no se envía.
- [x] Los campos no aceptan más de 80, 254 y 2000 caracteres, y el servidor rechaza lo que los supere.
- [x] Durante el envío, el botón está deshabilitado y muestra "ENVIANDO…".
- [x] Un envío válido llega a `CONTACT_TO_EMAIL` con el asunto, el cuerpo y el Reply-To de la tabla.
- [x] Tras un envío correcto se ve la terminal de éxito, y "ENVIAR OTRO MENSAJE" deja el formulario vacío.
- [x] Con una `RESEND_API_KEY` inválida o ausente se ve la terminal de error, y "REINTENTAR" conserva lo escrito.
- [x] Con el honeypot relleno se ve éxito y no llega ningún correo.
- [x] La clave de API no aparece en el JavaScript que recibe el navegador.

**Calidad**

- [x] `npm run lint` termina sin errores.
- [x] `npx next typegen && npx tsc --noEmit` termina sin errores.
- [x] `npm run build` termina sin errores, también sin variables de entorno.
- [x] La consola del navegador no muestra errores ni avisos de hidratación.
- [x] `.env.example` está en el repositorio y ningún archivo con la clave real lo está.

---

## Decisions

- **Sí:** Server Action para el envío. **No:** Route Handler, porque nadie más consume el envío.
- **Sí:** remitente `onboarding@resend.dev`, porque no hay dominio verificado. El destino va en una variable de entorno.
- **No:** confirmación al jugador. Requiere dominio y permitiría enviar correo a direcciones ajenas.
- **Sí:** estados "enviando" y "error" con el estilo de terminal, aunque la plantilla no los tenga.
- **Sí:** honeypot y límites. **No:** límite por IP, que requiere un almacén externo.
- **Sí:** correo en texto plano, para no insertar contenido del usuario en HTML.
- **Sí:** el formulario conserva su estado al navegar fuera y volver, comportamiento propio de `cacheComponents`.
- **Sí:** portar solo los estilos que usa esta página.

---

## Risks

| Riesgo                                                                   | Mitigación                                                                    |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Un bot que evite el honeypot puede agotar la cuota de Resend.            | Aceptado en este spec. Añadir límite por IP si ocurre.                        |
| Sin dominio, el envío falla si `CONTACT_TO_EMAIL` no es el de la cuenta. | Documentarlo en `.env.example` y registrar el error de Resend en el servidor. |
| Los correos desde `onboarding@resend.dev` pueden caer en spam.           | Revisar la carpeta de spam al probar. Verificar un dominio más adelante.      |
| Los estilos de la plantilla pueden chocar con clases ya existentes.      | Añadir solo lo que falte y revisar que las demás pantallas no cambian.        |
