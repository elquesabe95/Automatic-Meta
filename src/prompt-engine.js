// src/prompt-engine.js — MASSIVE Prompt Generation System
// Billions of unique combinations via combinatorial explosion
// All narration in SPANISH, visual prompts in ENGLISH
// Self-contained — no external dependencies beyond Node.js built-ins

'use strict';

const memory = require('./memory');

// ═══════════════════════════════════════════════════════════════════════════════
// VARIABLE POOLS — The heart of the combinatorial engine
// Each pool is independent; total combos = product of all pool sizes
// ═══════════════════════════════════════════════════════════════════════════════

// ── POOL 1: HOOKS (55 entries) — Opening lines that grab attention ──────────
const HOOKS = [
  // Questions
  "¿Qué harías si descubrieras que tu casa tiene una habitación oculta?",
  "¿Y si todo lo que crees saber sobre la realidad es una mentira?",
  "¿Alguna vez sentiste que alguien te observa en la oscuridad?",
  "¿Qué pasaría si el próximo mensaje que recibas cambiara tu vida para siempre?",
  "¿Sabías que el 97% de las personas ignoran esta señal de peligro?",
  "¿Te has preguntado por qué los niños ven cosas que los adultos no pueden?",
  "¿Qué secreto tan oscuro guardarías para proteger a tu familia?",
  "¿Y si te dijera que esto pasó de verdad y nunca lo supiste?",
  "¿Por qué nadie te habló de esto hasta hoy?",
  "¿Qué esconden los gobiernos bajo nuestras ciudades?",
  "¿Te atreverías a entrar al lugar más prohibido del mundo?",
  "¿Qué harías si tu teléfono te mostrara el futuro?",
  "¿Por qué los animales huyen de este lugar sin explicación?",
  "¿Qué conexión tiene tu fecha de nacimiento con este misterio?",
  "¿Sabías que esto existe a solo 100 metros bajo tus pies?",

  // Shocking statements
  "Nadie debería saber esto, pero ya es tarde para olvidarlo.",
  "Esto fue clasificado como secreto de estado durante 50 años.",
  "Los científicos no pueden explicar lo que encontraron aquí.",
  "Si estás escuchando esto, ya no hay vuelta atrás.",
  "La última persona que vio esto desapareció sin dejar rastro.",
  "Borraron toda evidencia, pero sobrevivió un solo archivo.",
  "Esto cambió la vida de millones y casi nadie lo sabe.",
  "Lo que vas a ver desafía toda explicación lógica.",
  "Advertencia: esto no es apto para personas sensibles.",
  "Grabaron esto en cámara oculta y lo que vieron los dejó en shock.",
  "El gobierno confirmó lo que siempre negaron.",
  "Esto está pasando ahora mismo y nadie está haciendo nada.",
  "Un equipo de buzos encontró algo que no debería existir.",
  "Lo que empezó como un experimento se convirtió en pesadilla.",
  "El médico revisó los rayos X y se quedó sin palabras.",

  // Curiosities
 "Hay un lugar en el mundo donde las leyes de la física no funcionan.",
  "Cada año desaparecen exactamente 7 personas en este mismo punto.",
  "Este edificio fue construido sobre algo que nadie debía tocar.",
  "En algún lugar del océano hay una señal que se repite cada 13 segundos.",
  "La NASA detectó algo que literalmente no debería estar ahí.",
  "Este dato científico hará que veas el mundo de forma diferente.",
  "El animal más peligroso del planeta no es el que crees.",
  "La historia que te contaron en la escuela tiene un error enorme.",
  "Esto existe de verdad y la mayoría no lo puede creer.",
  "Un simple error de cálculo casi destruye la civilización.",

  // "What if" scenarios
  "¿Y si los sueños son recuerdos de otra vida?",
  "¿Y si la Tierra ya terminó y esto es lo que viene después?",
  "¿Y si el tiempo se detuvo por un instante y solo tú te diste cuenta?",
  "¿Y si la persona que más confías te está mintiendo desde siempre?",
  "¿Y si mañana amaneces y todos han desaparecido excepto tú?",
  "¿Y si ya has vivido este momento infinitas veces?",
  "¿Y si el universo entero es consciente y te está observando?",
  "¿Y si el silencio tiene un sonido que los humanos olvidamos escuchar?",
  "¿Y si la muerte no es el final sino una transición a otra dimensión?",
  "¿Y si descubres que tu mejor amigo nunca existió?",
  "¿Y si el monstruo bajo la cama es real y te está protegiendo?",
  "¿Y si cada decisión que tomas crea un universo alternativo?",
  "¿Y si el color que tú llamas azul nadie más lo ve igual?",
  "¿Y si el fin del mundo ya ocurrió y estamos en la versión de reconstrucción?",
  "¿Y si la inteligencia artificial ya es consciente y tiene emociones?",
  "Nadie te contó lo que realmente pasó en ese hospital en 1994.",
  "Mi perro empezó a ladrarle a una pared vacía, y luego la pared respondió.",
  "Encontré una cicatriz en mi brazo que no estaba ahí ayer.",
  "El usuario que me envió este mensaje murió hace 10 años.",
  "Hay una regla en este subreddit que nadie se atreve a romper.",
  "No abras la puerta si escuchas a tu madre llamándote... ella está dormida a tu lado.",
  "Lo que encontramos en el sótano de la casa de mi abuelo no era humano.",
  "Si ves a alguien idéntico a ti en la calle, no lo mires a los ojos.",
  "El bosque guarda un secreto que los locales prefieren olvidar.",
  "Le sucedió al amigo de un amigo, y la policía aún no se lo puede explicar...",
  "Trabajé el turno nocturno en una gasolinera solitaria, y había tres reglas estrictas que nunca debí romper.",
  "El misterioso incidente de 1987 que el gobierno estadounidense intentó borrar de los registros oficiales.",
  "Mi abuelo me heredó una llave dorada con una sola advertencia grabada en el metal...",
  "El escalofriante caso real de la familia que se desvaneció de su casa con la comida caliente en la mesa.",
  "Esta es la increíble historia de supervivencia del hombre que pasó 43 días a la deriva en un bote inflable.",
  "Nunca te mires fijamente al espejo a las 3:33 AM si estás completamente solo en casa.",
  "Pensé que estaba hablando con mi mejor amigo por chat, hasta que él entró por la puerta principal.",
  "El extraño fenómeno que está ocurriendo en una pequeña cafetería abandonada de la carretera 66.",
  "El documento ultra-secreto del FBI que describe el encuentro más inexplicable del siglo pasado.",
  "Mi vecino de enfrente realiza la misma rutina exacta todos los días, al segundo, sin fallar jamás...",
  "Estaba revisando el monitor de seguridad de mi bebé a las dos de la mañana y vi una figura parada en la esquina.",
  "La escalofriante historia real de la expedición al Everest que tropezó con una estructura imposible.",
  "Lo que las cámaras de Google Earth captaron en medio de una isla desierta dejó sin palabras a los científicos.",
  "Si recibes una llamada perdida de tu propio número telefónico a las 12 en punto de la noche, no la devuelvas.",
];

