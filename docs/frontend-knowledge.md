# Conocimiento del frontend de Forma

Contexto de handoff, actualizado el 10 de diciembre de 2026. Esta documentación reúne decisiones aceptadas y diferencia el prototipo de las capacidades que faltan construir.

El [debrief del frontend](debrief-frontend.md) recorre cada pantalla, sus estados, las decisiones UX/UI y las referencias visuales.

## Propósito y público

Forma busca facilitar la formalización de pequeños negocios, MYPE y emprendimientos de El Salvador. La experiencia ayuda a responder: “¿Qué me toca hacer?”, “¿Qué opciones tengo?”, “¿Qué me recomienda hacer ahora?” y “¿Quién puede ayudarme?”. La orientación cambia según el perfil del negocio.

El usuario principal no necesita conocer términos administrativos, legales o contables. Algunas personas tienen poca lectura o no leen. El producto debe sentirse cercano y tan fácil de comenzar como una llamada, con apoyo visual y auditivo. La referencia a conocimientos de gerencia sirve para explicar el valor educativo; Forma no debe presentarse como equivalente a un grado académico ni como garantía de asesoría profesional individual.

El primer recorrido se concentra en registrar y preparar el negocio. Puede incluir recomendaciones de organización —por ejemplo, anotar ventas y gastos— cuando respondan al objetivo de la persona. Siempre debe mantenerse visible el objetivo de formalización y la razón de cada sugerencia.

## Archivos y fuentes de trabajo

| Ruta | Uso |
|---|---|
| `CLAUDE.md` | Instrucciones iniciales para continuar el frontend con Claude Code. |
| `docs/debrief-frontend.md` | Recorrido end-to-end, razones de UX/UI y referencias visuales. |
| `prototype/forma-conversacion.fragment.html` | Fuente de handoff del prototipo cuando el coordinador la incorpore; fragmento de interfaz con CSS y JavaScript. |
| `design-system/index.html` | Catálogo interactivo de los componentes. |
| `design-system/tokens.json` | Decisiones estructuradas de marca y accesibilidad. |
| `design-system/tokens.css` | Variables semánticas, temas y escala. |
| `design-system/components.css` | Biblioteca portable de componentes nativos. |
| `design-system/validate.py` | Validación estática existente. |
| `design-system/validation.json` | Resultados y comprobaciones aún no ejecutadas del catálogo. |
| `design-system/sources/21st-provenance.json` | Consultas, referencia recuperada y revisión real de 21st. |
| `assets/forma-emprendedora-v1.jpg` | Fotografía para web; existe también el original PNG. |
| `assets/README.md` | Prompt, procedencia y condiciones de uso de la fotografía. |

El origen del prototipo de esta fase es `/Users/jonathancampos/.codex/visualizations/2026/12/11/01a26267-65dc-7380-9143-02696d88453d/forma-conversacion.html`. No confunda este fragmento con una aplicación de producción. Si hay dos copias, confirme cuál recibió los últimos cambios antes de editar y sincronice el handoff explícitamente.

Todavía no se ha seleccionado React, Next.js ni otro framework. La biblioteca usa HTML/CSS nativos y no necesita dependencias de red para su catálogo. No introduzca una arquitectura completa solo para continuar una pantalla.

## Recorrido aceptado

1. **Bienvenida:** explicar un beneficio concreto y ofrecer “Hablar con Forma” o “Prefiero leer y tocar”.
2. **Conversación:** una pregunta a la vez, opciones grandes con dibujo, número y texto, repetición por audio y ayuda “No entiendo la pregunta”.
3. **Resumen:** mostrar y leer todas las respuestas que influyen en la ruta; permitir cambiar una respuesta concreta.
4. **Mis pasos:** mantener visible el objetivo, explicar la recomendación, su beneficio y por qué aparece.
5. **Elección:** preparar la acción por cuenta propia o pedir orientación.
6. **Preparación y ayuda:** lista sencilla, avance declarado, institución/canal pertinente y fuente oficial.

La persona puede detenerse y retomar donde quedó. Si cambia el perfil o las instrucciones asociadas a una tarea, las marcas de preparación anteriores deben revisarse o invalidarse. No conserve un check bajo instrucciones distintas.

## Preguntas del prototipo

