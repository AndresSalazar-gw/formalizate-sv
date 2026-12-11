# Sistema de diseño de Forma

Primera biblioteca portable para el frontend. Usa HTML y CSS nativos: todavía no impone React, Next.js ni otro framework.

## Archivos

- `tokens.json`: decisiones de marca, color, tipografía, espacio y accesibilidad.
- `tokens.css`: variables semánticas con apariencia clara y oscura.
- `components.css`: botones, audio, preguntas, opciones, campos, pasos, tarjetas, ayuda y estados.
- `index.html`: catálogo interactivo sin dependencias de red.
- `sources/21st-provenance.json`: conexión, consultas y procedencia de las referencias de 21st.
- `validation.json`: resultados estáticos y límites de las comprobaciones.

## Usarlo

Incluya `tokens.css` antes de `components.css` y agregue la clase `forma` al contenedor o al `body`. Combine las clases `forma-stack`, `forma-row`, `forma-card`, `forma-button` y sus variantes. El catálogo contiene ejemplos completos que se pueden copiar.

Abra `index.html` en un navegador. Para una vista local también puede servir esta carpeta con `python3 -m http.server 8766 --bind 127.0.0.1` y abrir `http://127.0.0.1:8766/`. No hay compilación ni paquetes obligatorios.

El tema sigue al equipo por defecto. `data-theme="light"` y `data-theme="dark"` permiten una elección explícita. La escala parte de 18 px para el contenido y no reduce controles a menos de 48 px de alto.

## Criterios de producto

Una pregunta por pantalla; opciones con controles nativos, texto, símbolos y audio. Los símbolos del catálogo son muestras y deben probarse con las personas que usarán Forma. Una imagen o un icono no reemplaza el acompañamiento para quien no lee.

El texto habla de usted, usa frases cortas y explica primero para qué sirve la acción. Los nombres legales se introducen solo cuando ayuden a tomar una decisión y se acompañan de un ejemplo.

La fotografía humana del proyecto debe mostrar negocios cotidianos con dignidad y un contexto reconocible. Una fotografía generada no se presenta como una persona real de soporte o testimonio.

## Estados separados

- Aprendizaje: la persona escuchó o entendió la explicación.
- Preparación: la persona reunió información o documentos.
- Gestión: la persona declara haber presentado algo.
- Confirmación oficial: existe evidencia verificable y una fuente que corresponde a ese caso.

No convertir progreso de aprendizaje en porcentaje de formalización, aprobación o cumplimiento legal. El catálogo muestra ejemplos de interfaz, no determina obligaciones ni realiza trámites.

## Accesibilidad

Texto principal con objetivo mínimo 4.5:1; límites de controles con objetivo mínimo 3:1; foco visible; objetivos táctiles de 48 px; reflujo desde 320 px y soporte de movimiento reducido. Las fuentes no dependen de descargas. La voz usa únicamente voces locales en español disponibles en el navegador y tiene un estado de error repetible. No activa micrófono ni envía grabaciones.

Las comprobaciones estáticas no reemplazan pruebas de navegador, teclado, lector de pantalla, zoom y uso con personas de poca lectura. Vea `validation.json` para conocer qué se comprobó realmente.

## Procedencia

La identidad y la implementación de Forma son originales, basadas en el brief del usuario, el moodboard compartido y las referencias visuales Portrait y Fixa. La consulta oficial de 21st se registra en `sources/21st-provenance.json`; cualquier fuente recuperada o revisión ejecutada se identifica allí. No se copian logos ni imágenes de los referentes.

Fuentes de referencia: [21st MCP y CLI](https://docs.21st.dev/mcp), [Portrait](https://portrait.so/), [Fixa](https://fixaplan.com/). La información de atención de [CONAMYPE](https://www.conamype.gob.sv/ventanilla-integrada-de-tramites-empresariales/informacion-general/) se enlaza como canal oficial y no como alianza del proyecto.
