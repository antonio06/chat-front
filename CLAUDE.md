# chat-front

Cliente web de un chat: entras con un nombre, ves los mensajes en tiempo real y escribes.
React 16 + TypeScript 3 + webpack 4 + Emotion 10 + socket.io-client 2. El servidor está en otro repositorio, `antonio06/chat-back`: sus cambios se hacen allí, no aquí.

## Idioma
- Respóndeme en español. El código, los nombres, los comentarios, los textos de la interfaz, los mensajes de commit y los issues van en inglés.

## Comandos
- `npm install`: falla en un clon limpio si no tienes acceso a `github.com/crsanti/per-env`, la dependencia de la que tiran `start` y `build`.
- `npm start`: servidor de desarrollo en http://localhost:3001. Lo arranca Antonio, no Claude (ver Reglas).
- `npm run build`: compila en `dist/`. Solo existe la configuración de desarrollo.
- `npx tsc --noEmit -p . --listFiles false --diagnostics false`: comprueba los tipos. Sin las dos últimas opciones imprime cientos de líneas.
- `npx tslint -c tslint.json "src/**/*.ts*"`: lint. Los avisos no cambian el código de salida: lee lo que imprime.
- No hay tests. `npm test` falla siempre.

Para usar la aplicación, chat-back tiene que estar arrancado: HTTP en el puerto 3000 y sockets en el 8080.

## Antes de dar una tarea por terminada
1. Comprobación de tipos sin errores. El hook `typecheck-on-stop.mjs` la repite al final de cada turno si hay cambios sin commit en `src/`.
2. Lint sin avisos nuevos.
3. `npm run build` sin errores, una sola vez, cuando el código ya está acabado. Con webpack 4 puede necesitar Node 16: si falla con `digital envelope routines::unsupported`, el fallo es de la versión de Node y no del código. No cambies nada para esquivarlo y dime que la build queda sin comprobar.
4. Lanza el subagente `code-reviewer` (`.claude/agents/code-reviewer.md`) y espera a que termine. Pásale solo el enunciado de la tarea (y el número del issue, si lo hay), sin tu explicación de los cambios. Enséñame sus hallazgos sin aplicarlos: yo decido cuáles se arreglan.
5. Si has cambiado el comportamiento visible o la conexión, dime qué probar en el navegador: entrar con dos usuarios en dos pestañas y enviar un mensaje desde cada una es la prueba básica.

Si la tarea solo cambia archivos `.md` fuera de `.claude/`, no hace falta ninguno de estos pasos. Si solo cambia archivos de `.claude/`, basta con el 4.

## Arquitectura (respétala)
- `src/api/`: modelos, URL, llamadas HTTP y nombres de los eventos de socket.
- `src/socket.tsx`: contexto de React que abre y comparte la conexión. Los componentes usan `SocketContext`, no crean conexiones propias.
- `src/components/chat-room/`: la pantalla. Los `*-container.tsx` guardan estado y efectos; el resto son componentes de presentación, que solo reciben props.
- Cada componente tiene su carpeta con `index.ts`, `<name>.tsx` y `<name>.styles.ts`.
- `room/mappers.ts` convierte los mensajes de la API en el `view-model` de la vista.

## Contrato con chat-back
Estos archivos tienen una copia equivalente en chat-back. Si cambias uno, avísame de que hay que cambiar el otro:
- `src/api/socket-events.ts` ↔ `src/constants/socketEvents.ts`
- `src/api/models/` ↔ `src/models/`
- `ErrorMessage` (`src/api/models/error.ts`) ↔ los códigos de error que emite el servidor

`POST /addUser` con `{ userName }` devuelve `{ id, userName }` o `{ error: { name, message } }`. El socket se abre con `query: { userId }`.

## Convenciones de código
- Exports nombrados, nunca `export default`.
- Archivos en kebab-case.
- Comillas simples, punto y coma, coma final en multilínea, 120 caracteres por línea y línea en blanco antes de `return`.
- Estilos con la prop `css` de Emotion. Los colores y la fuente salen de `src/theme.ts`: no los escribas en los componentes.
- Los archivos nuevos van con finales de línea LF y salto de línea al final.

## Gotchas
- socket.io-client 4 no conecta con un servidor socket.io 2. No lo actualices sin comprobar la versión de chat-back.
- `showModal` funciona al revés: con `true`, el modal se oculta.
- Las URL de chat-back están escritas en `src/api/user/urls.ts` y `src/socket.tsx`.

## Ramas
- Una tarea, un issue, una rama. Al empezar, crea la rama desde `master` con `git switch -c <tipo>/<descripcion-corta>`.
  Tipos: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`. Ejemplo: `fix/duplicated-socket-connection`.
- Antes de crearla, comprueba con `git status` que estás en `master` y sin cambios pendientes. Si no, para y avísame. No hagas `git pull`: lo hago yo antes de empezar.
- Nunca hagas commit, push ni merge, ni abras pull requests: los hago yo. Deja los cambios sin commit.
- El backlog vive en los issues de GitHub. Para añadir uno usa la skill `backlog-item`.
- Si la tarea resuelve un issue, dame `Closes #N` para la descripción del PR. Si solo lo resuelve en parte, no lo pongas y dime qué queda pendiente.
- Si durante una tarea encuentras un problema fuera de su alcance, no lo arregles: propónmelo y, si te digo que sí, usa la skill `backlog-item`.
- `feature/Implement_web_design` y `feature/Create_testing_structure` guardan el rediseño de 2020, que se recuperará por partes cuando las dependencias estén al día. No las fusiones ni las borres.

## Reglas
- No instales dependencias nuevas sin preguntarme antes.
- No cambies la arquitectura de carpetas sin proponérmelo primero en plan mode.
- No arranques servidores en segundo plano ni pares procesos. Para comprobar algo en el navegador, dime qué probar y lo hago yo.
- Si cambian los comandos, las versiones o la estructura, actualiza este archivo en la misma rama.