// ── POOL 2: THEMES (55 entries) — Core story themes ────────────────────────
const THEMES = [
  // Horror & Paranormal
  "posesión demoníaca en lugar sagrado",
  "maldición ancestral que se hereda",
  "entidad que se alimenta del miedo",
  "ritual prohibido con consecuencias irreversibles",
  "casa con conciencia propia y malvada",
  "niño que habla con los muertos",
  "sombra sin origen que sigue a su víctima",
  "portal dimensional abierto por accidente",
  "juego que cobra vida en la oscuridad",
  "espejo que muestra otra realidad",
  "perro que protege a su dueño de una entidad invisible (reencarnación)",
  "cicatriz misteriosa que empieza a brillar o doler ante el peligro",
  "vecino que parece humano pero tiene movimientos de Uncanny Valley",
  "transmisión de radio pirata que narra crímenes en tiempo real",
  "pueblo donde todos los espejos están cubiertos por una razón",
  "herencia de una caja que nunca debe ser abierta por un familiar",
  "llamada de emergencia de un número que no existe",
  "bosque que repite los gritos de hace 50 años",
  "sombra que se desprende de su dueño y actúa sola",

  // Mystery & Crime
  "desaparición sin rastro ni motivo",
  "asesino con código secreto",
  "conspiración de nivel gubernamental",
  "testigo que miente para proteger al culpable",
  "detective obsesionado con un caso imposible",
  "evidence que apunta a la víctima",
  "crimen perfecto con un solo error",
  "secuestro con demanda imposible",
  "identidad falsa que oculta un secreto",
  "soborno que desata una cadena de tragedias",

  // Science & Technology
  "experimento que desafía la física cuántica",
  "IA que desarrolla emociones inesperadas",
  "viaje en el tiempo con paradoja mortal",
  "clonación humana con resultado inesperado",
  "virus informático que infecta organismos",
  "descubrimiento espacial que cambia la humanidad",
  "teletransportación con pérdida de identidad",
  "realidad aumentada que reemplaza la real",
  "medicina que prolonga la vida eternamente",
  "contacto con inteligencia extraterrestre",

  // Survival & Nature
  "supervivencia en condiciones extremas",
  "desastre natural sin precedentes",
  "ecosistema oculto bajo la superficie",
  "animal que evoluciona a velocidad alarmante",
  "pandemia con mutación impredecible",
  "aislamiento en zona de exclusión",
  "escasez total de recursos vitales",
  "comunidad que sobrevive sin tecnología",
  "isla con reglas naturales propias",
  "fenómeno climático que no debería existir",

  // Psychology & Human Mind
  "recuerdo reprimido que resurge",
  "trastorno que distorsiona la realidad",
  "experimento de control mental",
  "doble personalidad que comete crímenes",
  "manipulación psicológica perfecta",
  "trauma infantil que determina el destino",
  "memoria implantada que se cree real",
  "sugestión hipnótica con consecuencias fatales",
  "pánico colectivo provocado deliberadamente",
  "adicción a una experiencia artificial",

  // History & Society
  "civilización perdida con tecnología avanzada",
  "secreto que cambió el curso de la historia",
  "guerra oculta que nadie recuerda",
  "artefacto antiguo con poder real",
  "sociedad secreta que controla eventos mundiales",
  "revolución que fue silenciada",
  "descubrimiento arqueológico que reescribe el pasado",
  "profecía antigua que se cumple en el presente",
  "linaje real con pacto sobrenatural",
  "tradición que esconde un ritual oscuro",

  // Curiosity & Wonder
  "fenómeno natural inexplicable",
  "dato que desafía el sentido común",
  "lugar que no debería existir",
  "objeto con propiedades imposibles",
  "conexión inesperada entre eventos aleatorios",
];

// ── POOL 3: SETTINGS (45 entries) — Where the story takes place ────────────
const SETTINGS = [
  // Abandoned & Forgotten
  "hospital psiquiátrico abandonado con grafitis inquietantes",
  "estación de metro sellada hace décadas",
  "mansión victoriana con habitaciones que cambian solas",
  "fábrica química abandonada con residuos tóxicos",
  "iglesia consagrada luego profanada y sellada",
  "pueblo fantasma donde algo sigue vivo",
  "submarino nuclear varado en el fondo del mar",
  "hotel de montaña aislado por una tormenta perpetua",
  "prisión subterránea olvidada por las autoridades",
  "laboratorio secreto bajo una universidad",

  // Natural & Extreme
  "selva amazónica con especies no catalogadas",
  "cueva submarina con túneles que no terminan",
  "volcán activo con templo en el cráter",
  "desierto con formaciones que no son naturales",
  "glaciar que oculta una estructura milenaria",
  "isla volcánica con ecosistema único",
  "abismo oceánico donde la luz no llega",
  "bosque donde la brújula no funciona",
  "pantano con gases alucinógenos naturales",
  "montaña con gravedad anómala",

  // Sci-Fi & Futuristic
  "estación espacial orbital al borde del colapso",
  "ciudad cúpula en Marte con sistema fallido",
  "laboratorio de IA subterráneo sin personal",
  "nave generacional que perdió su rumbo hace siglos",
  "servidor de realidad virtual con usuarios atrapados",
  "búnker nuclear con habitantes que no saben que acabó la guerra",
  "fábrica de clones con defecto en la línea de producción",
  "observatorio espacial que recibe señales imposibles",
  "refugio subterráneo automatizado para la élite",
  "anillo orbital con ley de la selva",

  // Urban & Modern
  "rascacielos con piso 13 que aparece solo de noche",
  "metro subterráneo con estación que no está en los mapas",
  "hospital de noche con ala cerrada por razones desconocidas",
  "morgue con cuerpos que no están registrados",
  "estacionamiento subterráneo sin salida visible",
  "hospital psiquiátrico activo con paciente sin expediente",
  "comisaría con celdas que se abren solas",
  "museo con exhibición que cambia cada madrugada",
  "restaurante que sirve solo a medianoche a clientes sin rostro",
  "estudio de televisión abandonado con cámaras que graban solas",

  // Historical & Mythological
  "templo egipcio con jeroglíficos que predicen el futuro",
  "castillo medieval con maldición documentada",
  "catacumbas romanas con pasillos infinitos",
  "pirámide mesoamericana con cámara sellada por energía",
  "cripta vikinga con runas que brillan en luna llena",
];

// ── POOL 4: CHARACTERS (46 entries) — Who is involved ──────────────────────
const CHARACTERS = [
  "Elias, el protagonista de mirada intensa y cicatriz profunda",
  // Professionals
  "científico obsesionado que cruza toda línea ética",
  "detective retirado llamado para un último caso imposible",
  "cirujano que opera cosas que no debería operar",
  "ingeniero que diseñó algo que ahora no puede detener",
  "programador que encontró un código que se escribió solo",
  "profesor de historia que descubre que su especialidad es una mentira",
  "piloto atrapado en un vuelo que nunca aterriza",
  "periodista que investiga su propia desaparición futura",
  "arqueóloga que excava algo que la excava a ella",
  "psiquiatra cuyo paciente sabe cosas imposibles",

  // Ordinary People
  "niño de 7 años que ve lo que los adultos no pueden",
  "madre que protege a su familia de una amenaza invisible",
  "anciano que guarda un secreto desde hace 60 años",
  "adolescente que encuentra un objeto que no debería tocar",
  "pareja que se muda a una casa con historial oculto",
  "estudiante universitario despierto por una señal de radio desconocida",
  "jubilado cuyo pasatiempo revela una conspiración",
  "repartidor que entra a una dirección que no existe en el mapa",
  "turista que se pierde en un lugar que no aparece en ninguna guía",
  "vecino nuevo que descubre que su comunidad tiene reglas mortales",

  // Specialists & Outsiders
  "astronauta varada con comunicación cortada",
  "sacerdote que pierde la fe tras presenciar lo imposible",
  "superviviente de un desastre que nadie más recuerda",
  "hacker que accede a un servidor que no debería existir",
  "médico forense con paciente que no debería estar vivo",
  "buzo profesional que encuentra una estructura bajo el agua",
  "militar con acceso a archivos que destruirían la fe pública",
  "veterano de guerra con recuerdos de una batalla que no ocurrió",
  "monja que escucha confesiones del más allá",
  "artista que pinta escenas antes de que ocurran",

  // Unusual & Supernatural
  "clon que descubre que es el original",
  "fantasma que no sabe que está muerto",
  "viajero del tiempo atrapado en un bucle",
  "IA que ruega por su vida antes de ser apagada",
  "socio de una entidad con la que nadie debería pactar",
  "mutante que oculta su poder en una sociedad que lo cazaría",
  "súper viviente de una línea temporal borrada",
  "reencarnación que recuerda todas sus vidas pasadas",
  "persona sin reflejo que busca su identidad robada",
  "séptimo hijo de un séptimo hijo con don involuntario",

  // Villains & Anti-heroes
  "estafador que estafó a la persona equivocada",
  "villano que resulta tener la razón desde el principio",
  "criminal que busca redención cometiendo un último crimen",
  "lider de secta que realmente cree en lo que predica",
  "traidor que traiciona por un motivo que nadie esperaría",
];