Hay ocho preguntas base y una novena condicional. El texto exacto y los identificadores se mantienen en la fuente del prototipo.

| Identificador | Pregunta | Cómo influye |
|---|---|---|
| `stage` | ¿Ya vende o hace trabajos? | Distingue preparación de una idea y negocio que ya opera. |
| `activity` | ¿Qué vende o qué hace? | Determina qué actividad hay que precisar; alimentos abren una revisión propia. |
| `site` | ¿Dónde trabaja? | Ayuda a describir casa, local, internet, mercado o desplazamiento. |
| `place` | ¿Dónde está su negocio? | Prepara la consulta territorial. Los lugares de la muestra no constituyen un directorio completo. |
| `owners` | ¿El negocio es solo suyo? | Identifica quiénes deciden; no elige automáticamente una figura jurídica. |
| `team` | ¿Alguien trabaja con usted? | Activa preguntas sobre la relación de trabajo y la revisión correspondiente. |
| `records` | ¿Ya sacó papeles para su negocio? | Permite reconocer lo que ya existe o lo que la persona no sabe identificar. |
| `office` | ¿Recuerda dónde los sacó? | Solo aparece si `records` es `si`; prepara una consulta usando lo recordado. |
| `goal` | ¿Qué quiere lograr primero? | Conserva el objetivo: registrar el negocio, dar factura, ordenar ventas/gastos o saber por dónde comenzar. |

“No sé” es una respuesta útil. No transforme incertidumbre en incumplimiento ni en exención. Los datos económicos, documentos y detalles sectoriales necesarios para decidir requisitos se pedirán cuando corresponda; el diagnóstico inicial todavía no puede resolverlos todos.

## Lógica actual y límites

La función `step()` del prototipo usa reglas ilustrativas: precisar una actividad poco clara, ordenar ventas/gastos, revisar personas que trabajan con el negocio, aclarar acuerdos entre dueños, preparar una consulta sobre factura, definir una idea o reconocer papeles existentes.

Estas reglas no son un motor legal validado. Una prioridad adicional puede aparecer antes del objetivo elegido; la interfaz debe explicar esa relación y mantener el objetivo visible. La existencia de varios dueños o una persona contratada no debe dar lugar a conclusiones jurídicas automáticas.

Las dos opciones de cada recomendación se conservan y llevan a recorridos distintos: preparación o contacto/ayuda. Las fuentes enlazadas permiten consultar información; no implican que Forma haya presentado una solicitud, consultado un expediente o confirmado un registro.

El lugar y la oficina recordada sirven para preparar la consulta. La oficina competente, dirección, horario, cita, requisitos, costos y plazos requieren verificación antes de mostrarse como definitivos. CONAMYPE es un canal de orientación enlazado, no una alianza establecida del proyecto.

## Estados que deben mantenerse separados

| Estado | Qué significa | Qué no demuestra |
|---|---|---|
| Aprendizaje | La persona escuchó o revisó una explicación. | Que presentó un trámite. |
| Preparación | Reunió información o marcó una acción. | Que una institución la validó. |
| Gestión declarada | La persona indica que presentó algo. | Que fue resuelto favorablemente. |
| Confirmación oficial | Hay evidencia verificable, fuente y aplicación al caso. | Cumplimiento total de todos los procesos del negocio. |

El progreso de una conversación o de aprendizaje nunca se etiqueta como porcentaje de formalización. Use etiquetas escritas y símbolos; el color no puede ser el único indicador.

## Voz, persistencia y capacidades reales

- La llamada es una demostración. Se responde tocando opciones; no hay reconocimiento de voz ni acceso al micrófono.
- La lectura usa Web Speech con voces **locales** en español. Puede no estar disponible en otro navegador o dispositivo; se necesita reintento y una alternativa comprensible.
- No se envían grabaciones. El prototipo no incluye un servicio de llamadas de Forma ni una conexión con un asesor real.
- El estado se conserva mediante el entorno de previsualización cuando está disponible. No existe todavía una cuenta, sincronización en la nube ni un contrato de persistencia para la aplicación futura.
- Los enlaces telefónicos oficiales pueden abrir el teléfono de la persona. No confunda esa acción con una llamada de IA operativa.

Antes de una prueba con personas que no leen, deberá garantizarse una vía de audio o acompañamiento humano. Tener un botón “Escuchar” y dibujos no basta para afirmar que esa necesidad está resuelta.

