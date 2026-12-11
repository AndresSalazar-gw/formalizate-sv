# Debrief del frontend de Forma

10 de diciembre de 2026. Documento para continuar el diseño y la implementación sin depender de la conversación original.

## La experiencia que estamos construyendo

Forma acompaña a una persona que tiene o quiere poner un pequeño negocio en El Salvador. Primero entiende su situación, después le explica qué necesita revisar, qué opciones tiene y por dónde puede empezar. El objetivo es facilitar que prepare y complete su formalización con orientación comprensible.

La experiencia no presupone conocimientos legales ni facilidad para leer. La entrada se plantea como una conversación, parecida a una llamada: preguntas cortas, opciones reconocibles, dibujos grandes y una acción para escuchar. La voz y la ayuda deben hacer accesible la tarea; los dibujos por sí solos no resuelven la necesidad de una persona que no lee.

La primera versión es un prototipo. La llamada está simulada, no activa el micrófono y no entiende respuestas habladas. La persona toca una opción. Se puede escuchar texto mediante una voz local en español, si el dispositivo la ofrece. No hay cuenta, backend ni conexión a expedientes oficiales.

## Recorrido de principio a fin

| Pantalla o estado | Qué encuentra la persona | Acción y transición | Razón de UX/UI |
|---|---|---|---|
| Bienvenida nueva | Promesa breve, beneficios concretos, fotografía humana y dos formas de entrar. | “Hablar con Forma” o “Prefiero leer y tocar”. | Explicar el valor antes de pedir datos; permitir elegir un modo familiar. |
| Bienvenida con avance parcial | La misma entrada y un acceso para seguir donde quedó. | Retomar la primera pregunta pendiente sin borrar respuestas. | Reducir el costo de una interrupción y respetar el esfuerzo previo. |
| Pregunta actual | Una sola pregunta, opciones grandes con dibujo, número y texto, progreso de conversación y “Escuchar pregunta”. | Tocar una respuesta avanza o abre un detalle condicional. | Reducir decisiones simultáneas y evitar un formulario largo. |
| Ayuda de pregunta | Explicación breve de por qué se pregunta y cómo influye en la ruta. | Escuchar o volver a responder. | Resolver la duda en el mismo contexto, sin exigir vocabulario técnico. |
| Lugar distinto a los ejemplos | Campo opcional para escribir el lugar y opción de seguir sin escribir. | Guardar el lugar o dejarlo para una consulta. | No bloquear a quien desconoce su distrito o no puede escribirlo. |
| Pregunta adicional sobre oficina | Aparece cuando la persona dice que ya sacó papeles. | Elegir Hacienda, alcaldía, CNR, varias oficinas o no recordar. | Aprovechar lo que recuerda para preparar la consulta y evitar comenzar desde cero. |
| Pausa | Mensaje de que puede seguir después y que sus respuestas permanecen en esta prueba. | Continuar o volver al inicio. | Permitir interrupciones sin castigo ni pérdida silenciosa. |
| Resumen | Todas las respuestas que influyen en la recomendación, con dibujos y lectura en voz alta. | Confirmar o cambiar una respuesta concreta. | Dar control sobre lo que Forma entendió antes de recomendar. |
| Edición de una respuesta | Regresa directamente a la pregunta elegida. | Volver al resumen; si se abre una rama nueva, completar primero esa pregunta. | Corregir un dato sin repetir la conversación completa. |
| Mis pasos | Objetivo elegido, primer paso sugerido, motivo, beneficio, opciones y apoyo disponible. | Ver qué hacer o elegir una vía de preparación/ayuda. | Responder “¿por qué esto?”, “¿para qué me sirve?” y “¿qué hago ahora?”. |
| Preparación por cuenta propia | Dos acciones sencillas, explicación repetible y avance declarado. | Marcar lo preparado y guardar. | Convertir una recomendación amplia en una acción alcanzable. |
| Pedir ayuda | Institución o canal de orientación pertinente y preguntas para preparar la consulta. | Abrir información oficial o el teléfono cuando haya un número respaldado. | Acercar a una persona que necesita apoyo sin fingir una llamada o asesoría activa dentro de Forma. |
| Duda sobre la recomendación | “Explíquemelo más fácil”, “¿Con quién voy?” y “¿Eso me toca hacerlo?”. | Leer o escuchar una respuesta breve. | Mantener el acompañamiento junto a la decisión y reconocer lo que falta confirmar. |
| Regreso a Mis pasos | Opción elegida y preparación correspondiente al perfil. | Continuar, pedir ayuda o modificar respuestas. | Mantener continuidad sin confundir avance con aprobación oficial. |