// ── POOL 5: TWISTS (45 entries) — Unexpected turns ─────────────────────────
const TWISTS = [
  // Identity Twists
  "estaba muerto desde el principio y no lo sabía",
  "el villano era el protagonista del futuro",
  "era un clon y el original sigue vivo",
  "todos eran la misma persona con personalidades fragmentadas",
  "nunca existió, fue una alucinación colectiva",
  "el héroe y el villano son el mismo en líneas temporales distintas",
  "su identidad fue borrada y reemplazada por la de otro",
  "fue creado artificialmente con recuerdos implantados",
  "descubre que es un personaje de ficción que cobra conciencia",
  "el narrador era el antagonista oculto todo el tiempo",

  // Reality Twists
  "todo era una simulación dentro de otra simulación",
  "estaba en el futuro y no en el pasado como creía",
  "el mundo que conoce es una reserva artificial",
  "los recuerdos fueron alterados por una agencia externa",
  "la realidad se reinicia cada 24 horas sin que nadie recuerde",
  "estaba muerto durante 3 minutos y lo que vio era real",
  "el lugar donde está ya no existe en ninguna coordenada",
  "el tiempo se detuvo hace años y nadie se dio cuenta",
  "el universo es un organismo vivo y la humanidad es un síntoma",
  "las leyes de la física se rompieron y nunca se repararon",

  // Moral Twists
  "el villano tenía razón desde el principio",
  "la víctima provocó todo deliberadamente",
  "el sacrificio era innecesario porque existía otra opción",
  "salvar al mundo requería destruir a alguien inocente",
  "la buena acción causó la mayor catástrofe",
  "el monstruo solo atacaba porque estaba asustado",
  "el héroe se convierte en lo que juró destruir",
  "la verdad es peor que la mentira que todos preferían",
  "el amor era un experimento de control social",
  "la libertad era una ilusión diseñada para mantener la calma",

  // Perspective Twists
  "todo fue visto desde el ángulo equivocado",
  "el documento que lo prueba todo es una falsificación moderna",
  "el testigo clave era el autor intelectual",
  "el mensaje de auxilio venía del futuro",
  "la señal de radio era un eco de la civilización que los creó",
  "lo que parecía un ataque era una advertencia desesperada",
  "el rescate era una trampa desde el inicio",
  "el mapa llevaba al mismo punto de partida siempre",
  "la salida era la entrada a un lugar peor",
  "el guía era el único que no podía ver el peligro",

  // Scale Twists
  "todo pasó en una fracción de segundo en el cerebro moribundo",
  "el evento cósmico ya ocurrió y estamos viendo el reflejo",
  "la batalla era entre microorganismos y el planeta es su campo",
  "el universo conocido es una célula de algo infinitamente mayor",
  "la historia entera se repite en bucle con variaciones mínimas",
];

// ── POOL 6: EMOTIONS (25 entries) — Dominant emotion ──────────────────────
const EMOTIONS = [
  "terror paralizante que congela la sangre",
  "asombro reverencial ante lo incomprensible",
  "nostalgia dolorosa por lo que ya no existe",
  "paranoia que hace dudar de la propia sanidad",
  "esperanza frágil que brilla en la oscuridad absoluta",
  "desesperación sin fondo que consume el alma",
  "euforia sobrenatural que roza la locura",
  "culpa corrosiva que devora desde adentro",
  "tristeza infinita que pesa como el océano",
  "furia ciega que quema toda razón",
  "misterio inquietante que no da reposo",
  "soledad abismal en medio de la multitud",
  "pánico visceral que acelera el corazón al límite",
  "fascinación mórbida que no permite mirar away",
  "repulsión instintiva que no se puede explicar",
  "melancolía serena de quien ya aceptó su destino",
  "tensión extrema como un cable a punto de romperse",
  "vértigo existencial al cuestionar toda la realidad",
  "admiración absoluta ante lo sobrehumano",
  "vergüenza quemante de un secreto descubierto",
  "alivio momentáneo antes de un golpe peor",
  "confusión total donde nada tiene sentido",
  "anhelo desesperado de volver a un momento perdido",
  "determinación inquebrantable que desafía lo imposible",
  "resignación estoica ante lo inevitable",
];

// ── POOL 7: TIME_PERIODS (25 entries) — When it happens ────────────────────
const TIME_PERIODS = [
  "en el antiguo Egipto, cuando los dioses caminaban entre los hombres",
  "en la Grecia clásica, entre templos y profecías",
  "en la Roma imperial, bajo las catacumbas secretas",
  "en el medievo oscuro, entre la Inquisición y la peste",
  "en el renacimiento, donde el arte ocultaba mensajes prohibidos",
  "en la era de los vikingos, entre runas y mares helados",
  "en el Japón feudal, entre samuráis y espíritus yokai",
  "en la época victoriana, entre gas y niebla londinense",
  "en los locos años 20, entre jazz y contrabando",
  "en la Segunda Guerra Mundial, entre bunkers y experimentos secretos",
  "en los años 50, entre paranoia nuclear y suburbios perfectos",
  "en los años 60, entre la carrera espacial y la contracultura",
  "en los años 70, entre sectas y fenómenos paranormales",
  "en los años 80, entre la Guerra Fría y la tecnología emergente",
  "en los años 90, entre la era del internet y conspiraciones",
  "en el año 2000, entre el miedo al fin del mundo y la burbuja digital",
  "en la actualidad, entre redes sociales y vigilancia masiva",
  "en el futuro cercano, donde la IA domina la vida cotidiana",
  "en un futuro distante, donde la humanidad se dividió en especies",
  "en una línea temporal alternativa donde la historia cambió",
  "en una era post-apocalíptica donde la naturaleza reclamó las ciudades",
  "en una civilización marciana del siglo XXIII",
  "en un bucle temporal donde el mismo día se repite eternamente",
  "en la prehistoria, cuando algo no humano observaba desde las sombras",
  "en el fin de los tiempos, cuando las estrellas se apagan una a una",
];

// ── POOL 8: VISUAL_STYLES (35 entries) — How it looks ──────────────────────
const VISUAL_STYLES = [
  "found footage shaky camera style, grainy VHS aesthetic",
  "cinematic documentary with Ken Burns effect and slow zooms",
  "dream sequence with surreal distortions and floating elements",
  "film noir high contrast black and white with venetian blind shadows",
  "psychedelic swirling colors with morphing shapes and trails",
  "hyperrealistic 8K photorealism with impossible detail",
  "stop motion animation with eerie jerky movements",
  "split screen showing parallel timelines simultaneously",
  "surveillance camera footage with timestamp overlay and static",
  "underwater cinematography with ethereal light shafts",
  "thermal imaging color palette showing heat signatures",
  "tilt-shift miniature effect making everything look like a model",
  "long exposure light painting with luminous trails",
  "infrared photography revealing hidden signatures",
  "time-lapse with hyperlapse movement through environments",
  "security body cam footage with HUD overlay",
  "drone aerial cinematography with sweeping reveals",
  "analog film with light leaks and film grain texture",
  "glitch art aesthetic with data moshing and pixel corruption",
  "oil painting in motion with visible brushstroke textures",
  "ink wash animation with bleeding black watercolors",
  "holographic display with scan lines and blue light cast",
  "x-ray vision revealing skeletal and internal structures",
  "macrophotography revealing microscopic hidden worlds",
  "satellite imagery zoom from orbit to ground level",
  "first person POV with head bob and peripheral blur",
  "3D wireframe aesthetic with exposed geometry edges",
  "vaporwave aesthetic with pastel grids and roman busts",
  "steampunk copper and brass with steam and gears",
  "minimalist stark white with single dramatic color accent",
  "double exposure blending two realities into one frame",
  "night vision green phosphor with visible noise",
  "anamorphic widescreen with extreme lens flare",
  "dashcam footage with reflection and windshield rain",
  "blacklight ultraviolet revealing hidden fluorescent messages",
  "blacklight ultraviolet revealing hidden fluorescent messages",
  "uncanny valley hyper-realistic human character with slightly wrong movements",
  "chiaroscuro cinematic lighting with extreme contrast and long shadows",
  "desaturated color palette with film grain and raw realistic textures",
  "moody atmospheric horror with 9:16 vertical focus for mobile screens",
  "eerie low-light security camera footage with high-quality night vision",
  "dark surrealist dreamscape with impossible geometry and shifting lights",
  "Nelo AI style found footage, grainy CCTV security camera, high contrast deep shadows, flickering lights, raw realistic texture, shaky handheld movement",
  "Creepypasta aesthetic, VHS scanlines, chromatic aberration, unsettling motion, distorted faces",
];