## Marca, imágenes y accesibilidad

La dirección aceptada combina neutros sobrios con acentos azules de confianza y calma. Se busca espacio, amplitud, pocos controles y trato amable. Los colores, tamaños y componentes nuevos deben partir de los tokens existentes.

Referencias:

- [Moodboard compartido](https://www.canva.com/design/DAHdYGYErZg/kSGoAcn0VSnAFysU4NNUug/edit): bloques limpios, tipografía clara, esquinas suaves y presencia humana. La preferencia explícita del usuario por azul guía la adaptación.
- [Portrait](https://portrait.so/): amplitud, espacio y sensación accesible.
- [Fixa](https://fixaplan.com/): claridad, calma, pocas decisiones a la vez y entrada natural por conversación.
- DoctorSV se mencionó como analogía de preguntas progresivas y consulta; Forma mantiene su propio contexto empresarial y no reproduce funciones médicas.

La foto actual es una emprendedora ficticia generada con ImageGen. Mantenga su proporción 3:2 cuando sea posible, texto alternativo y procedencia. No la convierta en una identidad de soporte ni la presente como testimonio real.

Criterios mínimos: texto base 18 px, contraste de texto principal 4.5:1, límites de controles 3:1, objetivos táctiles 48 px, foco visible, idioma `es-SV`, navegación nativa, reflujo desde 320 px y movimiento reducido. Pruebe la comprensión de los pictogramas con el público; una planta, bolsa o edificio puede no tener el significado que supone el equipo.

## Uso real de 21st

El MCP oficial fue configurado y autenticado; sus herramientas no aparecieron directamente en el catálogo de esta conversación. El agente del sistema de diseño usó la CLI oficial autenticada para buscar tres componentes y recuperar [Onboarding Stepper Progress de shadcnspace](https://21st.dev/@shadcnspace/components/progress-02).

Fue una referencia para contador de pasos y navegación. No se copió el componente React ni se generó la biblioteca con 21st AI. La implementación nativa y la identidad de Forma son originales.

La revisión local de 21st registró cero errores, cero advertencias y 17 sugerencias sobre los hexadecimales que definen los tokens. Se documentaron sin eliminar definiciones legítimas para silenciar el resultado. Esa revisión determinista no equivale a auditoría visual ni investigación de usabilidad. La evidencia exacta está en `design-system/sources/21st-provenance.json`.

## Comprobaciones y siguiente trabajo

El catálogo pasó 22 comprobaciones estáticas de contraste, IDs únicos, referencias de etiquetas, idioma y sintaxis JavaScript. Se pueden repetir con `python3 design-system/validate.py`. El script escribe `validation.json` y requiere Python 3 y Node disponibles.

En el prototipo se comprobó en navegador el paso de ocho a nueve preguntas, la edición de respuestas, el resumen, las dos opciones, preparación guardada, controles de 48 px, reflujo a 320 px y el evento de inicio de lectura de voz. Esto no verifica la comprensión ni la calidad auditiva en todos los dispositivos. Las pruebas del catálogo y las del prototipo deben registrarse por separado.

Pendientes: teclado/foco después de cada transición y restauración de estado, lector de pantalla, zoom al 200 %, voces cargadas tarde o ausentes, pruebas reales en teléfonos y reconocimiento de iconos con personas de poca lectura. Tampoco se ha verificado públicamente la cifra de informalidad aportada por el usuario.

Orden de continuación recomendado: estabilizar el onboarding y validar su comprensión; mantener catálogo y prototipo coherentes; escoger el stack cuando el frontend pase a aplicación; separar perfil, reglas y contenido oficial; diseñar la persistencia y la integración de voz; ampliar una ruta concreta con fuentes verificadas. No construir todas las instituciones y trámites a la vez.

## Coordinación

Las aristas utilizadas son flujo/funcionalidad, branding/lenguaje, UX/UI/accesibilidad, imágenes humanas, sistema de diseño y conocimiento del frontend. Cada cambio debe tener un archivo responsable y un integrador; evite que varios agentes editen el mismo archivo al mismo tiempo.

Estas responsabilidades describen el trabajo del proyecto. No crean agentes permanentes, tareas programadas ni autorización para enviar comunicaciones, publicar, comprar servicios o cambiar planes.
