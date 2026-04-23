# Control de Tickets Cafetería - GitHub Pages

Esta versión no usa Python ni base de datos SQLite. Funciona con:

- HTML
- CSS
- JavaScript
- localStorage del navegador
- SheetJS para exportar a Excel

## Archivos

La carpeta debe quedar así:

```text
cafeteria-tickets-github/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Cómo abrirlo en tu computadora

Solo abre `index.html` con doble clic.

También puedes abrir la carpeta con Visual Studio Code y usar la extensión **Live Server**.

## Cómo subirlo a GitHub Pages

### 1. Crear repositorio

En GitHub crea un repositorio llamado, por ejemplo:

```text
cafeteria-tickets
```

Puede ser público o privado.

### 2. Subir archivos

Sube estos archivos a la raíz del repositorio:

```text
index.html
style.css
script.js
README.md
```

### 3. Activar GitHub Pages

1. Entra al repositorio.
2. Ve a **Settings**.
3. En el menú lateral entra a **Pages**.
4. En **Build and deployment**, selecciona:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Guarda.

GitHub te dará una liga parecida a:

```text
https://TU_USUARIO.github.io/cafeteria-tickets/
```

## Importante sobre los datos

Los datos se guardan en el navegador/dispositivo usando localStorage.

Esto significa:

- Si capturas en una tablet, los datos quedan en esa tablet.
- Si abres la página en otra computadora, no aparecerán los mismos tickets.
- Si se borra la caché o datos del navegador, se pueden perder los tickets.

Por eso se recomienda usar el botón:

```text
Descargar respaldo JSON
```

Hazlo al final del día o de la semana.

## Cómo pasar datos a otro dispositivo

En el dispositivo original:

1. Clic en **Descargar respaldo JSON**.
2. Envía ese archivo al otro dispositivo.

En el nuevo dispositivo:

1. Abre la app.
2. Clic en **Importar respaldo**.
3. Selecciona el archivo JSON.

## Exportación a Excel

La app puede exportar:

- reporte diario
- reporte por rango con fecha inicial y fecha final
- reporte mensual

El Excel contiene dos hojas:

1. `Tickets`
2. `Resumen Diario`

El resumen contiene:

- Fecha
- Producción
- Desayunos
- Menú Cant.
- Menú Importe
- Combo
- A la carta
- Didi
- Uber
- Venta Total Día


## Cambios de esta versión

- Se agregó **Fecha inicial** y **Fecha final** para exportar reportes por rango.
- El Excel exportado ahora usa las mismas columnas del formato base:
  - Fecha
  - Ticket/Folio
  - Producción
  - Desayunos
  - Menú Cant.
  - Menú Importe
  - Combo
  - A la carta
  - Didi
  - Uber
  - Total Ticket
- La hoja `Resumen Diario` usa:
  - Fecha
  - Producción
  - Desayunos
  - Menú Cant.
  - Menú Importe
  - Combo
  - A la carta
  - Didi
  - Uber
  - Venta Total Día