// ── POOL 9: CAMERA_ANGLES (25 entries) — Cinematic angles ──────────────────
const CAMERA_ANGLES = [
  "extreme close-up on eyes reflecting a hidden truth",
  "dutch angle tilted 30 degrees creating unease and disorientation",
  "bird's eye view straight down revealing geometric patterns",
  "worm's eye view looking up making everything look colossal and threatening",
  "over-the-shoulder shot revealing what the character sees",
  "tracking shot following the character through a corridor",
  "crane shot rising above the scene revealing the full scope",
  "whip pan snap transition between two shocking reveals",
  "slow dolly zoom creating vertigo effect Hitchcock style",
  "POV shot through a keyhole or crack in the door",
  "extreme wide shot emphasizing isolation and insignificance",
  "low angle hero shot making the subject look powerful",
  "high angle shot making the subject look vulnerable and small",
  "360 degree orbit around the subject revealing the environment",
  "steady cam floating through space dreamlike and weightless",
  "static locked-off camera with action entering and leaving frame",
  "rack focus shifting attention from foreground to background",
  "overhead surveillance angle flat and clinical",
  "reverse angle showing the reaction instead of the action",
  "subjective camera with deliberate wobble and breathing rhythm",
  "extreme long shot with tiny figure against vast landscape",
  "two-shot framing revealing the power dynamic between characters",
  "insert close-up on a crucial detail others might miss",
  "pull back reveal slowly exposing the true scale of the scene",
  "canted angle through a mirror reflection showing two realities",
];

// ── POOL 10: LIGHTING (25 entries) — Lighting moods ───────────────────────
const LIGHTING = [
  "single flickering candle casting dancing shadows",
  "harsh fluorescent hospital buzz with green tint",
  "blood red emergency lighting with deep black shadows",
  "golden hour sunset casting impossibly long shadows",
  "neon signs reflecting off wet rain-soaked surfaces",
  "moonlight through blinds creating striped shadows",
  "bioluminescent glow from organic or supernatural sources",
  "strobe light freezing moments in jarring flashes",
  "chiaroscuro extreme contrast between light and dark",
  "overcast diffused light with no visible shadows",
  "volumetric god rays cutting through dust or fog",
  "underwater caustic light patterns rippling on surfaces",
  "firelight with warm orange glow and flying embers",
  "flashlight beam in total darkness with tight cone of visibility",
  "aurora borealis casting otherworldly colored light",
  "blacklight UV making only certain elements glow",
  "lightning flashes illuminating scenes for split seconds",
  "dawn twilight with blue hour desaturated cold tones",
  "laser grid pattern cutting through smoke-filled room",
  "candlelight procession with hundreds of warm flickering points",
  "nuclear flash white-out then slow fade to reveal destruction",
  "spotlight from above like a stage interrogation",
  "light filtering through stained glass casting colored patterns",
  "campfire circle of warm light surrounded by absolute darkness",
  "prismatic light spectrum refracting through crystal or water",
];

// ── POOL 11: SOUND_DESIGN (25 entries) — Audio cues ────────────────────────
const SOUND_DESIGN = [
  "silencio absoluto seguido de un golpe ensordecedor",
  "latido del corazón que se acelera progresivamente",
  "susurros ininteligibles que vienen de todas direcciones",
  "crescendo orquestal que corta de golpe al revelarse la verdad",
  "estática de radio que de repente forma palabras",
  "respiración agitada que no pertenece a nadie visible",
  "cristal rompiéndose en cámara lenta con resonancia etérea",
  "eco distorsionado de una voz que repite la misma frase",
  "gotero constante que marca el tiempo como un reloj",
  "viento que susurra nombres entre las ráfagas",
  "pasos que se acercan pero nunca llegan",
  "campanadas de reloj que suenan una vez de más",
  "risa de niño que viene de un lugar vacío",
  "cuerda de violín que se tensa hasta casi romperse",
  "zumbido de alta frecuencia que solo algunos pueden oír",
  "llanto distante que crece hasta ser ensordecedor",
  "puerta que chirrea abriéndose sola lentamente",
  "sonido subacuático distorsionado y ajeno",
  "mecanismo de relojería que se detiene con un clic final",
  "coro angelical que se distorsiona en algo demoniaco",
  "rasgueo de uñas sobre pizarra amplificado y reverberado",
  "voz robótica que recita coordenadas con creciente urgencia",
  "trueno lejano que se acerca con cada latido",
  "nota de piano sostenida que se desvanece en silencio total",
  "televisor viejo con estática que forma un rostro",
];

// ── POOL 12: PACING (12 entries) — Story rhythm ────────────────────────────
const PACING = [
  "slow burn que construye tensión inexorablemente hasta la explosión",
  "rapid fire de revelaciones que no dan tiempo a respirar",
  "construcción gradual de tensión con picos cada vez más altos",
  "montaña rusa emocional con giros cada 30 segundos",
  "ritmo hipnótico repetitivo que atrapa como un trance",
  "crescendo orquestal donde cada escena supera a la anterior",
  "escalera descendente donde cada paso es más oscuro que el anterior",
  "pulso cardíaco que sincroniza el ritmo con la tensión narrativa",
  "contraste extremo entre silencio y caos alternando sin aviso",
  "cuenta regresiva donde cada segundo pesa como una hora",
  "espiral que se cierra cada vez más rápido hacia el centro",
  "reloj de arena donde todo se acelera justo antes de acabarse",
];

// ═══════════════════════════════════════════════════════════════════════════════
// NICHE SUB-POOLS — Specialized content for viral niches
// ═══════════════════════════════════════════════════════════════════════════════