## Preguntas y ramas

La secuencia tiene ocho preguntas base: si ya vende o hace trabajos, qué hace, dónde trabaja, dónde está el negocio, quiénes son dueños, quién trabaja con la persona, si ya sacó papeles y qué quiere lograr primero.

La pregunta “¿Recuerda dónde los sacó?” aparece solo si la persona responde que ya tiene papeles. El contador pasa de ocho a nueve preguntas. Si esa respuesta cambia más tarde a “Todavía no”, la pregunta sobre oficina deja de formar parte del perfil activo.

El resumen debe incluir situación, actividad, modalidad de trabajo, lugar, dueños, equipo, papeles, oficina recordada cuando exista y objetivo. Omitir dueños o trabajadores sería un problema porque pueden cambiar la sugerencia.

La recomendación ilustrativa cambia con el perfil:

- Si la actividad todavía no está clara, primero se ayuda a describirla.
- Si el objetivo es ordenar ventas y gastos, se propone un registro sencillo o una consulta.
- Si alguien trabaja o trabajará con la persona, se sugiere revisar esa relación y preparar preguntas.
- Si hay varios dueños, se propone aclarar acuerdos y comparar opciones con orientación.
- Si un cliente pide factura, se prepara la revisión del caso y de los papeles de Hacienda.
- Si apenas hay una idea y no sabe por dónde empezar, se ayuda a definir qué ofrecerá y qué necesita preparar.
- En otros casos, se ayuda a reconocer papeles existentes o averiguar qué necesita revisar.

Esta es lógica de demostración, no un dictamen legal. El objetivo elegido debe permanecer visible aunque se recomiende revisar algo adicional. La interfaz explica esa relación y reconoce que pueden existir plazos, requerimientos o dependencias que aún deben confirmarse.

## Qué significa el avance

El recorrido contiene aprendizaje y acciones. Deben distinguirse cuatro estados: entendió una explicación, preparó información, declara haber presentado una gestión y existe una confirmación oficial verificable.

“Guardar lo que ya hice” conserva una marca de preparación en el prototipo. No significa que Hacienda, el CNR, una alcaldía u otra institución haya recibido o aprobado algo. Si cambia el perfil y las instrucciones de una tarea, las marcas anteriores se revisan o invalidan.

No usar porcentajes de formalización calculados a partir de preguntas respondidas, explicaciones escuchadas o checks. Tampoco declarar que un requisito no aplica solo porque la persona no sabe responder.

## Lenguaje y beneficios

El trato es de usted. Se prefieren “papeles”, “qué vende”, “quién es dueño” y “con quién ir”. “Persona natural” y “persona jurídica” se explican más adelante, con ejemplos, cuando ayuden a comparar alternativas.

Cada recomendación debe tener una frase que conecte beneficio y acción. Por ejemplo: preparar lo que le pedirán antes de ir a una oficina; reconocer lo que ya tiene para preguntar qué falta; averiguar qué necesita cuando un cliente le pide factura. No prometer ventas, crédito, ahorro, aprobación ni tiempos que no estén respaldados.

“No sé” permite continuar y pedir ayuda. Los errores de audio también usan lenguaje sencillo. La interfaz debe evitar tratar la incertidumbre como un fallo de la persona.

## Decisiones visuales

La base es sobria y neutral; el azul identifica acciones principales, selección y ayuda. El espacio y la tipografía dan amplitud sin separar tanto los elementos que se pierda su relación. Las esquinas suaves y las imágenes acercan la experiencia a un servicio humano.

La biblioteca del proyecto es la referencia para colores, tipografía, espacios, foco y controles. El catálogo incluye tema claro y oscuro, botones, audio, preguntas, opciones, progreso, siguiente paso, ayuda y estados. No debe aparecer un lenguaje visual distinto en cada pantalla.

Los criterios mínimos son 18 px de texto base, controles de 48 px, contraste de texto 4.5:1, límites de controles 3:1, foco visible, idioma `es-SV`, movimiento reducido y reflujo desde 320 px. Se combinan dibujos, texto y números; el significado no depende solo del color ni del icono.

## Referencias visuales y fotografías

Las referencias sirven para extraer principios y contrastar decisiones, sin copiar identidad, logos, imágenes o promesas.

