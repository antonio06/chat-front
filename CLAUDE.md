# chat-front

Cliente web de un chat: React 16 + TypeScript, estilos con Emotion y socket.io-client 2.
El servidor está en otro repositorio, `antonio06/chat-back`. Los cambios del servidor se hacen allí, no aquí.

## Comandos

- `npm install`: falla en un clon limpio, porque `per-env` apunta a un repositorio de GitHub que no es público
- `npm start`: servidor de desarrollo en http://localhost:3001 (webpack-dev-server)
- `npm run build`: compila en `dist/`. Solo existe la configuración de desarrollo
- `npx tsc --noEmit -p . --listFiles false --diagnostics false`: comprueba tipos
- `npx tslint -c tslint.json 'src/**/*.ts*'`: lint
- No hay tests. `npm test` falla siempre

Para usar la aplicación, chat-back tiene que estar arrancado: HTTP en el puerto 3000 y sockets en el 8080.
Las URL están escritas en `src/api/user/urls.ts` y `src/socket.tsx`.

## Estructura

- `src/api/`: modelos, URL, llamadas HTTP y nombres de los eventos de socket
- `src/socket.tsx`: contexto de React que abre y comparte la conexión
- `src/components/chat-room/`: la pantalla. `*-container.tsx` guarda estado y efectos; el resto son componentes de presentación
- Cada componente tiene su carpeta con `index.ts`, `nombre.tsx` y `nombre.styles.ts`
- `room/mappers.ts` convierte modelos de la API en el `view-model` de la vista

## Contrato con chat-back

Estos archivos tienen una copia equivalente en chat-back. Si cambia uno, avisa de que hay que cambiar el otro:

- `src/api/socket-events.ts` ↔ `src/constants/socketEvents.ts`
- `src/api/models/` ↔ `src/models/`
- `ErrorMessage` en `src/api/models/error.ts` ↔ los códigos que emite el servidor

`POST /addUser` con `{ userName }` devuelve `{ id, userName }` o `{ error: { name, message } }`.
El socket se abre con `query: { userId }`.

socket.io-client 4 no conecta con un servidor socket.io 2. No subas esta librería sin comprobar la versión de chat-back.

## Forma de trabajar

- Todo problema se registra como issue antes de arreglarlo: errores, dependencias, colores y posibles fallos. Usa la skill `gestionar-issues`
- Cada issue se resuelve en su propia rama local, creada desde `master` actualizado. Nunca se hace commit en `master`
- Si durante una tarea aparece otro problema, se registra en una issue nueva y no se arregla en la misma rama
- Las ramas `feature/Implement_web_design` y `feature/Create_testing_structure` guardan el rediseño, que se recuperará por partes sobre `master` después de actualizar las dependencias. No las fusiones ni las borres

## Convenciones

- Exportaciones con nombre, nunca `export default`
- Comillas simples, punto y coma, coma final en multilínea, líneas de 120 caracteres como máximo
- Línea en blanco antes de `return`
- Estilos con la prop `css` de Emotion y valores de `src/theme.ts`
- Código, commits y textos de la interfaz en inglés. Issues en español