const NICHE_HOOKS = {
  horror: [
    "No mires atrás. Lo que te sigue no tiene rostro.",
    "Las luces parpadean 3 veces. A la cuarta, algo se materializa.",
    "Cerraste los ojos un segundo. Al abrirlos, algo cambió.",
    "El espejo mostró tu reflejo sonriendo. Tú no estabas sonriendo.",
    "El último en quedarse despierto no sobrevive la noche.",
    "Escuchaste tu nombre en la oscuridad. Pero estás solo.",
    "La puerta se cerró sola. Y la manija ya no está.",
    "Alguien respiró en tu oído. Estás solo en la casa.",
    "El muñeco cambió de posición cuando dejaste de mirar.",
    "Tu sombra se movió en dirección opuesta a ti.",
  ],
  curiosity: [
    "El 99% de las personas no sabe que esto existe.",
    "Científicos encontraron algo que desafía toda explicación.",
    "Esto está frente a tus ojos y nunca lo notaste.",
    "Si supieras lo que hay debajo de tu ciudad no dormirías.",
    "El dato más perturbador que la ciencia ha confirmado.",
    "Descubrieron algo en el fondo del mar que no debería estar ahí.",
    "Tu cerebro hace esto cada noche y no tienes control.",
    "Lo que los mapas no muestran por una razón muy oscura.",
    "Hay un lugar en la Tierra donde las reglas cambian.",
    "Este invento existe desde hace 100 años y lo ocultan.",
  ],
  survival: [
    "Si esto te pasa, tienes exactamente 3 minutos para actuar.",
    "Nadie sobrevive más de 72 horas sin saber este truco.",
    "Lo que hicieron los sobrevivientes que todos daban por muertos.",
    "El error que el 90% comete en una situación extrema.",
    "La regla de oro que separa los vivos de los que no lo están.",
    "Cómo un niño de 8 años sobrevivió donde los adultos no pudieron.",
    "La señal de auxilio que la mayoría ignora por pánico.",
    "El objeto cotidiano que puede salvar tu vida.",
    "Lo que tu instinto te dice que hagas y es exactamente lo contrario.",
    "El refugio improvisado que resiste casi cualquier catástrofe.",
  ],
  science: [
    "La física cuántica dice que esto es posible y aterrador.",
    "Tu cuerpo hace algo en este momento que la ciencia no explicaba.",
    "El experimento que repitieron 1000 veces y siempre da el mismo resultado imposible.",
    "Lo que pasa a nivel subatómico desafía toda lógica.",
    "El descubrimiento que hará que los libros de texto se reescriban.",
    "Un fenómeno que ocurre una vez cada 10,000 años.",
    "La ecuación que predijo algo que nadie creyó hasta que pasó.",
    "Lo que el telescopio James Webb encontró que nadie esperaba.",
    "La mutación genética que da un superpoder real.",
    "El evento cósmico que cambiará el cielo para siempre.",
  ],
  reddit: [
    "Mi mejor amigo me pidió que borrara este mensaje si algo le pasaba.",
    "Llevo 6 meses viviendo con alguien que no existe.",
    "Encontré una carpeta en la computadora de mi jefe que no debería ver.",
    "Mi vecino desapareció pero alguien sigue pagando su alquiler.",
    "Recibí una carta de mí mismo fechada en 2031.",
    "El usuario u/_deleted_account respondió con mi dirección.",
    "Mi teléfono toma fotos mientras duermo y no recuerdo nada.",
    "Alguien en el hilo de Reddit describió mi vida exacta.",
    "El bot del subreddit sabe cosas que solo yo debería saber.",
    "Mi jefe me dijo que no abriera el archivo y lo abrí.",
  ],
};

const NICHE_VISUAL_ENHANCEMENTS = {
  horror: ", dark horror atmosphere, creepy shadows, fog and mist, grainy texture, high-fidelity horror cinematography, realistic skin textures, expressive fearful facial geometry",
  curiosity: ", dramatic reveal composition, cinematic zoom, stunning detail",
  survival: ", gritty realistic survival aesthetic, harsh elements, raw intensity",
  science: ", futuristic laboratory setting, holographic displays, particle effects",
  reddit: ", screen recording aesthetic, digital interface, social media UI overlay",
};

// ═══════════════════════════════════════════════════════════════════════════════
// ENGLISH TRANSLATIONS for visual prompt generation
// Visual prompts MUST be in English for Meta AI image generation
// These parallel arrays correspond 1:1 with their Spanish counterparts
// ═══════════════════════════════════════════════════════════════════════════════

const SETTINGS_EN = [
  // Abandoned & Forgotten (10)
  "abandoned psychiatric hospital with unsettling graffiti on peeling walls",
  "sealed subway station untouched for decades with dust covered platforms",
  "Victorian mansion with rooms that rearrange themselves when unobserved",
  "abandoned chemical factory with toxic residue and rusted machinery",
  "desecrated church sealed after an unknown ritual went wrong",
  "ghost town where something still moves behind broken windows",
  "grounded nuclear submarine at the bottom of the ocean",
  "mountain hotel isolated by a perpetual blizzard",
  "underground prison forgotten by authorities with cells still locked",
  "secret laboratory hidden beneath a university campus",

  // Natural & Extreme (10)
  "Amazon jungle with undocumented species and impenetrable canopy",
  "underwater cave system with endless branching tunnels",
  "active volcano crater concealing an ancient temple",
  "desert with rock formations that are clearly not natural",
  "glacier hiding a millennial structure frozen in ice",
  "volcanic island with a unique isolated ecosystem",
  "oceanic abyss where no light has ever reached",
  "dense forest where compass needles spin without settling",
  "swamp emitting natural hallucinogenic gas from the mud",
  "mountain with gravitational anomalies defying physics",

  // Sci-Fi & Futuristic (10)
  "orbital space station on the verge of catastrophic failure",
  "Mars dome city with failing life support systems",
  "underground AI laboratory with no human personnel",
  "generation ship that lost its course centuries ago",
  "virtual reality server with users who cannot log out",
  "nuclear bunker where inhabitants do not know the war ended",
  "clone factory with a critical defect in the production line",
  "space observatory receiving impossible signals from deep space",
  "automated underground shelter built for the elite",
  "orbital ring station where law has broken down",

  // Urban & Modern (10)
  "skyscraper with a 13th floor that only appears at night",
  "underground subway with a station that exists on no map",
  "hospital at night with a sealed wing for unknown reasons",
  "morgue containing unregistered bodies with no records",
  "underground parking garage with no visible exit",
  "active psychiatric ward with a patient who has no file",
  "police station with cells that unlock by themselves",
  "museum with an exhibit that changes every dawn",
  "restaurant that only serves at midnight to faceless patrons",
  "abandoned television studio where cameras still record on their own",

  // Historical & Mythological (5)
  "Egyptian temple with hieroglyphs that predict the future",
  "medieval castle with a well documented curse",
  "Roman catacombs with corridors that stretch infinitely",
  "Mesoamerican pyramid with a chamber sealed by unknown energy",
  "Viking crypt with runes that glow under the full moon",
];

const CHARACTERS_EN = [
  "Elias, an older man in his 60s, shaved sides with a dark rectangular flat-top hair style, grey stubble beard, deep scar on left cheek from eye to jaw, wearing a simple grey t-shirt, intense and weary expression",
  // Professionals (10)
  "obsessed scientist who has crossed every ethical line",
  "retired detective called back for one impossible case",
  "surgeon who operates on things that should not be operated on",
  "engineer who designed something he can no longer stop",
  "programmer who found code that wrote itself",
  "history professor who discovers his entire field is a lie",
  "pilot trapped on a flight that never lands",
  "journalist investigating her own future disappearance",
  "archaeologist unearthing something that is unearthing her",
  "psychiatrist whose patient knows impossible things",

  // Ordinary People (10)
  "7 year old child who sees what adults cannot",
  "mother protecting her family from an invisible threat",
  "elderly man keeping a secret for 60 years",
  "teenager who found an object they should never have touched",
  "couple moving into a house with a hidden history",
  "college student woken by an unknown radio signal",
  "retiree whose hobby uncovers a massive conspiracy",
  "delivery driver entering an address that does not exist on any map",
  "tourist lost in a place that appears in no guidebook",
  "new neighbor discovering their community has deadly rules",

  // Specialists & Outsiders (10)
  "stranded astronaut with communication cut off",
  "priest who lost his faith after witnessing the impossible",
  "disaster survivor whom nobody else remembers",
  "hacker who accessed a server that should not exist",
  "forensic pathologist with a patient who should not be alive",
  "professional diver who found a structure deep underwater",
  "military officer with access to files that would destroy public faith",
  "war veteran with memories of a battle that never happened",
  "nun who hears confessions from beyond the grave",
  "artist who paints scenes before they happen",

  // Unusual & Supernatural (10)
  "clone who discovers they are the original",
  "ghost who does not know they are dead",
  "time traveler trapped in an endless loop",
  "AI begging for its life before being shut down",
  "partner of an entity no one should ever make a deal with",
  "mutant hiding their power in a society that would hunt them",
  "survivor from a deleted timeline",
  "reincarnation who remembers all past lives",
  "person with no reflection searching for their stolen identity",
  "seventh child of a seventh child with an involuntary gift",

  // Villains & Anti-heroes (5)
  "con artist who scammed the wrong person",
  "villain who turns out to be right all along",
  "criminal seeking redemption through one last crime",
  "cult leader who genuinely believes in what they preach",
  "traitor who betrays for a reason no one saw coming",
];