| Referencia | Qué tomamos | Cómo se adapta a Forma |
|---|---|---|
| [Moodboard de Canva](https://www.canva.com/design/DAHdYGYErZg/kSGoAcn0VSnAFysU4NNUug/edit) | Tipografía clara, bloques limpios, esquinas suaves y personas reales en contextos cotidianos. | La preferencia explícita por una paleta mínima con azul guía la marca, aunque haya otros colores en las piezas del tablero. |
| [Portrait](https://portrait.so/) | Amplitud, jerarquía de la entrada, espacio y sensación amable. | Se conserva aire alrededor de la decisión principal; los controles siguen siendo claros y grandes para el público de Forma. |
| [Fixa](https://fixaplan.com/) | Claridad, calma, pocas decisiones a la vez y una entrada natural por conversación. | Se enfoca la pantalla en una pregunta o siguiente paso; no se trasladan afirmaciones clínicas ni métricas de su producto. |
| DoctorSV, mencionado por el usuario | Analogía de una consulta que reúne información progresivamente antes de orientar. | Forma hace preguntas empresariales; la llamada actual es una demostración y no una consulta con un profesional real. |

Estas son capturas de las referencias consultadas, guardadas en `docs/references/`. Documentan la dirección visual; no son pantallas de Forma ni fotografías generadas para el proyecto. Los enlaces de la tabla llevan a las fuentes originales.

![Captura del moodboard de Canva compartido como referencia de marca](references/moodboard-canva.jpg)

Moodboard compartido: lenguaje gráfico y presencia humana; la adaptación de Forma prioriza los neutros y azules solicitados.

![Captura de la entrada de Portrait, referencia de amplitud y jerarquía](references/portrait.jpg)

Portrait: referencia de espacio, jerarquía y sensación amable.

![Captura de Fixa, referencia de una entrada clara y tranquila](references/fixa.jpg)

Fixa: referencia de claridad y reducción de decisiones simultáneas.

La fotografía ilustrativa actual sí está disponible:

![Fotografía generada de una emprendedora en una tienda, con celular y libreta](../assets/forma-emprendedora-v1.jpg)

Fue generada con ImageGen e inspeccionada. Representa a una persona ficticia y no es una usuaria real, testimonio, asesora o funcionaria. El [prompt y las condiciones de uso](../assets/README.md) acompañan al PNG original y al JPEG para web. Se prefiere la proporción 3:2 para conservar rostro, celular y libreta.

Las próximas imágenes deben mostrar contextos reconocibles con dignidad, luz natural y gestos cercanos. Una imagen debe aportar contexto o ayudar a reconocer una actividad; no añadir decoración que compita con la pregunta o el botón. La fotografía nunca debe convertirse en identidad ficticia de soporte.

## Uso de 21st y evidencia

El agente del sistema de diseño usó la CLI oficial de 21st autenticada: buscó tres componentes de onboarding y recuperó [Onboarding Stepper Progress](https://21st.dev/@shadcnspace/components/progress-02) como referencia. La biblioteca de Forma es una implementación nativa original; no es una copia React ni una generación de 21st AI.

La revisión local registró cero errores, cero advertencias y 17 sugerencias sobre las definiciones hexadecimales de los tokens. Es una revisión determinista de código, no una auditoría visual o una prueba con usuarios. La evidencia se conserva en [la procedencia de 21st](../design-system/sources/21st-provenance.json).

## Lo comprobado y lo pendiente

En el prototipo se comprobó en navegador la transición de ocho a nueve preguntas, resumen, edición, dos vías para avanzar, preparación guardada, objetivos táctiles de 48 px, reflujo a 320 px e inicio de lectura por voz. El catálogo del sistema de diseño tiene 22 comprobaciones estáticas de contraste, IDs, etiquetas, idioma y sintaxis. Estos alcances se registran por separado.

Todavía hay que validar teclado/foco y restauración de estado, lector de pantalla, zoom al 200 %, voces tardías o ausentes, teléfonos reales y comprensión de dibujos y mensajes con personas de poca lectura. No se puede afirmar que la experiencia ya funciona para quien no lee solo por haber implementado audio opcional y pictogramas.

El siguiente trabajo debe validar un recorrido pequeño de principio a fin, garantizar una alternativa de audio o apoyo humano, elegir el stack al pasar a aplicación y conectar una ruta concreta a contenido oficial verificado. La cifra de informalidad aportada por el usuario no está verificada y no debe publicarse como dato respaldado.