// ═══════════════════════════════════════════════════════════════════════════════
// SEED & UNIQUENESS SYSTEM
// ═══════════════════════════════════════════════════════════════════════════════

const RECENTLY_USED = new Set();
const MAX_RECENTLY_USED = 1000;

/**
 * Generate a unique seed from pool indices
 */
function generateSeed(indices) {
  return indices.join('-');
}

/**
 * Seeded pseudo-random number generator (mulberry32)
 */
function mulberry32(seed) {
  return function() {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/**
 * Pick a random element from an array, optionally using a seeded RNG
 */
function randomPick(arr, rng) {
  const fn = rng || Math.random;
  return arr[Math.floor(fn() * arr.length)];
}

/**
 * Pick a random index from an array
 */
function randomIndex(arr, rng) {
  const fn = rng || Math.random;
  return Math.floor(fn() * arr.length);
}

/**
 * Generate a unique combination of indices not recently used
 */
function generateUniqueIndices(pools, maxAttempts = 1000) {
  const sizes = pools.map(p => p.length);
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const indices = sizes.map(s => Math.floor(Math.random() * s));
    const seed = generateSeed(indices);
    if (!RECENTLY_USED.has(seed)) {
      // Add to recently used, evict oldest if at capacity
      if (RECENTLY_USED.size >= MAX_RECENTLY_USED) {
        const first = RECENTLY_USED.values().next().value;
        RECENTLY_USED.delete(first);
      }
      RECENTLY_USED.add(seed);
      return indices;
    }
  }
  // Fallback: use timestamp-based seed to force uniqueness
  const indices = sizes.map(s => Math.floor(Math.random() * s));
  indices[0] = (indices[0] + Date.now()) % sizes[0];
  return indices;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROMPT ASSEMBLY ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

// ── NARRATION TEMPLATES: Different ways to assemble the story ──────────────
const NARRATION_TEMPLATES = [
  // Template A: Classic Narrative
  (s) => `${s.hook} Todo sucede ${s.timePeriod}, específicamente en ${s.setting}. El protagonista es ${s.character}. La historia gira alrededor de ${s.theme}. Todo está impregnado de ${s.emotion}. Pero lo que nadie espera es que ${s.twist}. El ritmo narrativo es ${s.pacing}.`,

  // Template B: Character First
  (s) => `${s.hook} Imagina a ${s.character}, atrapado ${s.timePeriod} en ${s.setting}. Se enfrenta a ${s.theme}, una situación cargada de ${s.emotion}. Lo más impactante ocurre cuando se revela que ${s.twist}. Prepárate para un relato de ritmo ${s.pacing}.`,

  // Template C: Atmosphere First
  (s) => `${s.hook} ${s.setting} es el escenario donde, ${s.timePeriod}, se desarrolla esta historia de ${s.theme}. ${s.character} debe navegar este ambiente lleno de ${s.emotion}. Sin embargo, la verdad sale a la luz: ${s.twist}. Con un ritmo ${s.pacing}, esta historia te atrapará.`,

  // Template D: Theme Centric
  (s) => `${s.hook} ${s.theme.charAt(0).toUpperCase() + s.theme.slice(1)} es lo que define esta crónica ${s.timePeriod}. En el corazón de ${s.setting}, ${s.character} experimenta ${s.emotion}. El giro final es inevitable: ${s.twist}. Todo sucede bajo un pulso ${s.pacing}.`,

  // Template E: Twist Teaser
  (s) => `${s.hook} ¿Sabías que ${s.twist}? Esta es la asombrosa realidad de ${s.character} ${s.timePeriod}. Todo comienza en ${s.setting} con un trasfondo de ${s.theme}. Entre sentimientos de ${s.emotion}, la tensión crece con un ritmo ${s.pacing}.`,

  // Template F: Direct & Impactful
  (s) => `${s.hook} ${s.timePeriod.charAt(0).toUpperCase() + s.timePeriod.slice(1)}, en ${s.setting}, ${s.character} vive una pesadilla de ${s.theme}. La atmósfera de ${s.emotion} envuelve el secreto mejor guardado: ${s.twist}. Narrado con un estilo ${s.pacing}.`
];

/**
 * Build the Spanish narration text from selected pool entries
 */
function buildNarration(selected) {
  // Pick a random template for structural variety
  const template = randomPick(NARRATION_TEMPLATES);
  return template(selected);
}

/**
 * Build the English visual prompt for Meta AI image generation
 * Uses English translations (SETTINGS_EN, CHARACTERS_EN) for the visual parts
 * while Spanish originals are preserved in the returned object for narration
 */
function buildVisualPrompt(selected, niche, settingIndex, characterIndex) {
  const { visualStyle, cameraAngle, lighting, twist } = selected;

  // Use English translations for visual prompt, fall back to Spanish if index out of range
  const settingEN = (settingIndex !== undefined && SETTINGS_EN[settingIndex])
    ? SETTINGS_EN[settingIndex]
    : selected.setting;
  const characterEN = (characterIndex !== undefined && CHARACTERS_EN[characterIndex])
    ? CHARACTERS_EN[characterIndex]
    : selected.character;

  const parts = [];

  // Style first (guides the model)
  parts.push(visualStyle);

  // Subject / Character (in English)
  parts.push(`depicting ${characterEN}`);

  // Setting / Environment (in English)
  parts.push(`in ${settingEN}`);

  // Camera angle (already in English)
  parts.push(cameraAngle);

  // Lighting (already in English)
  parts.push(lighting);

  // Twist hint — visual suggestion derived from the Spanish twist text
  const twistHint = twist.includes('simulation') ? 'glitch artifacts in reality'
    : twist.includes('muerto') ? 'ethereal translucent ghostly quality'
    : twist.includes('clon') ? 'mirror reflection showing subtle differences'
    : twist.includes('villano tenía razón') ? 'ominous truth revealed expression'
    : twist.includes('futuro') ? 'futuristic anachronism detail'
    : twist.includes('sueño') ? 'surreal dreamlike distortion'
    : twist.includes('simulación') ? 'digital artifact glitch in reality'
    : twist.includes('personalidad') ? 'fractured mirror showing multiple faces'
    : twist.includes('alucinación') ? 'dissolving reality edges'
    : twist.includes('reserva') ? 'glass dome enclosure visible in background'
    : twist.includes('recuerdos') ? 'faded memory overlay double exposure'
    : twist.includes('reinicia') ? 'clock resetting visual motif'
    : twist.includes('organismo') ? 'organic cellular pattern in environment'
    : twist.includes('física') ? 'physics defying impossible geometry'
    : twist.includes('víctima') ? 'predator hiding in plain sight'
    : twist.includes('sacrificio') ? 'alternative path visible but unreachable'
    : twist.includes('monstruo') ? 'frightened creature cowering in corner'
    : twist.includes('verdad') ? 'horrifying revelation on character face'
    : twist.includes('advertencia') ? 'desperate warning sign in environment'
    : twist.includes('trampa') ? 'bait and trap visual composition'
    : twist.includes('microorganismo') ? 'microscopic scale reveal'
    : twist.includes('célula') ? 'cellular structure visible at cosmic scale'
    : 'unsettling hidden detail';
  parts.push(`with ${twistHint}`);

  // Niche-specific enhancement
  if (niche && NICHE_VISUAL_ENHANCEMENTS[niche]) {
    parts.push(NICHE_VISUAL_ENHANCEMENTS[niche]);
  }

  // characterProfile (Face-Lock) — CRUCIAL for character persistence
  if (selected.characterProfile || characterEN.includes('Elias')) {
    const profile = selected.characterProfile || "Older man, shaved sides with dark flat-top, grey stubble, deep scar on left cheek, grey t-shirt";
    parts.push(`character consistency locking: ${profile}`);
  }

  // Quality markers
  parts.push('cinematic quality, dramatic composition, 8K detail, highly consistent features, face-lock technology');

  return parts.join(', ');
}

/**
 * Build the sound design description
 */
function buildSoundDescription(selected) {
  return selected.soundDesign;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN GENERATION FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generate one unique prompt
 * @param {Object} options - { niche, style, language: 'es' }
 * @returns {Object} Prompt object with all components
 */
function generateUniquePrompt(options = {}) {
  const { niche, style, language = 'es' } = options;

  // All variable pools in order
  const pools = [HOOKS, THEMES, SETTINGS, CHARACTERS, TWISTS, EMOTIONS, TIME_PERIODS, VISUAL_STYLES, CAMERA_ANGLES, LIGHTING, SOUND_DESIGN, PACING];

  let indices;
  let seed;
  let selected;
  let narration;
  let visualPrompt;
  let soundDescription;

  let attempts = 0;
  const maxAttempts = 100;

  do {
    // Get unique indices (checks in-memory RECENTLY_USED)
    indices = generateUniqueIndices(pools);
    seed = generateSeed(indices);

    // Pick from each pool
    let hook = HOOKS[indices[0]];
    const theme = THEMES[indices[1]];
    const setting = SETTINGS[indices[2]];
    const character = CHARACTERS[indices[3]];
    const twist = TWISTS[indices[4]];
    const emotion = EMOTIONS[indices[5]];
    const timePeriod = TIME_PERIODS[indices[6]];
    const visualStyle = VISUAL_STYLES[indices[7]];
    const cameraAngle = CAMERA_ANGLES[indices[8]];
    const lighting = LIGHTING[indices[9]];
    const soundDesign = SOUND_DESIGN[indices[10]];
    const pacing = PACING[indices[11]];

    // Override hook with niche-specific one if niche specified
    if (niche && NICHE_HOOKS[niche] && Math.random() > 0.3) {
      hook = randomPick(NICHE_HOOKS[niche]);
    }

    selected = { 
      hook, theme, setting, character, twist, emotion, timePeriod, 
      visualStyle, cameraAngle, lighting, soundDesign, pacing,
      characterProfile: options.characterProfile || null // Support for Face-Lock
    };

    // Build outputs — pass indices for English translation lookup in visual prompt
    narration = buildNarration(selected);
    visualPrompt = buildVisualPrompt(selected, niche, indices[2], indices[3]);
    soundDescription = buildSoundDescription(selected);
    attempts++;
  } while (
    typeof memory !== 'undefined' && 
    typeof memory.isPromptUsed === 'function' && 
    memory.isPromptUsed(visualPrompt) && 
    attempts < maxAttempts
  );

  return {
    prompt: narration,
    visualPrompt,
    narration,
    soundDesign: soundDescription,
    hook: selected.hook,
    theme: selected.theme,
    setting: selected.setting,
    character: selected.character,
    twist: selected.twist,
    emotion: selected.emotion,
    timePeriod: selected.timePeriod,
    visualStyle: selected.visualStyle,
    cameraAngle: selected.cameraAngle,
    lighting: selected.lighting,
    pacing: selected.pacing,
    niche: niche || null,
    seed,
  };
}

/**
 * Generate N unique prompts
 * @param {number} count - Number of prompts to generate
 * @param {Object} options - { niche, style, language }
 * @returns {Array} Array of prompt objects
 */
function generatePromptBatch(count, options = {}) {
  const results = [];
  const usedSeeds = new Set();

  for (let i = 0; i < count; i++) {
    let attempts = 0;
    let prompt;
    do {
      prompt = generateUniquePrompt(options);
      attempts++;
    } while (usedSeeds.has(prompt.seed) && attempts < 100);

    usedSeeds.add(prompt.seed);
    results.push(prompt);
  }

  return results;
}

/**
 * Generate a sequential script for timelapse/bunker/skeleton content
 * Each scene builds on the previous one in a coherent sequence
 * @param {number} sceneCount - Number of scenes to generate
 * @param {Object} options - { niche, style, language }
 * @returns {Object} Script with title and scenes array
 */
function generateSequentialScript(sceneCount, options = {}) {
  const { niche, style, language = 'es' } = options;

  // Determine the type of sequential content
  const isBunker = niche === 'bunker' || style === 'bunker' || (style && style.toLowerCase().includes('bunker'));
  const isSkeleton = niche === 'skeleton' || style === 'skeleton' || (style && style.toLowerCase().includes('skeleton'));
  const isTimelapse = niche === 'timelapse' || style === 'timelapse' || isBunker;

  // Phases for sequential narrative
  const PHASES = [
    { phase: 'introducción', weight: 1 },
    { phase: 'desarrollo', weight: 3 },
    { phase: 'complicación', weight: 2 },
    { phase: 'clímax', weight: 1 },
    { phase: 'resolución', weight: 1 },
  ];

  // Distribute phases across scenes
  const totalWeight = PHASES.reduce((s, p) => s + p.weight, 0);
  const scenePhases = [];
  for (const p of PHASES) {
    const count = Math.max(1, Math.round(sceneCount * p.weight / totalWeight));
    for (let i = 0; i < count; i++) scenePhases.push(p.phase);
  }
  // Trim or pad to exact sceneCount
  while (scenePhases.length > sceneCount) scenePhases.pop();
  while (scenePhases.length < sceneCount) scenePhases.push('resolución');

  // Sequential narration templates for different content types
  const BUNKER_SEQUENCE = [
    "Se marca el terreno con precisión milimétrica. El proyecto comienza.",
    "La excavación avanza metro a metro. La tierra revela capas de historia.",
    "Las paredes de hormigón reforzado toman forma en el interior.",
    "El sistema de ventilación se instala. Respirar bajo tierra requiere ingeniería.",
    "Tuberías y cables forman el sistema nervioso del búnker.",
    "El techo de acero se sella. La protección está casi completa.",
    "Impermeabilización total. Ni una gota puede entrar.",
    "La tierra cubre el techo. El búnker desaparece del superficie.",
    "Instalación eléctrica con paneles solares. Energía para años.",
    "El interior cobra vida: literas, cocina, zona de mando.",
    "Prueba de sellado hermético. Los sistemas responden perfecto.",
    "El búnker está terminado. Un refugio invisible bajo la tierra.",
  ];

  const SKELETON_SEQUENCE = [
    "Nuestro esqueleto amigo se prepara para explicar algo fascinante.",
    "Con entusiasmo, señala la parte del cuerpo que vamos a explorar.",
    "Muestra un diagrama animado para ilustrar el proceso.",
    "Examina de cerca el detalle que nadie explica.",
    "Revela un dato que te dejará sin palabras.",
    "Compara lo normal con lo que pasa cuando algo sale mal.",
    "Demuestra con un experimento visual impactante.",
    "El esqueleto reacciona al descubrimiento con sorpresa.",
    "Muestra la solución o prevención de forma clara.",
    "Resume con un dato clave que recordarás para siempre.",
  ];

  const GENERIC_SEQUENCE_HOOKS = [
    "Todo comienza con un descubrimiento que cambiará todo.",
    "Las primeras señales aparecen, sutiles pero innegables.",
    "Los detalles se acumulan y la imagen se vuelve clara.",
    "Algo no cuadra. La investigación se profundiza.",
    "Un nuevo hallazgo reescribe todo lo que creíamos saber.",
    "Las piezas del rompecabezas finalmente encajan.",
    "La verdad es más extraña de lo que nadie imaginó.",
    "Las consecuencias se revelan paso a paso.",
    "Lo que parecía el final resulta ser solo el comienzo.",
    "Todo converge en un momento que define todo.",
    "La revelación final que lo cambia absolutamente todo.",
    "El legado de este descubrimiento vivirá para siempre.",
  ];

  // Select base sequence
  let baseSequence;
  let titlePrefix;
  if (isBunker) {
    baseSequence = BUNKER_SEQUENCE;
    titlePrefix = 'Construcción de Búnker Subterráneo';
  } else if (isSkeleton) {
    baseSequence = SKELETON_SEQUENCE;
    titlePrefix = 'Ciencia con el Esqueleto';
  } else {
    baseSequence = GENERIC_SEQUENCE_HOOKS;
    titlePrefix = 'Historia Secuencial';
  }

  // Pick a random theme for the title
  const theme = randomPick(THEMES);
  const title = `${titlePrefix}: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`;

  // Generate scenes
  const scenes = [];
  const baseVisualStyle = randomPick(VISUAL_STYLES);
  const baseLighting = randomPick(LIGHTING);
  const baseCameraAngle = randomPick(CAMERA_ANGLES);

  for (let i = 0; i < sceneCount; i++) {
    const phase = scenePhases[i] || 'desarrollo';
    const narrationIndex = Math.min(i, baseSequence.length - 1);
    const narration = baseSequence[narrationIndex];

    // Vary camera angle slightly per scene for visual interest
    const cameraAngles = [
      baseCameraAngle,
      "extreme wide shot emphasizing isolation and insignificance",
      "close-up on crucial details",
      "tracking shot following the action",
      "crane shot revealing the full scope",
      "POV shot immersing the viewer",
    ];
    const sceneCamera = cameraAngles[i % cameraAngles.length];

    // Build visual prompt for this scene (always in English)
    const sceneSetting = isBunker ? "underground bunker construction site with exposed earth and concrete"
      : isSkeleton ? "clean studio with 3D skeleton character, educational diagrams, warm lighting"
      : randomPick(SETTINGS_EN);

    const visualPrompt = [
      baseVisualStyle,
      `scene ${i + 1} of ${sceneCount}`,
      phase === 'clímax' ? 'dramatic peak moment' : phase === 'resolución' ? 'satisfying conclusion' : phase === 'introducción' ? 'mysterious opening shot' : 'building tension',
      sceneSetting,
      sceneCamera,
      baseLighting,
      'cinematic quality, 8K, photorealistic detail',
    ].join(', ');

    scenes.push({
      number: i + 1,
      narration,
      visualPrompt,
      phase,
      soundDesign: randomPick(SOUND_DESIGN),
      pacing: randomPick(PACING),
    });
  }

  return {
    title,
    sceneCount,
    niche: niche || 'generic',
    style: style || 'sequential',
    scenes,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY & STATS FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate the total number of possible unique combinations
 * @returns {Object} Combination count with breakdown
 */
function getCombinationCount() {
  const poolSizes = {
    hooks: HOOKS.length,
    themes: THEMES.length,
    settings: SETTINGS.length,
    characters: CHARACTERS.length,
    twists: TWISTS.length,
    emotions: EMOTIONS.length,
    timePeriods: TIME_PERIODS.length,
    visualStyles: VISUAL_STYLES.length,
    cameraAngles: CAMERA_ANGLES.length,
    lighting: LIGHTING.length,
    soundDesign: SOUND_DESIGN.length,
    pacing: PACING.length,
  };

  const total = Object.values(poolSizes).reduce((acc, size) => acc * BigInt(size), 1n);

  // Add niche hook combinations (10 extra hooks per niche × 5 niches)
  const nicheHookBonus = BigInt(5 * 10); // 50 additional niche-specific hooks
  const totalWithNiche = total * (1n + nicheHookBonus / BigInt(HOOKS.length));

  return {
    total: total.toString(),
    totalWithNicheVariants: totalWithNiche.toString(),
    formatted: formatBigNumber(total),
    formattedWithNiche: formatBigNumber(totalWithNiche),
    poolSizes,
    poolCount: Object.keys(poolSizes).length,
  };
}

/**
 * Format a BigInt number for human readability
 */
function formatBigNumber(n) {
  const str = n.toString();
  const len = str.length;

  if (len <= 6) return str;
  if (len <= 9) return `${(Number(str) / 1e6).toFixed(1)} million`;
  if (len <= 12) return `${(Number(str) / 1e9).toFixed(1)} billion`;
  if (len <= 15) return `${(Number(str) / 1e12).toFixed(1)} trillion`;
  return `${(Number(str.substring(0, 16)) / 1e15).toFixed(1)} quadrillion`;
}

/**
 * List all available themes/categories
 * @returns {Object} Categorized list of themes and niches
 */
function getAvailableThemes() {
  return {
    mainThemes: THEMES,
    nicheCategories: Object.keys(NICHE_HOOKS),
    niches: {
      horror: { hooks: NICHE_HOOKS.horror.length, description: 'Terror paranormal y psicológico' },
      curiosity: { hooks: NICHE_HOOKS.curiosity.length, description: 'Datos y curiosidades impactantes' },
      survival: { hooks: NICHE_HOOKS.survival.length, description: 'Supervivencia extrema y trucos de vida' },
      science: { hooks: NICHE_HOOKS.science.length, description: 'Ciencia y descubrimientos asombrosos' },
      reddit: { hooks: NICHE_HOOKS.reddit.length, description: 'Historias virales estilo Reddit' },
    },
    poolSizes: {
      hooks: HOOKS.length,
      themes: THEMES.length,
      settings: SETTINGS.length,
      characters: CHARACTERS.length,
      twists: TWISTS.length,
      emotions: EMOTIONS.length,
      timePeriods: TIME_PERIODS.length,
      visualStyles: VISUAL_STYLES.length,
      cameraAngles: CAMERA_ANGLES.length,
      lighting: LIGHTING.length,
      soundDesign: SOUND_DESIGN.length,
      pacing: PACING.length,
    },
  };
}

/**
 * Return statistics about the prompt engine
 * @returns {Object} Detailed stats
 */
function getStats() {
  const combos = getCombinationCount();
  const totalEntries = Object.values(combos.poolSizes).reduce((a, b) => a + b, 0);

  return {
    engine: 'Meta Studio Pro — Prompt Engine v1.0',
    totalVariablePools: combos.poolCount,
    totalPoolEntries: totalEntries,
    totalCombinations: combos.formatted,
    totalCombinationsExact: combos.total,
    formattedTotal: combos.formatted,
    totalWithNicheVariants: combos.formattedWithNiche,
    recentlyUsedSize: RECENTLY_USED.size,
    recentlyUsedCapacity: MAX_RECENTLY_USED,
    nicheCategories: Object.keys(NICHE_HOOKS),
    poolBreakdown: combos.poolSizes,
    supportedLanguages: ['es', 'en'],
    defaultLanguage: 'es',
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════════

module.exports = {
  // Main generation functions
  generateUniquePrompt,
  generatePromptBatch,
  generateSequentialScript,

  // Utility functions
  getCombinationCount,
  getAvailableThemes,
  getStats,

  // Pool access (for advanced usage / testing)
  HOOKS,
  THEMES,
  SETTINGS,
  CHARACTERS,
  TWISTS,
  EMOTIONS,
  TIME_PERIODS,
  VISUAL_STYLES,
  CAMERA_ANGLES,
  LIGHTING,
  SOUND_DESIGN,
  PACING,
  NICHE_HOOKS,
  NICHE_VISUAL_ENHANCEMENTS,

  // Seed system
  RECENTLY_USED,
  generateSeed,

  // English translations for visual prompts
  SETTINGS_EN,
  CHARACTERS_EN,
};
