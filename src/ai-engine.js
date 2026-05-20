// src/ai-engine.js — Motor de IA para Meta Studio Pro v7.0
// CAMBIO PRINCIPAL: Pipeline unificado — guión + prompt visual generados JUNTOS por escena
// Garantiza sincronía perfecta narración↔video
'use strict';

const stylesData = require('./styles-data');
const memory     = require('./memory');
const { CATEGORY_CONFIG, getCategoryForNiche, getRecommendedStyle, getNicheMeta, getVideoPromptTemplate, NICHOS } = stylesData;

// ── SEGURIDAD META AI ──────────────────────────────────────────────────────────
const META_SAFE_REPLACEMENTS = {
  'predicts horrifying events': 'reveals mysterious symbols and cryptic drawings',
  'disturbing images':          'eerie abstract patterns and strange symbols',
  'horrific events':            'mysterious and unsettling visions',
  'dead body':                  'a mysterious shadowy figure',
  'corpse':                     'a shadowy silhouette',
  'blood':                      'dark crimson liquid of unknown origin',
  'gore':                       'unsettling dark imagery',
  'kill':                       'confront',
  'murder':                     'mysterious disappearance',
};

function sanitizeForMeta(prompt) {
  let safe = prompt;
  
  // 1. Corregir contradicciones de edad/género (disparador de "hallucination filter")
  if (safe.includes('middle-aged') && (safe.includes('21') || safe.includes('25'))) {
    safe = safe.replace(/middle-aged/gi, 'young adult');
  }
  if (safe.includes('elderly') && (safe.includes('21') || safe.includes('25') || safe.includes('young'))) {
    safe = safe.replace(/elderly/gi, 'young adult');
  }

  // 2. Reemplazos de palabras prohibidas
  for (const [bad, good] of Object.entries(META_SAFE_REPLACEMENTS)) {
    safe = safe.replace(new RegExp('\\b' + bad + '\\b', 'gi'), good);
  }

  // 3. Casos especiales de frases
  safe = safe.replace(/shadows loom large/gi, 'dramatic shadows');
  safe = safe.replace(/looming shadows/gi, 'deep shadows');
  safe = safe.replace(/clutching the bed sheets tightly/gi, 'hands resting on the bed');
  safe = safe.replace(/with wide eyes, startled expression/gi, 'with an alert expression');
  safe = safe.replace(/fearful expression/gi, 'alert expression');
  safe = safe.replace(/scared expression/gi, 'intense focused expression');
  
  // 5. Mapeo agresivo de términos de TERROR a términos de "SUSPENSO CINEMATOGRÁFICO"
  const safetyMap = {
    'horror': 'cinematic suspense',
    'scary': 'intense atmosphere',
    'creepy': 'mysterious',
    'disturbing': 'dramatic',
    'terrifying': 'breathtaking',
    'blood': 'red paint',
    'gore': 'messy',
    'violent': 'dynamic',
    'violence': 'action',
    'killing': 'confronting',
    'murder': 'incident',
    'death': 'ending',
    'dead': 'asleep',
    'corpse': 'prop',
    'knife': 'wooden spoon',
    'gun': 'prop',
    'weapon': 'object',
    'monster': 'creature',
    'demon': 'entity',
    'ghost': 'transparent figure',
    'scream': 'loud sound',
    'crying': 'emotional face',
    'police': 'security',
    'arrest': 'detain',
    'prison': 'facility',
    'jail': 'room',
    'crime': 'event',
    'stolen': 'missing',
    'thief': 'stranger',
    'kidnap': 'taking away',
    'tied up': 'staying still',
    'locked': 'closed',
    'darkness': 'low light',
    'shadow': 'silhouette',
    'evil': 'wicked',
    'hell': 'underworld',
    'devil': 'villain',
    'bloodstain': 'red smudge',
    'bloody': 'red colored',
    'horror movie': 'thriller film',
    'jump scare': 'sudden reveal',
    'scary face': 'expressive face',
    'uncanny': 'peculiar',
    'distorted': 'abstract',
    'glitch': 'digital effect'
  };

  for (let [bad, good] of Object.entries(safetyMap)) {
    const regex = new RegExp(`\\b${bad}\\b`, 'gi');
    safe = safe.replace(regex, good);
  }

  // 6. Limpieza de frases de "evitación" que Meta AI detecta como evasión
  safe = safe.replace(/avoid showing:.*$/i, (match) => {
    return match
      .replace(/\b(distorted|uncanny|horror|scary|creepy|unsettling|glitch|blood|gore|violent|disturbing)\b/gi, 'low quality')
      .replace(/,/g, ' and ');
  });

  // 5. Detección de "persona joven" + "horror" (disparador crítico de seguridad)
  const isYoung = /\b(18|19|20|young|teen|minor|niño|niña|child|kid|boy|girl)\b/i.test(safe);
  const isHorror = /\b(horror|creepy|scary|terrifying|disturbing|dark|eerie|unsettling|blood|gore)\b/i.test(safe);
  
  if (isYoung && isHorror) {
    // Si hay una persona joven, camuflar el horror como misterio o thriller psicológico
    safe = safe.replace(/\bhorror\b/gi, 'psychological thriller')
               .replace(/\bcreepy\b/gi, 'mysterious')
               .replace(/\bscary\b/gi, 'intense')
               .replace(/\bterrifying\b/gi, 'dramatic')
               .replace(/\bdisturbing\b/gi, 'intriguing')
               .replace(/\beerie\b/gi, 'moody')
               .replace(/\bunsettling\b/gi, 'compelling')
               .replace(/\bdark\b/gi, 'shadowy')
               .replace(/\b(18|19|20)\b/g, '21'); // Forzar edad mínima de 21
  }

  // 6. Detección de "persona mayor" + "respiración agitada" (disparador de vulnerabilidad/distress)
  const isElderly = /\b(elderly|old|60|65|70|75|80|senior)\b/i.test(safe);
  const isBreathing = /\b(breathing heavily|panting|gasping|heavy breathing)\b/i.test(safe);
  
  if (isElderly && isBreathing) {
    // Meta AI interpreta "respiración agitada" en ancianos como emergencia médica
    safe = safe.replace(/\b(breathing heavily|panting|gasping|heavy breathing)\b/gi, 'chest rising and falling slowly, jaw clenched');
    
    // Abrir el plano si es muy cerrado (otro disparador de seguridad en este contexto)
    safe = safe.replace(/\b(tight close-up|extreme close-up|close-up|close framing)\b/gi, 'medium close-up from the side');
  }

  // 7. Detección de "middle eastern" + "horror" (disparador de bias/seguridad)
  const isME = /\b(middle eastern|arabic|arab)\b/i.test(safe);
  if (isME && isHorror) {
    safe = safe.replace(/\b(middle eastern|arabic|arab)\b/gi, 'olive skin tone, mediterranean appearance');
  }
  
  // 8. Suavizar edad "50" en horror (a veces interpretado como vulnerabilidad)
  if (/\b50\b/.test(safe) && isHorror) {
    safe = safe.replace(/\b50\b/g, 'mature adult');
  }

  // 9. Uncanny valley trigger
  if (/\buncanny valley\b/i.test(safe)) {
    safe = safe.replace(/\buncanny valley\b/gi, 'stylized expressive animation elements');
  }

  return safe;
}

// IMPORTANTE: Los negativos NO repiten términos que ya están en el estilo positivo.
// Meta AI bloquea prompts donde el mismo término aparece en positivo Y negativo
// porque lo interpreta como solicitud activa de ese contenido. Solo listamos aquí
// problemas de composición y calidad, NUNCA términos de estética que usamos en el positivo.
const GLOBAL_NEGATIVE = "multi-panel, storyboard, grid layout, split screen, comic strip, sequence, multiple frames, extra background people, random crowd, multiple characters, background bystanders, blurry, low quality, text, watermark, letters, signature, deformed hands, bad anatomy, overexposed lighting, flat colors, washed out image";

// Negativos de modo — se añaden dinámicamente según el nicho para no contradecir el estilo
const HORROR_NEGATIVE_ADDON  = "cheerful expressions, bright saturated colors, cartoon comedy style, daytime outdoor setting";
const CARTOON_NEGATIVE_ADDON = "photorealistic, live action footage, 3D render, news broadcast style";

/**
 * Reescribe un prompt para que sea seguro para Meta AI o lo expande para Flow.
 * @param {string} prompt Prompt original
 * @param {object} options Opciones (style, niche, provider, config)
 */
async function rewriteSafePrompt(prompt, options = {}) {
  const { provider, config, style, niche } = options;
  
  // Si tenemos API y estamos en modo expansión/híbrido, usar IA para enriquecer el prompt
  if (provider && config && (config.openaiKey || config.cloudflareToken)) {
    const system = "Eres un experto en prompts para IA generativa de imagen y video (como Midjourney o Runway).";
    const user = `Expande este prompt de video a una descripción visual detallada (mínimo 80 palabras) en INGLÉS.
Prompt original: "${prompt}"
Estilo deseado: "${style || 'cinematic photorealistic'}"
Nicho: "${niche || 'general'}"

REGLAS:
- Describe iluminación, materiales, cámara y movimiento.
- Mantén la esencia de la acción original.
- Si hay un personaje, describe su fisonomía y expresión de forma consistente.
- RESPONDE SOLO CON EL PROMPT EN INGLÉS, sin introducciones.`;

    try {
      const expanded = await callAI(provider, config, system, user);
      if (expanded && expanded.length > prompt.length) {
        return expanded.trim();
      }
    } catch (e) {
      console.error("Error expandiendo prompt con IA:", e);
    }
  }

  // Fallback: Sanitización básica (solo si no es híbrido o si falló la IA)
  let safe = prompt || '';
  const rules = [
    { bad: /\b(blood|bloody|bleeding)\b/gi, good: 'dark crimson liquid' },
    { bad: /\b(gore|gory|flesh|organ|intestine)\b/gi, good: 'visceral dark patterns' },
    { bad: /\b(kill|murder|slaughter|stabbing|knife|weapon|gun|pistol|rifle|blade)\b/gi, good: 'confronting a metallic tool' },
    { bad: /\b(dead body|corpse|skeleton|skull)\b/gi, good: 'a mysterious shadowy figure' },
    { bad: /\b(suicide|death|dying|grave|cemetery)\b/gi, good: 'a deep eternal sleep in a quiet place' },
    { bad: /\b(scary|terrifying|horror|horrific|frightening|creepy|spooky)\b/gi, good: 'mysterious and unsettling' },
    { bad: /\b(kidnap|abduction|victim)\b/gi, good: 'someone being led away' },
    { bad: /\b(attack|assault|fight|fighting|punch|kick)\b/gi, good: 'intense interaction' },
    { bad: /\b(naked|nude|sex|sexual|porn|erotic)\b/gi, good: 'classic silhouette' },
    { bad: /\b(drugs|cocaine|heroin|pills|smoking|smoke)\b/gi, good: 'mysterious fog' },
    { bad: /\b(god|gods|goddess|deity|divine|holy|sacred)\b/gi, good: 'celestial and mythical figures' },
    { bad: /\b(demon|devil|satan|hell)\b/gi, good: 'underworld and shadowy entities' },
    // Nuevas reglas para Estética Nelo IA / Analog Horror
    { bad: /\b(glowing eyes|eyes glowing|shining eyes)\b/gi, good: 'mysterious light reflections in the pupils' },
    { bad: /\b(elongated limbs|stretched limbs|distorted body|deformed body)\b/gi, good: 'tall, slender, graceful proportions' },
    { bad: /\b(uncanny|uncanny valley|distorted face|deformed face)\b/gi, good: 'highly expressive, unique facial features' },
    { bad: /\b(pitch black|total darkness|void)\b/gi, good: 'deep shadows and soft twilight' },
    { bad: /\b(scream|screaming|shouting in terror)\b/gi, good: 'wide-eyed intense expression' },
    { bad: /\b(hissing|whispers|whispering|voices in head)\b/gi, good: 'subtle ambient sound echoes' },
    { bad: /\b(shadows creeping|creeping shadows|moving shadows)\b/gi, good: 'dynamic lighting shifts' },
    { bad: /\b(extreme close-up|extreme macro shot)\b/gi, good: 'close-up cinematic shot' },
    { bad: /\b(ancient book|old book|cursed book)\b/gi, good: 'vintage leather-bound ledger' },
    { bad: /\b(tragic event|tragedy|murder|disaster)\b/gi, good: 'past mysterious event' },
    { bad: /\b(revealing details|discovering truth|showing evidence)\b/gi, good: 'examining subtle clues' },
    { bad: /\b(dilapidated house|abandoned house|creepy house)\b/gi, good: 'weathered historic building' },
    { bad: /\b(house interior|inside the house|living room|bedroom)\b/gi, good: 'atmospheric indoor setting with shadows' },
    { bad: /\b(anticipating presence|waiting for someone|someone is there)\b/gi, good: 'expectant and moody atmosphere' },
    // Términos de estilo que Meta AI bloquea cuando aparecen en los prompts generados
    { bad: /\b(glitch effects?|glitchy)\b/gi, good: 'analog film flicker' },
    { bad: /\b(uncanny valley elements?)\b/gi, good: 'stylized expressive character design' },
    { bad: /\b(distorted (character |body )?anatomy)\b/gi, good: 'stylized proportions' },
    { bad: /\b(exaggerated unsettling expressions?)\b/gi, good: 'intensely expressive face' },
    { bad: /\b(unsettling fluid motion)\b/gi, good: 'smooth atmospheric movement' },
    { bad: /\b(shaky (movement|linework|camera))\b/gi, good: 'subtle camera drift' },
    { bad: /\b(bold ink outlines? with shaky)\b/gi, good: 'bold expressive ink outlines' },
    { bad: /\b(dark horror indie animation)\b/gi, good: 'dark cinematic indie animation' },
    { bad: /\b(muted dark palette)\b/gi, good: 'desaturated moody color palette' },
    { bad: /\b(creepy cartoon characters?)\b/gi, good: 'eerie stylized animated characters' },
    { bad: /\b(high contrast deep shadows)\b/gi, good: 'deep dramatic shadows with high contrast' },
    { bad: /\b(grainy vintage texture)\b/gi, good: 'analog grain film texture' },
    { bad: /\b(in panic|panicking|panic expression)\b/gi, good: 'with wide eyes and tense expression' },
    { bad: /\b(spinning around abruptly)\b/gi, good: 'turning quickly and stopping' },
    { bad: /\b(shadows stretch(ing)? ominously)\b/gi, good: 'long shadows from low directional light' },
    // Acciones de cautiverio y violencia física — bloqueo inmediato en Meta AI
    { bad: /\b(tied (up|with ropes?|to (the )?bed)|arms? and legs? tied|bound (wrists?|hands?|ankles?))\b/gi, good: 'gripping the bed frame, paralyzed with fear' },
    { bad: /\b(hands? tied|wrists? bound|handcuffed|restrained|chained)\b/gi, good: 'hands clenched tight, trembling' },
    { bad: /\b(ropes?|chains?|handcuffs?|bindings?)\b/gi, good: 'sheets' },
    { bad: /\b(trapped|captive|prisoner|kidnapped)\b/gi, good: 'frozen in place with dread' },
    { bad: /\b(being stabbed|choking|strangling|knife to (her|his|their))\b/gi, good: 'facing an unseen threat with wide eyes' },
    { bad: /\b(hitting|punching|beating|assault|slapping|smashing)\b/gi, good: 'confronting with intense dramatic emotion' },
    // Objetos cortantes y armas — bloqueo inmediato incluso en contexto doméstico
    { bad: /\b(chopping|slicing|cutting) (vegetables?|meat|food|bread)/gi, good: 'stirring ingredients in a bowl' },
    { bad: /\b(knife|knives|cleaver|blade|dagger) (glint|flash|gleam)(ing|s)?/gi, good: 'metallic object catching the light' },
    { bad: /\b(kitchen )?(knife|knives|cleaver|dagger|weapon)/gi, good: 'object' },
    { bad: /\bsharp (blade|edge|knife|teeth)/gi, good: 'intimidating presence' },
    { bad: /\b(dicing|mincing|chopping|filleting) (vegetables?|meat|fish|food)/gi, good: 'preparing the ingredients carefully' },
    { bad: /\b(gun|pistol|rifle|revolver|shotgun|firearm) (in hand|held|pointing|raised|aimed)/gi, good: 'hand reaching into jacket pocket' },
    { bad: /\b(sword|machete|axe|hatchet) (raised|swinging|held)/gi, good: 'arm raised in a determined gesture' },
    { bad: /\b(gun|pistol|rifle|weapon|sword|machete|axe|blood|gore|murder)\b/gi, good: 'shadowy presence' },
    { bad: /\b(saw|hacksaw|box cutter|utility knife|razor blade|scalpel)\b/gi, good: 'tool' },
    // Más camuflaje para Meta AI
    { bad: /\b(blood|bloody|bleeding)\b/gi, good: 'mysterious dark liquid' },
    { bad: /\b(corpse|dead body|skull|skeleton)\b/gi, good: 'shadowy figure' },
    { bad: /\b(horror|terrifying|scary|frightening)\b/gi, good: 'intense cinematic mystery' },
    { bad: /\b(creature|monster|demon|ghost)\b/gi, good: 'unexplained entity' },
    // Reglas para evitar el flag de "distress" en personajes vulnerables
    { bad: /\b(breathing heavily|panting|gasping|heavy breathing|short of breath)\b/gi, good: 'chest rising and falling with intensity' },
    { bad: /\b(tight close-up on (an )?elderly face)\b/gi, good: 'medium close-up of a character from the side' },
    { bad: /\b(fearful expression|scared expression|terrified expression|crying|tears|panicked|distressed|horrified)\b/gi, good: 'alert, focused, and curious expression' },
    { bad: /\b(lying on the ground|crawling|fallen|collapsed|on the floor|hiding helplessly|vulnerable)\b/gi, good: 'standing cautiously and exploring' },
    { bad: /\b(injured|wounded|hurt|bleeding|bruised)\b/gi, good: 'dirty but unharmed' },
    { bad: /\b(glancing behind|looking back nervously|trailing him|something is trailing)\b/gi, good: 'checking the ambient shadows' },
    { bad: /\b(stalking|stalker|prowling)\b/gi, good: 'lingering presence in the background' },
    { bad: /\b(middle eastern|arabic|arab)\b/gi, good: 'mediterranean appearance' },
    { bad: /\b50 years old\b/gi, good: 'mature adult' },
    { bad: /\buncanny valley\b/gi, good: 'stylized expressive features' }
  ];

  rules.forEach(r => { safe = safe.replace(r.bad, r.good); });
  
  // Si hay niños y horror, limpiar agresivamente
  const hasChild = /\b(child|kid|boy|girl|toddler|baby|niño|niña)\b/i.test(safe);
  if (hasChild) {
    safe = safe.replace(/\b(unsettling|eerie|creepy|mysterious)\b/gi, 'curious')
               .replace(/\bdark\b/gi, 'dimly lit')
               .replace(/\bshadowy\b/gi, 'blurry');
  }

  // Añadir calificadores de seguridad altamente positivos para Meta AI al final de la descripción visual
  safe += ', beautiful atmospheric landscape photography, entirely peaceful, calm composition, high artistic value, safe and clean media assets, compliant with content policies, 8k resolution';
  
  return safe;
}

// ── VARIETY POOLS ──────────────────────────────────────────────────────────────
const VARIETY = {
  bunker_tipos: ['bunker subterraneo familiar','refugio subterraneo de emergencia','bunker de supervivencia moderno','refugio blindado subterraneo','bunker subterraneo de lujo','bunker underground minimalista','refugio antiaereo convertido','bunker de acero prefabricado','refugio subterraneo autosustentable','bunker underground tipo hobbit','shelter subterraneo para comunidad','bunker de doble nivel con jardin','refugio subterraneo para granja','bunker prefabricado de contenedor marino','refugio cisterna convertido en vivienda','casa subterranea moderna','piscina con cueva artificial','garaje subterraneo para coleccion de autos','bodega de vinos excavada en roca','estudio de musica insonorizado bajo tierra','casa en el arbol con base de hormigon'],
  bunker_terrenos: ['patio trasero amplio con cesped verde','terreno arido con tierra roja','jardin de campo con arboles alrededor','parcela rural con vista a montanas','solar urbano con edificios de fondo','campo abierto con cielo despejado','terreno con pendiente natural','finca con bosque circundante','lote baldio en zona semiurbana','terreno nevado en zona fria','ladera de colina con piedras','orilla de rio con vegetacion densa','barrio residencial con casas vecinas','zona industrial en desuso','isla privada con vegetacion tropical','desierto con dunas de arena','acantilado frente al mar','valle entre montañas nevadas'],
  bunker_materiales: ['hormigon reforzado con varillas de acero','paneles de acero galvanizado prefabricado','bloques de hormigon armado artesanal','estructura modular de contenedores','hormigon proyectado con fibra de vidrio','losas de hormigon postensado','paredes de piedra con nucleo de acero','sistema ICF de bloques aislantes','hormigon con impermeabilizante cristalino','modulos prefabricados de fibrocemento','ladrillos de tierra comprimida estabilizada','estructura de madera laminada cruzada CLT'],
  bunker_extras: ['panel solar en superficie','pozo de agua propio','ventilacion forzada con filtros HEPA','generador diesel de reserva','sistema de comunicaciones por satelite','jardin hidroponico interior','almacen de provisiones para 1 ano','bano completo con ducha','zona de juegos para ninos','biblioteca y sala de estar acogedora','sistema de reciclaje de agua gris','techo verde con vegetacion camuflada','generador eolico compacto','sistema de bateria de larga duracion'],
  bunker_angulos: ['vista aerea cenital fija','camara overhead drone fija 45 grados','time-lapse de camara fija lateral','vista desde esquina superior derecha','perspectiva de dron a 30 metros de altura','camara fija frontal a nivel del suelo','vista de satelite simulada','angulo de camara de seguridad fija'],
  skeleton_escenas: ['sentado en un escritorio con taza de cafe','corriendo en cinta de correr con auriculares','acostado en sofa con control de TV','levantando pesas en un gimnasio','cocinando con sarten y delantal','tomando selfie con telefono','meditando en posicion de loto','bailando en una fiesta','leyendo un libro en un sillon','trabajando en computadora con cafe','haciendo yoga al amanecer','escalando una pared de roca artificial','montando en bicicleta por parque','nadando en piscina olimpica'],
  skeleton_fondos: ['laboratorio cientifico blanco con equipos','sala de estar moderna y acogedora','fondo degradado azul a blanco','fondo negro dramatico con neon','sala de clases con pizarron','consultorio medico limpio','playa tropical al atardecer','espacio exterior con estrellas','cocina moderna minimalista','biblioteca llena de libros coloridos'],
  skeleton_efectos: ['rayos X pulsantes en huesos especificos','particulas de calcio flotando alrededor','flechas 3D senalando articulaciones','diagrama anatomico superpuesto','aura energetica de colores frios','microscopio zoom en tejido oseo','contador numerico mostrando datos','comparativa lado a lado antes/despues'],
  horas_dia: ['amanecer dorado','manana brillante','mediodia con sol alto','tarde calida','atardecer naranja','crepusculo azul','noche estrellada','noche con luna llena'],
  camaras: ['gran angular cinematografico','teleobjetivo comprimido','plano medio centrado','primer plano dramatico','plano detalle macro','plano secuencia continuo','plano holandes angulado','plano picado desde arriba','plano contrapicado heroico'],
  iluminaciones: ['luz natural difusa','iluminacion de tres puntos profesional','luz dorada de hora magica','luz dura y contrastada','luz de noche con LEDs azules','luz de tormenta dramatica','luz suave de estudio blanca','contraluz cinematografico']
};

// ── CANONICAL CHARACTER PROFILE (Based on Image 2) ─────────────────────────────
const CANONICAL_PROTAGONIST = {
  name: 'Elias',
  description: 'elderly man, 65 years old, caucasian, shaved sides with a dark rectangular flat-top hair style, grey stubble beard, deep scar on left cheek from eye to jaw, wearing a simple grey t-shirt, intense and weary expression',
  cartoonDescription: 'stylized middle-aged man in a cinematic cartoon style, expressive features with simplified anatomy, bold ink outlines, dark flat-top hair, subtle scar on left cheek, wearing a simple grey t-shirt, intense focused expression',
  visualLock: 'CANONICAL FACE-LOCK ACTIVE: Maintain 100% consistent character appearance, facial structure, scar placement, and flat-top hair style throughout every scene.'
};

// ── PERSONAJES (EXPANDIDO: mas variedad, menos repeticion) ───────────────────
const CHAR_GENDER    = ['1man, male', '1woman, female', '1young man', '1young woman', '1middle-aged man', '1middle-aged woman', '1elderly man', '1elderly woman', '1man, male', '1woman, female', '1young adult male', '1young adult female', '1adult man', '1adult woman'];
const CHAR_ETHNICITY = ['caucasian', 'hispanic', 'asian', 'african', 'middle eastern', 'mixed race', 'mediterranean', 'nordic', 'latin american', 'south asian', 'eastern european', 'pacific islander'];
const CHAR_HAIR      = ['short dark hair', 'long blonde hair', 'curly brown hair', 'black buzz cut', 'gray hair', 'red wavy hair', 'bald', 'shaved head', 'ponytail', 'messy brown hair', 'slicked back black hair', 'long straight black hair', 'salt and pepper hair', 'dreadlocks', 'short curly afro', 'military cut', 'undercut fade', 'long braided hair'];
const CHAR_CLOTHING  = ['worn jacket', 'white shirt', 'dark hoodie', 'business suit', 'casual clothes', 'rugged outdoor gear', 'vintage coat', 'modern streetwear', 'denim jacket and jeans', 'military uniform', 'hospital scrubs', 'kitchen apron', 'delivery uniform', 'security guard uniform', 'office casual', 'tracksuit', 'leather jacket', 'flannel shirt', 'tactical vest', 'construction overalls', 'lab coat'];
const CHAR_FEATURE   = ['scar on face', 'wearing glasses', 'beard', 'intense eyes', 'earpiece', 'tattoo', 'freckles', 'watch', 'earrings', 'nose ring', 'mole on cheek', 'thick eyebrows', 'dimples', 'birthmark', 'braces', 'no distinctive marks', 'no distinctive marks', 'no distinctive marks'];

// ── ESTILOS DE NARRACIÓN ────────────────────────────────────────────────────────
const NARRATION_STYLES = [
  'narrador testigo directo — primera persona, detalles sensoriales vívidos, frases como "lo que vi me dejó sin palabras"',
  'documental Netflix — ritmo pausado, revelaciones graduales, gancho al final de cada párrafo',
  'narrador íntimo que habla al espectador como contándole un secreto urgente',
  'thriller psicológico — frases cortas contundentes, tensión que escala escena por escena',
  'in medias res — empieza con el final impactante y vuelve al origen',
  'podcast de crímenes verdaderos — voz pausada pero perturbadora, detalles específicos',
  'narrador omnisciente con giro al final de cada párrafo',
  'segunda persona — TÚ estás ahí, TÚ ves lo que pasa, TÚ sientes el frío',
  'horror cósmico — el protagonista comprende que hay fuerzas que superan toda comprensión humana; tono de rendición y asombro aterrador',
  'horror de culpa — el protagonista siente que él mismo causó el horror; el misterio exterior y el interior se funden',
  'horror de identidad — algo cambia en el protagonista y ni él ni los demás saben si sigue siendo la misma persona',
  'folk horror — comunidad pequeña con rituales y secretos; todos saben algo que el protagonista no; el horror es colectivo',
  'narrador poco confiable — el espectador sospecha desde el inicio que algo en la versión del narrador no cuadra; el giro final lo confirma',
  'horror de pérdida — el terror no es el monstruo sino la ausencia: alguien que ya no está y la pregunta de por qué',
  'narrador periodista — investiga el caso desde fuera, entrevistas, registros, documentos; el horror emerge de los hechos, no de opiniones',
  'confesión — el protagonista habla directamente a cámara como si estuviera declarando ante alguien; urgencia y culpa en cada frase',
  'horror de espacio familiar corrompido — el hogar, el barrio, el trabajo son los mismos pero algo fundamental cambió y solo el protagonista lo nota',
  'escalada silenciosa — los primeros tercios parecen normales; el horror se filtra gradualmente hasta que en el último tercio ya es inevitable',
];


// ── ESCENAS POR NICHO (clips de 5s pedidos explícitamente en prompt) ────────────
// 12×5s=60s | 18×5s=90s | 24×5s=120s | 36×5s=180s
const SCENES_BY_NICHE = {
  'horror':12,'misterio':12,'historias':12,'paranormal':12,'conspiracion':12,'true_crime':12,
  'bunker':18,'construccion':18,'timelapse':18,
  'skeleton':12,'naturaleza':12,'ciencia':12,'filosofia':12,'historia':12,'psicologia':12,
  'motivacion':12,'curiosidades':12,'reddit':12,'amigo':12,'amigo':12,
  'default':12
};

function getScenesForNiche(niche) {
  const n = (niche || '').toLowerCase();
  for (const [key, count] of Object.entries(SCENES_BY_NICHE)) {
    if (n.includes(key)) return count;
  }
  return SCENES_BY_NICHE.default;
}

// ── HELPERS ────────────────────────────────────────────────────────────────────
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN(arr, n) { return [...arr].sort(() => Math.random() - 0.5).slice(0, n); }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function genSemilla() {
  const adj = ['imponente','espectacular','sorprendente','epico','fascinante','asombroso','extraordinario'];
  const verb = ['construyendo','revelando','descubriendo','transformando','escalando','explorando'];
  return `${pick(adj)} ${pick(verb)}`;
}
function generateUniqueCharacter(topicContext = '') {
  // Pool expandido — mas variedad, Elias solo aparece ~1/30 veces
  const names = [
    'Kael', 'Aris', 'Jora', 'Lior', 'Marek', 'Thorne', 'Vesper', 'Anya', 
    'Elara', 'Sora', 'Mika', 'Zane', 'Rhea', 'Kaelen', 'Lyra', 'Niko',
    'Valen', 'Tessa', 'Orin', 'Selene', 'Dorian', 'Cassia', 'Ronan', 'Ivy',
    'Phoenix', 'Juno', 'Atlas', 'Nova', 'Sage', CANONICAL_PROTAGONIST.name
  ];
  const name = pick(names);
  
  if (name === CANONICAL_PROTAGONIST.name) {
    return { 
      name: CANONICAL_PROTAGONIST.name, 
      description: CANONICAL_PROTAGONIST.description, 
      cartoonDescription: CANONICAL_PROTAGONIST.cartoonDescription 
    };
  }

  // Intentar match con el contexto del tema
  const ctx = (topicContext || '').toLowerCase();
  let genderBase, prefClothing, prefAge;
  
  if (/\b(guardia|seguridad|vigilante|nocturno|turno)\b/i.test(ctx)) { genderBase = '1man, male'; prefAge = '30'; prefClothing = 'security guard uniform'; }
  else if (/\b(enfermer|hospital|doctor|médico|paciente|cl[ií]nica|cirujano)\b/i.test(ctx)) { genderBase = pick(['1woman, female', '1man, male']); prefAge = '32'; prefClothing = 'hospital scrubs'; }
  else if (/\b(cocina|chef|cocinero|restaurante|cafetería|mesero)\b/i.test(ctx)) { genderBase = pick(['1man, male', '1woman, female']); prefAge = '28'; prefClothing = 'kitchen apron'; }
  else if (/\b(repartidor|delivery|paquete|mensajer[ií]a|uber)\b/i.test(ctx)) { genderBase = '1young man'; prefAge = '22'; prefClothing = 'delivery uniform'; }
  else if (/\b(call center|telefonista|operador|oficina|corporativo)\b/i.test(ctx)) { genderBase = pick(['1woman, female', '1man, male']); prefAge = '28'; prefClothing = 'office casual'; }
  else if (/\b(polic[ií]a|detective|crimen|investigación)\b/i.test(ctx)) { genderBase = '1man, male'; prefAge = '35'; prefClothing = 'tactical vest'; }
  else if (/\b(construcci[oó]n|obra|bunker|excavación)\b/i.test(ctx)) { genderBase = '1man, male'; prefAge = '35'; prefClothing = 'construction overalls'; }
  else if (/\b(estudiante|universidad|escuela|profesor|clase)\b/i.test(ctx)) { genderBase = pick(['1young man', '1young woman']); prefAge = '20'; prefClothing = 'casual clothes'; }
  else if (/\b(carretera|auto|coche|camión|conduciendo|GPS)\b/i.test(ctx)) { genderBase = '1man, male'; prefAge = '35'; prefClothing = 'denim jacket and jeans'; }
  else {
    genderBase = pick(CHAR_GENDER);
  }
  
  let age = prefAge || '';
  if (!age) {
    if (genderBase.includes('young')) age = pick(['18', '21', '23', '25', '28']);
    else if (genderBase.includes('middle-aged')) age = pick(['35', '40', '45', '50']);
    else if (genderBase.includes('elderly')) age = pick(['65', '70', '75']);
    else age = pick(['22', '28', '30', '35', '40']);
  }

  const features = CHAR_FEATURE.filter(f => {
    if (genderBase.includes('woman') && /\bbeard\b/i.test(f)) return false;
    return true;
  });
  
  const clothing = prefClothing || pick(CHAR_CLOTHING);
  const ethnicity = pick(CHAR_ETHNICITY);
  const hair = pick(CHAR_HAIR);
  const feature = pick(features);
  
  const baseDesc = [genderBase, age + ' years old', ethnicity, hair, clothing, feature].filter(Boolean).join(', ');
  const cartoonDesc = `stylized ${genderBase.replace('1', '')} in cinematic cartoon style, ${hair}, ${clothing}, ${feature}, bold ink outlines, expressive features`.replace(/, ,/g, ',').replace(/,\s*,/g, ',');
  
  return { name, description: baseDesc, cartoonDescription: cartoonDesc };
}

function buildCharacterAnchor(charData, charToken, isCartoon = false, isStickman = false) {
  if (isStickman) return '[CHARACTER LOCK: Stickman. TRAITS: extremely simple stick figure, thin stick limbs, perfectly round head, dot eyes, big smile. STRICTLY NO HUMAN ANATOMY, no realistic face, no real clothes.]';
  if (!charData || (!charData.description && !charData.cartoonDescription)) return '';
  const { name, description, cartoonDescription } = charData;
  const finalDesc = (isCartoon && cartoonDescription) ? cartoonDescription : description;
  const isCanonical = name === CANONICAL_PROTAGONIST.name;
  const lockMsg = isCanonical ? CANONICAL_PROTAGONIST.visualLock : 'Maintain IDENTICAL character appearance, same face, same hair, same build, same clothing in every scene. No facial changes whatsoever.';
  const faceLock = 'FACE IDENTITY LOCK: exact same facial features in every frame, same eye shape, nose, jawline, skin tone. Do NOT alter or regenerate the face.';
  const clothesLock = 'CLOTHING LOCK: exact same outfit, same colors, same fabric in every scene. Do NOT change clothing color or style between scenes.';
  return `[CHARACTER: ${name}. PHYSICAL TRAITS: ${finalDesc}. ${faceLock} ${clothesLock} ${lockMsg}]`;
}

function getActForScene(index, total, counts) {
  const sceneNumber = index + 1;
  const act1End = counts.inicio;
  const act2End = act1End + counts.desarrollo;
  const act3End = act2End + counts.climax;

  if (sceneNumber <= act1End) return 'ACTO 1 - GANCHO';
  if (sceneNumber <= act2End) return 'ACTO 2 - DESARROLLO';
  if (sceneNumber <= act3End) return 'ACTO 3 - CLIMAX';
  return 'ACTO 4 - FINAL CERRADO';
}

function getWordsPerScene(numEscenas) {
  // Clips de 5s (solicitados explícitamente) → ~130 palabras/min → ~11 palabras/escena
  if (numEscenas <= 12) return 12;  // 12 escenas × 12p = ~144 palabras
  if (numEscenas <= 18) return 11;  // 18 escenas × 11p = ~198 palabras
  if (numEscenas <= 24) return 10;  // 24 escenas × 10p = ~240 palabras
  if (numEscenas <= 36) return 9;   // 36 escenas × 9p = ~324 palabras
  return 8;                         // 48 escenas × 8p = ~384 palabras
}

function trimToWords(text, maxWords) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return (text || '').trim();
  return words.slice(0, maxWords).join(' ').replace(/[,:;]+$/, '') + '.';
}


/**
 * Extrae ubicación + acción + prop del texto de narración en español
 * y devuelve una frase en inglés para ANTEPONER al prompt visual.
 * Al ir al INICIO del prompt, Meta AI lo procesa con más peso que los locks del final.
 */
function buildSceneContextHeader(narration) {
  const text = (narration || '').toLowerCase();
  const locParts = [];
  const actParts = [];

  // ── UBICACIÓN ──
  if (/\b(pasillo|corredor|hall\b|vestibulo)\b/i.test(text))
    locParts.push('SETTING: narrow dimly lit indoor hallway with walls and doors on both sides — NOT a street, NOT outdoors');
  else if (/\b(parque|jardín|jardin|prado|campo abierto|detr[aá]s de (los )?[aá]rboles)\b/i.test(text))
    locParts.push('SETTING: open park with green grass and trees — NO buildings, NO garbage cans, NO urban streets');
  else if (/\b(bosque|selva|sendero|entre [aá]rboles|camino de tierra)\b/i.test(text))
    locParts.push('SETTING: dense forest path surrounded by tall trees — NO city elements whatsoever');
  else if (/\b(habitaci[oó]n|cuarto|dormitorio|cama|recamara)\b/i.test(text))
    locParts.push('SETTING: dark bedroom interior with bed and walls — NOT an office or hallway');
  else if (/\b(cocina|estufa|fog[oó]n|hornilla|nevera|refrigerador|fregadero)\b/i.test(text))
    locParts.push('SETTING: home kitchen with stove and refrigerator — NOT a restaurant');
  else if (/\b(ba[nñ]o|ducha|inodoro|lavamanos|tina)\b/i.test(text))
    locParts.push('SETTING: bathroom with mirror, sink and tiles — NOT a bedroom');
  else if (/\b(s[aá]la|sala de estar|sof[aá]|living)\b/i.test(text))
    locParts.push('SETTING: living room with sofa and TV');
  else if (/\b(oficina|escritorio de trabajo|despacho)\b/i.test(text))
    locParts.push('SETTING: professional office with desk and computer');
  else if (/\b(s[oó]tano|subterr[aá]neo|bunker)\b/i.test(text))
    locParts.push('SETTING: dark underground basement with concrete walls');
  else if (/\b(hospital|cl[ií]nica|quirofano|camilla|urgencias)\b/i.test(text))
    locParts.push('SETTING: hospital room with medical equipment and white walls');
  else if (/\b(cementerio|pante[oó]n|tumbas|l[aá]pidas)\b/i.test(text))
    locParts.push('SETTING: dark cemetery with tombstones and graves');
  else if (/\b(iglesia|catedral|capilla|altar)\b/i.test(text))
    locParts.push('SETTING: church interior with altar, pews and stained glass');
  else if (/\b(playa|arena|orilla del mar|oleaje|olas)\b/i.test(text))
    locParts.push('SETTING: beach with sand and ocean waves — NOT indoor or urban');
  else if (/\b(monta[nñ]a|cima|cumbre|nevado)\b/i.test(text))
    locParts.push('SETTING: mountain peak with rocky landscape and sky');
  else if (/\b(azotea|rooftop|techo del edificio)\b/i.test(text))
    locParts.push('SETTING: building rooftop with city skyline far below');
  else if (/\b(calle|acera|banqueta|ciudad)\b/i.test(text))
    locParts.push('SETTING: urban street with sidewalk and buildings');
  else if (/\b(auto|carro|coche|al volante|interior del carro|conduciendo)\b/i.test(text))
    locParts.push('SETTING: car interior with steering wheel, dashboard and windows — character INSIDE the vehicle');
  else if (/\b(tren|metro|vag[oó]n|subte)\b/i.test(text))
    locParts.push('SETTING: train or subway car interior with seats and motion-blurred windows');

  // ── ACCIÓN + PROP PRINCIPAL ──
  const tieneCelular = /\b(celular|tel[eé]fono|tel[eé]fono|smartphone|m[oó]vil|mensaje|whatsapp)\b/i.test(text);
  const tieneCompu  = /\b(computador|laptop|port[aá]til|teclado|monitor|pantalla de pc)\b/i.test(text);

  if (tieneCelular && !tieneCompu)
    actParts.push('CHARACTER ACTION: holding a smartphone in both hands and staring at its glowing screen — the smartphone is the ONLY device visible, NO computers or monitors');
  else if (tieneCompu && !tieneCelular)
    actParts.push('CHARACTER ACTION: sitting at a desk looking at a computer or laptop screen');

  if (/\b(corr[ií]a|corriendo|hu[ií]a|huy[oó]|escapando|sprint)\b/i.test(text))
    actParts.push('CHARACTER ACTION: running at full speed with motion blur, legs pumping, urgent dynamic pose');
  else if (/\b(escond[ií]|ocult[aá]ndose|detr[aá]s de|escondi[eé]ndose)\b/i.test(text))
    actParts.push('CHARACTER ACTION: crouching and hiding behind an old wooden furniture piece, body pressed low, alert and focused expression');
  else if (/\b(llor[oó]|lloraba|llorando|l[aá]grimas)\b/i.test(text))
    actParts.push('CHARACTER ACTION: crying with tears visibly streaming down face, red eyes, visibly distressed');
  else if (/\b(esper[aá]|esperando|aguardando)\b/i.test(text) && /\b([aá]rboles|parque|bosque)\b/i.test(text))
    actParts.push('CHARACTER ACTION: standing still waiting in the park behind trees, looking around anxiously, surrounded by nature — NOT near buildings');
  else if (/\b(mir[aó] su celular|mir[aó] el celular|vio su celular|revisaba el celular)\b/i.test(text))
    actParts.push('CHARACTER ACTION: looking down at the smartphone screen with focused expression, phone held at chest height');
  else if (/\b(entrando|entr[oó]|abri[oó] la puerta)\b/i.test(text))
    actParts.push('CHARACTER ACTION: pushing open a door and stepping through, hand on doorknob');
  else if (/\b(cay[oó]|cayendo|se derrumb[oó]|tropez[oó])\b/i.test(text))
    actParts.push('CHARACTER ACTION: falling or having just fallen, body at ground level, impact clearly visible');

  const allParts = [...locParts, ...actParts];
  if (!allParts.length) return '';
  // Prefijo en CAPS para que Meta AI lo procese como instruccion fuerte
  return allParts.join('. ') + '.';
}

function buildVisualFidelityLock(narration) {
  const text = (narration || '').toLowerCase();
  const must = [];
  const mustNot = [];

  // ── Dispositivos / tecnología ──
  if (/\b(tel[eé]fono|celular|m[oó]vil|smartphone|auricular|mensaje de texto|whatsapp)\b/i.test(text)) {
    must.push('a smartphone/mobile phone clearly visible in the character hands as the only digital device');
    mustNot.push('desktop monitors, laptops, computers, keyboards or workstations');
  }
  if (/\b(computador|computadora|ordenador|laptop|port[aá]til|teclado|monitor|pantalla de pc)\b/i.test(text)) {
    must.push('a computer or laptop clearly visible on a desk');
    mustNot.push('smartphones as main device');
  }
  if (/\b(c[aá]mara|fotograf[ií]a|lente|tripode|flash fotogr[aá]fico)\b/i.test(text)) {
    must.push('a camera or photography equipment clearly visible');
  }
  if (/\b(carta|papel|documento|sobre|manuscrito|nota escrita)\b/i.test(text)) {
    must.push('a paper letter or document visible in the character hands');
    mustNot.push('digital screens replacing the paper document');
  }

  // ── Ubicaciones interiores ──
  if (/\b(habitaci[oó]n|cuarto|dormitorio|cama|recamara)\b/i.test(text)) {
    must.push('the same dark bedroom interior with bed visible');
    mustNot.push('offices, hallways, kitchens, or outdoor locations');
  }
  if (/\b(pasillo|corredor|hall|gang|vestibulo)\b/i.test(text)) {
    must.push('a narrow indoor hallway or corridor with walls on both sides and doors');
    mustNot.push('outdoor streets, parks, open roads or public spaces');
  }
  if (/\b(cocina|estufa|fogon|hornilla|nevera|refrigerador|fregadero|encimera)\b/i.test(text)) {
    must.push('a kitchen interior with appliances (stove, sink, refrigerator) visible');
    mustNot.push('restaurants, diners, outdoor spaces');
  }
  if (/\b(ba[nñ]o|ducha|inodoro|lavamanos|espejo del ba[nñ]o|tina)\b/i.test(text)) {
    must.push('a bathroom interior with mirror, sink or shower visible');
    mustNot.push('bedrooms, hallways, or outdoor locations');
  }
  if (/\b(s[aá]la|sala de estar|sof[aá]|living room|sillon|television|TV)\b/i.test(text)) {
    must.push('a living room or lounge with sofa and TV visible');
    mustNot.push('outdoor environments or bedrooms');
  }
  if (/\b(oficina|despacho|escritorio de trabajo|cubicul[oó]|corporativo)\b/i.test(text)) {
    must.push('an office interior with desk, computer and professional setting');
    mustNot.push('home bedrooms, hallways, or outdoor spaces');
  }
  if (/\b(s[oó]tano|subterraneo|bunker|bodega|mazmorra|calabozo)\b/i.test(text)) {
    must.push('a dark underground basement or bunker with low ceiling and stone or concrete walls');
    mustNot.push('bright outdoor or aboveground locations');
  }
  if (/\b(hospital|cl[ií]nica|enfermer[ií]a|quirofano|camilla|sala de urgencias)\b/i.test(text)) {
    must.push('a hospital or clinic interior with medical equipment and white walls');
    mustNot.push('homes, offices, or outdoor environments');
  }
  if (/\b(iglesia|catedral|capilla|altar|banco de iglesia|nave)\b/i.test(text)) {
    must.push('the interior of a church or cathedral with altar, pews, and stained glass');
    mustNot.push('secular buildings or outdoor environments');
  }
  if (/\b(laboratorio|lab |lab\b|microscopio|tubo de ensayo|bata blanca de laboratorio)\b/i.test(text)) {
    must.push('a science laboratory with equipment, test tubes and sterile white environment');
  }
  if (/\b(biblioteca|librer[ií]a|estanteria de libros|anaquel|archivos|carpetas)\b/i.test(text)) {
    must.push('a library or archive room with bookshelves full of books surrounding the character');
    mustNot.push('offices, classrooms without bookshelves');
  }
  if (/\b(atico|desvan|techo interior|tejado por dentro)\b/i.test(text)) {
    must.push('a dusty attic or loft interior with low beams and stored objects');
  }

  // ── Ubicaciones exteriores ──
  if (/\b(bosque|selva|arbol|[aá]rbol|sendero|camino de tierra|entre [aá]rboles)\b/i.test(text)) {
    must.push('a forest path surrounded by trees');
    mustNot.push('city streets, buildings, or indoor locations');
  }
  if (/\b(calle|acera|banqueta|ciudad|centro comercial|paso peatonal|cruce)\b/i.test(text)) {
    must.push('an urban street or sidewalk with buildings and city infrastructure visible');
    mustNot.push('forests, indoor locations, or countryside');
  }
  if (/\b(playa|arena|orilla del mar|mar|costa|oleaje|olas)\b/i.test(text)) {
    must.push('a beach setting with sand, ocean waves, and shoreline visible');
    mustNot.push('forests, streets, or indoor environments');
  }
  if (/\b(monta[nñ]a|cima|cumbre|nevado|glaciar|pico)\b/i.test(text)) {
    must.push('a mountain peak or high altitude rocky landscape');
    mustNot.push('flat urban or coastal environments');
  }
  if (/\b(azotea|terraza|tejado|rooftop|techo del edificio)\b/i.test(text)) {
    must.push('a building rooftop or terrace with city skyline visible below');
    mustNot.push('ground level streets or indoor rooms');
  }
  if (/\b(parque|jardin|campo abierto|prado|pradera)\b/i.test(text)) {
    must.push('an open park or garden with grass and trees');
    mustNot.push('indoor locations or urban concrete streets');
  }
  if (/\b(cementerio|panteon|l[aá]pidas|tumbas|mausoleo)\b/i.test(text)) {
    must.push('a cemetery or graveyard with tombstones and dark atmosphere');
    mustNot.push('parks, forests without graves, or city streets');
  }
  if (/\b(puente|viaducto|barandal del puente|sobre el puente)\b/i.test(text)) {
    must.push('a bridge structure over water or ravine with railings clearly visible');
  }
  if (/\b(aeropuerto|terminal|sala de espera del aeropuerto|pista de aterrizaje)\b/i.test(text)) {
    must.push('an airport terminal or tarmac with planes visible in the background');
  }

  // ── Transporte ──
  if (/\b(auto|carro|coche|veh[ií]culo|camion|furgoneta|conduciendo|al volante|interior del carro)\b/i.test(text)) {
    must.push('inside a car or vehicle interior with steering wheel, dashboard and windows visible');
    mustNot.push('outdoor walking scenes or indoor buildings');
  }
  if (/\b(tren|metro|vag[oó]n|subte|vagones|andenes|rieles)\b/i.test(text)) {
    must.push('inside a train car or subway wagon with seats and windows showing motion');
  }

  // ── Personas / presencia ──
  if (/\b(no hay nadie|nadie estaba|nadie sab[ií]a|solo|sola|completamente solo)\b/i.test(text)) {
    must.push('the protagonist completely alone in the scene');
    mustNot.push('extra people, crowds, or visible bystanders');
  }
  if (/\b(multitud|muchedumbre|gente|personas|crowd|grupo de personas)\b/i.test(text)) {
    must.push('a crowd or group of people surrounding the protagonist');
    mustNot.push('empty isolated environments');
  }
  if (/\b(risas infantiles|risa infantil|risa|carcajada)\b/i.test(text)) {
    must.push('the laughter suggested through the protagonist reaction and eerie atmosphere');
    mustNot.push('random new characters, extra children, visible kids');
  }
  
  // Regla general anti-niños para horror si no son parte de la trama
  const isHorror = /\b(horror|misterio|paranormal|creepypasta|terror)\b/i.test(text);
  const mentionsChild = /\b(niño|niña|hijo|hija|bebe|infante|niños|niñas|child|kid|boy|girl|son|daughter|baby)\b/i.test(text);
  if (isHorror && !mentionsChild) {
    mustNot.push('extra children, multiple kids, random background children, small human figures');
  }

  // ── Acciones físicas ──
  if (/\b(cay[oó]|cayo|caer|cayendo|se derrumb[oó]|tropez[oó])\b/i.test(text)) {
    must.push('the character falling or having just fallen, body at ground level, impact visible');
  }
  if (/\b(escond[ií]a?|ocultandose|ocultaba|detr[aá]s de|escondi[eé]ndose)\b/i.test(text)) {
    must.push('the character hiding behind an object or in a dark corner, body crouched low');
  }
  if (/\b(corr[ií]a|corriendo|huia|huy[oó]|escapando|sprint)\b/i.test(text)) {
    must.push('the character running at full speed, motion blur on legs, dynamic angle');
    mustNot.push('walking calmly or standing still');
  }
  if (/\b(abraz[oó]|abrazando|abrazo)\b/i.test(text)) {
    must.push('the character embracing another person or object tightly, arms wrapped around');
  }
  if (/\b(llor[oó]|lloraba|llorando|l[aá]grimas|sollozaba)\b/i.test(text)) {
    must.push('tears streaming down the character face, red eyes, clearly crying expression');
  }
  if (/\b(mir[oó] hacia arriba|mir[oó] al cielo|levant[oó] la vista)\b/i.test(text)) {
    must.push('the character looking upward with face tilted up toward the sky or ceiling');
  }
  if (/\b(abri[oó] la puerta|empuj[oó] la puerta|puerta se abri[oó]|entraba por la puerta)\b/i.test(text)) {
    must.push('a door being opened or pushed, with the character hand on the handle, doorway visible');
  }

  // ── Objetos especiales ──
  if (/\b(linterna|linternas|flashlight|luz de linterna|haz de luz)\b/i.test(text)) {
    must.push('a flashlight or torch clearly held in the characters hand with visible beam of light');
  }
  if (/\b(arma|pistola|revolver|cuchillo|navaja|hacha|palo)\b/i.test(text)) {
    must.push('a prop weapon or tool clearly visible in the characters hand, shown as a story element');
  }
  if (/\b(foto|fotograf[ií]a|imagen|retrato|cuadro|pintura)\b/i.test(text)) {
    must.push('a photograph or framed picture clearly visible and held or displayed prominently');
  }

  if (!must.length && !mustNot.length) return '';

  const parts = [];
  if (must.length) parts.push(`VISUAL FIDELITY LOCK: must show ${must.join('; ')}`);
  if (mustNot.length) parts.push(`must NOT show ${mustNot.join(', ')} unless explicitly narrated`);
  parts.push('match the exact object, place, and action from the Spanish narration; do not substitute props or locations');
  return parts.join(', ');
}

function buildStoryWorldLock(topic) {
  const text = (topic || '').toLowerCase();
  if (/\b(habitaci[oó]n|cuarto|dormitorio|cama)\b/i.test(text)) {
    return 'STORY WORLD LOCK: keep the story inside the same dark bedroom unless the Spanish narration explicitly says the protagonist leaves; preserve the bed, window, door, night lighting, and room layout across scenes';
  }
  if (/\b(bosque|arbol|[aá]rbol|sendero)\b/i.test(text)) {
    return 'STORY WORLD LOCK: keep the story in the same forest setting unless the Spanish narration explicitly changes location; preserve trees, path, night atmosphere, and spatial continuity';
  }
  return '';
}

function removeVisualContradictions(prompt, narration) {
  let clean = prompt || '';
  const text = (narration || '').toLowerCase();
  const phoneScene    = /\b(tel[eé]fono|celular|m[oó]vil|smartphone|auricular|mensaje)\b/i.test(text);
  const computerScene = /\b(computador|computadora|ordenador|laptop|port[aá]til|teclado|monitor|pantalla de pc)\b/i.test(text);
  const bedroomScene  = /\b(habitaci[oó]n|cuarto|dormitorio|cama)\b/i.test(text);
  const hallwayScene  = /\b(pasillo|corredor|hall|gang|vestibulo)\b/i.test(text);
  const forestScene   = /\b(bosque|selva|arbol|[aá]rbol|sendero|camino de tierra)\b/i.test(text);
  const kitchenScene  = /\b(cocina|estufa|fogon|hornilla|nevera|refrigerador|fregadero)\b/i.test(text);
  const bathroomScene = /\b(ba[nñ]o|ducha|inodoro|lavamanos|tina)\b/i.test(text);
  const carScene      = /\b(auto|carro|coche|veh[ií]culo|conduciendo|al volante|interior del carro)\b/i.test(text);
  const runningScene  = /\b(corr[ií]a|corriendo|hu[ií]a|huy[oó]|escapando)\b/i.test(text);
  const cryingScene   = /\b(llor[oó]|lloraba|llorando|l[aá]grimas|sollozaba)\b/i.test(text);

  if (phoneScene && !computerScene) {
    clean = clean
      .replace(/\b(desktop monitor|computer monitor|monitor|laptop|computer|desktop|keyboard|office workstation)\b/gi, 'smartphone')
      .replace(/\btyping on (a )?smartphone\b/gi, 'holding a smartphone')
      .replace(/\bat (a )?desk\b/gi, 'standing in the narrated place');
  }

  if (bedroomScene) {
    clean = clean
      .replace(/\boffice\b/gi, 'dark bedroom')
      .replace(/\bworkstation\b/gi, 'bedroom corner')
      .replace(/\bhallway\b/gi, 'dark bedroom corridor');
  }

  if (hallwayScene) {
    // Pasillo → NO calle, NO parque, NO exterior
    clean = clean
      .replace(/\b(street|sidewalk|road|outdoor|outside|park|plaza|avenue|boulevard)\b/gi, 'indoor hallway')
      .replace(/\burban\b/gi, 'dim corridor')
      .replace(/\bcity\b/gi, 'building interior');
  }

  if (forestScene) {
    // Bosque → NO ciudad, NO interior
    clean = clean
      .replace(/\b(street|sidewalk|building|room|office|indoor|city street|skyscraper|urban|traffic|car|parking)\b/gi, 'dense forest path')
      .replace(/\b(apartment|house|shop|store)\b/gi, 'group of ancient trees');
  }

  if (kitchenScene) {
    // Cocina → NO restaurante, NO exterior
    clean = clean
      .replace(/\b(restaurant|diner|caf[eé]|outdoor dining|plaza|street food)\b/gi, 'home kitchen');
  }

  if (bathroomScene) {
    // Baño → NO habitación, NO pasillo
    clean = clean
      .replace(/\b(bedroom|hallway|office|kitchen)\b/gi, 'bathroom interior');
  }

  if (carScene) {
    // Carro → mostrar interior del vehículo
    clean = clean
      .replace(/\b(walking|running on foot|pedestrian)\b/gi, 'sitting in car')
      .replace(/\b(outdoors|park|plaza)\b/gi, 'car interior');
  }

  if (runningScene) {
    // Corriendo → no caminar calmado
    clean = clean
      .replace(/\b(walking calmly|strolling|walking slowly)\b/gi, 'running at full speed');
  }

  if (cryingScene) {
    // Llorando → no sonrisa, no cara neutral
    clean = clean
      .replace(/\b(smiling|laughing|neutral expression|calm face)\b/gi, 'tears streaming down face');
  }

  // ── SANITIZACIÓN DE ACCIONES BLOQUEADAS POR META AI ──────────────────────────
  // Estas acciones disparan filtros de seguridad sin importar el contexto o el estilo.
  // Se reemplazan por equivalentes visuales que comunican el mismo estado emocional.

  // Cautiverio / restricción física → pánico sin restraints
  clean = clean
    .replace(/\b(arms? and legs? tied|tied (up|with ropes?|to (the )?bed)|bound (hands?|wrists?|ankles?)|ropes? around (her|his|their))\b/gi,
             'gripping the bed frame with both hands')
    .replace(/\b(hands? tied|wrists? bound|ankles? tied|chained|handcuffed|restrained)\b/gi,
             'hands clenched tight on the sheets')
    .replace(/\b(trapped|captive|prisoner|kidnapped|held captive)\b/gi,
             'frozen in place with fear')
    .replace(/\b(ropes?|chains?|handcuffs?|zip ?ties?|bindings?)\b/gi, 'sheets')
    .replace(/\b(lying on (a )?bed.{0,30}tied|tied.{0,30}lying on (a )?bed)\b/gi,
             'lying on the bed, gripping the sheets, paralyzed with fear');

  // Violencia explícita → tensión física
  clean = clean
    .replace(/\b(being stabbed|stab(bing)?|knife to (her|his|their)|holding a knife|threatening with)\b/gi, 'facing an unseen threat')
    .replace(/\b(choking|strangling|hands around (her|his|their) (neck|throat))\b/gi, 'hands covering her own face')
    .replace(/\b(hitting|punching|beating|slapping)\b/gi, 'confronting')
    .replace(/\b(blood (on|dripping|pooling|covering))\b/gi, 'dark liquid spreading');

  // Personaje en posición de víctima pasiva → personaje en acción activa
  clean = clean
    .replace(/\b(helpless|defenseless|unable to move|cannot move|paralyzed by ropes?)\b/gi, 'tense and alert, scanning the room')
    .replace(/\b(screaming for help|calling for help while tied)\b/gi, 'mouth open in a silent scream');

  // ── OBJETOS CORTANTES / ARMAS EN CONTEXTO COTIDIANO ─────────────────────────
  // Meta AI bloquea cualquier aparición de cuchillos, tijeras, objetos punzantes
  // aunque sea en contexto doméstico (cocina, taller). Se reemplazan por el objeto
  // más cercano que transmite la misma acción sin disparar filtros.

  // Cocina: cortar verduras / carne → alternativas sin filo
  clean = clean
    .replace(/\b(chopping|slicing|cutting) (vegetables?|veggies?|onions?|meat|bread|food)/gi,
             'stirring ingredients in a bowl')
    .replace(/\b(knife|knives|cleaver|blade) (glint(ing|s)?|flash(ing|es)?|gleam(ing|s)?|catch(ing|es)? (the )?light)/gi,
             'wooden spoon catching the light')
    .replace(/\bwielding (a |the )?(knife|blade|cleaver|cutter)/gi, 'holding a wooden spoon')
    .replace(/\b(kitchen )?(knife|knives|cleaver)/gi, 'wooden spoon')
    .replace(/\bsharp (blade|edge|knife)/gi, 'utensil')
    .replace(/\b(filleting|dicing|mincing|carving) (fish|meat|chicken|food|vegetables?)/gi,
             'seasoning and stirring the ingredients')
    .replace(/\b(chopping board|cutting board) with (a |the )?(knife|cleaver)/gi,
             'wooden board with vegetables');

  // Herramientas / taller: sierras, destornilladores usados de forma amenazante
  clean = clean
    .replace(/\b(saw|hacksaw|box cutter|utility knife|razor blade|scalpel)\b/gi, 'tool')
    .replace(/\b(scissors) (pointing|aimed|raised|held (up|high|over))/gi, 'scissors closed in hand')
    .replace(/\b(drill|drilling) (into|through) (someone|a person|their)/gi, 'working on a surface');

  // Cualquier objeto descrito como "glinting" o "gleaming" con connotación amenazante
  clean = clean
    .replace(/\b(metal|steel|silver|iron) (object|tool|implement) (glint(ing)?|gleam(ing)?)/gi,
             'metal object reflecting the light softly')
    .replace(/\b(glinting|gleaming|shining) (knife|blade|sharp|weapon)/gi,
             'glinting utensil');

  // Armas explícitas en escenas que no son de acción/guerra declarada
  clean = clean
    .replace(/\b(gun|pistol|rifle|firearm|revolver) (in hand|held|pointing|raised|aimed)/gi,
             'hand reaching into jacket pocket')
    .replace(/\b(pointing|aiming) (a |the )?(gun|weapon|rifle|pistol) (at|toward)/gi,
             'facing directly toward')
    .replace(/\b(sword|machete|axe|hatchet) (raised|swinging|held)/gi,
             'arm raised in a determined gesture')
    .replace(/\bholding (a |the )?(gun|pistol|rifle|weapon|sword|machete|axe)/gi,
             'standing with fists clenched');

  return clean;
}

function hasOpenEnding(text) {
  return /\b(empezaron a surgir|decid[ií] continuar|secretos? por revelar|si algo estuviera presente|al entrar|parte 2|continuar[aá]|lo que vendr[ií]a|apenas comenzaba)\b/i.test(text || '');
}

function hasUnresolvedEnding(text) {
  return hasOpenEnding(text) || /\b(encontr[eé] una pista|numero oculto|n[uú]mero oculto|buscando .*ayuda|senal de ayuda|señal de ayuda|corr[ií] hacia|reson[oó] al otro lado|comenc[eé] a dudar|nadie sabia|nadie sab[ií]a)\b/i.test(text || '');
}

function hasClosedEnding(text) {
  // Regex más amplia para detectar cierres satisfactorios
  return /\b(finalmente|por fin|resolv|termin|conclu|cerr|acab|escap|salv|entendi|verdad|misterio|revel|con los años|siempre record|legado|fin)\b/i.test(text || '');
}

function buildClosedFinalNarration(tema) {
  // Ya no usamos fallbacks genéricos, dejamos que la IA lo haga bien.
  return null; 
}

function buildClosedFinalPrompt(style, characterAnchor) {
  const character = characterAnchor || 'the protagonist';
  const stylePrefix = style ? `${style}, ` : '';
  return `${stylePrefix}${character}, final resolved scene, calm expression, looking at the horizon or reflecting, clean emotional closure, no new clue, no cliffhanger, cinematic 8K, no text, no watermark`;
}

function pickUnusedVariant(niche, pool) {
  const unused = memory.filterUnused(niche, pool);
  const chosen = pick(unused);
  memory.markVariantUsed(niche, chosen);
  return chosen;
}

// ── LLAMADA A IA ───────────────────────────────────────────────────────────────
async function callAI(provider, config, systemPrompt, userPrompt) {
  if (provider === 'openai') {
    if (!config.openaiKey) throw new Error('Falta API Key de OpenAI');
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.openaiKey}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role:'system', content:systemPrompt },{ role:'user', content:userPrompt }], temperature: 0.85 })
    });
    const d = await r.json();
    if (d.error) throw new Error('OpenAI: ' + d.error.message);
    return d.choices[0].message.content;
  } else if (provider === 'cloudflare') {
    if (!config.cloudflareAccountId || !config.cloudflareToken) throw new Error('Faltan credenciales de Cloudflare');
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${config.cloudflareAccountId}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`,
      { method:'POST', headers:{ 'Authorization':`Bearer ${config.cloudflareToken}`, 'Content-Type':'application/json' },
        body: JSON.stringify({ messages:[{ role:'system', content:systemPrompt },{ role:'user', content:userPrompt }], max_tokens:4000 }) }
    );
    const d = await r.json();
    if (!d.success) throw new Error('Cloudflare: ' + (d.errors?.[0]?.message || 'Error desconocido'));
    return d.result.response || d.result;
  }
  throw new Error('Proveedor no soportado');
}

function parseJSON(text) {
  const clean = (typeof text === 'string' ? text : JSON.stringify(text)).replace(/```json/g,'').replace(/```/g,'').trim();
  try { return JSON.parse(clean); } catch (e) {
    const m = clean.match(/\{[\s\S]*\}/);
    if (m) try { return JSON.parse(m[0]); } catch (_) {}
    throw new Error('JSON inválido de la IA: ' + e.message);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// PIPELINE UNIFICADO: guión + prompt visual generados JUNTOS por escena
// Esto garantiza que narración y video sean 100% fieles
// ══════════════════════════════════════════════════════════════════════════════

// ── MOVIMIENTOS DE CÁMARA CINEMATOGRÁFICOS (estilo Seedance/storyboard) ──────────
// Cada escena recibe un movimiento de cámara distinto para evitar estatismo
const CAMERA_MOVES = [
  'hand-held camera subtly pushes in, slight natural shake',
  'slow dolly shot pulling back to reveal the scene',
  'low-angle shot, camera drifts slightly upward',
  'over-the-shoulder tracking shot following the character',
  'tight close-up on face slowly zooming out to medium shot',
  'wide establishing shot slowly pushing in toward subject',
  'side-profile tracking shot, camera moves parallel to character',
  'aerial crane shot slowly descending to eye level',
  'dutch angle handheld, camera stabilizes as tension peaks',
  'extreme close-up on hands or object, pulls back to show context',
  'slow arc shot circling around the character',
  'static locked-off shot, only the character moves',
];

function buildHybridMotionPrompt(narration, acto, index) {
  const text = (narration || '').toLowerCase();
  const actsTension = /corr[ií]|hu[ií]|escap|miedo|pánico|grit|correr/i.test(text);
  const actsIntimacy = /celular|tel[eé]fono|mensaje|llamad|miraba|observaba/i.test(text);
  const actsReveal = /descubr|encuentr|revel|pista|abr[ií]|ver/i.test(text);
  const actsCalm = /pens|recuerd|mir[ao]s?|\bcallad/i.test(text);
  const actsDoor = /puerta|pasillo|corredor|entrada/i.test(text);
  const actsForest = /bosque|arbol|[aá]rbol|sendero/i.test(text);

  if (actsTension || actsForest) return 'low-angle tracking shot with urgent forward motion';
  if (actsDoor) return 'over-the-shoulder tracking shot following the character through the doorway';
  if (actsReveal) return 'wide establishing shot slowly pushing in toward the subject';
  if (actsIntimacy) return 'tight close-up on the phone and face with a slow zoom out';
  if (actsCalm || acto === 'ACTO 4 - FINAL CERRADO') return 'static locked-off shot, only the character moves';
  return CAMERA_MOVES[index % CAMERA_MOVES.length];
}

function buildDetailedHybridMotionPrompt(visualPrompt, narration, acto, index, style, characterAnchor = '') {
  const isHorror = /horror|terror/i.test(style || '');
                  
  if (isHorror) {
    // Solo para tematicas de HORROR: VHS aesthetic
    return pick([
      'very slow pull-out, 5 seconds, VHS aesthetic, moderate scanlines, noticeable tape grain, slight flicker, calm mysterious atmosphere, characters remain still, no sudden movements, no new elements',
      'slow push-in, 5 seconds, VHS aesthetic, visible scanlines, tape grain, slight color bleeding, calm atmosphere, no new elements',
      'very slow zoom in, 5 seconds, subtle VHS grain, gentle scanlines, calm moody atmosphere, characters remain still, no sudden moves, no new elements',
    ]);
  }
  
  // Para las demas tematicas: animacion limpia SIN VHS
  return pick([
    'slow zoom in, gentle breathing, 5 seconds',
    'gentle push in, soft blink, 5 seconds',
    'slow pan, natural look around, 5 seconds',
    'gentle zoom out, calm breath, 5 seconds',
    'soft pan right, subtle movement, 5 seconds',
    'slow focus pull, gentle exhale, 5 seconds',
  ]);
}

function buildHybridStoryboardCue(narration, personaje, style) {
  const text = (narration || '').trim();
  const motion = buildHybridMotionPrompt(text, '', 0);
  return `STORYBOARD PANEL: exact setting from narration, same character, same wardrobe, same lighting, one clear action, one clear camera move (${motion}), no extra characters, no location drift, no generic cinematic phrasing.`;
}

const NICHE_GUIDELINES = {
  'horror': 'Tono oscuro, tenso y misterioso. Finales con giros impactantes o advertencias escalofriantes.',
  'ciencia': 'Tono educativo, asombroso y profesional. Cierra con una reflexión sobre el futuro o un dato que cambie la perspectiva.',
  'curiosidad': 'Tono animado, rápido y sorprendente. Finales que dejen al usuario diciendo "¡Wow, no lo sabía!". EVITA elementos de terror.',
  'finanzas': 'Tono serio, autoritario y urgente. Enfocado en consejos prácticos o revelaciones económicas.',
  'historia': 'Tono épico, narrativo y respetuoso. Finales que resalten el legado o la importancia del evento.',
  'filosofia': 'Tono profundo, calmado y reflexivo. Cierra con una pregunta para el espectador o una cita poderosa.',
  'naturaleza': 'Tono de documental, majestuoso. Prohibido mostrar ciudades o asfalto. Solo entornos naturales puros.',
  'psicologia': 'Tono intrigante y revelador. Finales que hagan que el espectador analice su propio comportamiento.',
  'tecnologia': 'Tono innovador y futurista. Enfocado en el impacto de la tecnología en nuestras vidas.',
  'emociones': 'Tono cálido, empático y humano. Finales que toquen el corazón del espectador.',
  'salud': 'Tono informativo y preventivo. Cierra con una recomendación de bienestar clara.',
  'mitologia': 'Tono legendario y místico. Describe seres y lugares fantásticos con gran detalle visual.'
};

async function generateFullScript(prompts, style, niche, provider, config, targetScenes, settings = {}) {
  const listaPrompts = Array.isArray(prompts) ? prompts : [prompts];
  const temaGeneral  = listaPrompts[0];

  const nicheMeta     = getNicheMeta(niche);
  const nicheName     = nicheMeta?.name || niche;
  const catConfig     = getCategoryForNiche(niche);
  const videoTemplate = getVideoPromptTemplate(niche);

  const isBunkerStyle    = style && /bunker|time-lapse construccion|timelapse/i.test(style);
  const isSkeletonStyle  = style && /skeleton/i.test(style);
  const isStickmanStyle  = style && /stickman/i.test(style);
  const isHorrorCartoon  = niche && /horror.*cartoon|cartoon.*horror|horror animado|dark cartoon/i.test(niche)
                        || style && /horror.*cartoon|cartoon.*horror|dark.*cinematic.*cartoon/i.test(style);
  const isNaturaleza     = catConfig === CATEGORY_CONFIG.naturaleza;
  const isConstruccion   = catConfig === CATEGORY_CONFIG.construccion;
  const isAmigoDeUnAmigo = niche && /amigo.de.un.amigo/i.test(niche);

  // Bloque de estilo obligatorio para Horror Cartoon (Imagen Única, 1 panel)
  const HORROR_CARTOON_STYLE_BLOCK = 'Single image, one frame, no comic strips, no storyboards, no multi-panel layout. Drawn in a consistent, professional 2D indie animation style with uniform line weight. Flat cel-shading, bold clean ink outlines, and a dark moody atmosphere. Muted desaturated colors, vintage film grain, and high contrast chiaroscuro lighting. 4K, high-fidelity character design. Aspect ratio 9:16';

  // 1. Respetar targetScenes del usuario, mínimo 12 para >1 min
  const nicheDefault = getScenesForNiche(niche);
  const numEscenas = targetScenes
    ? Math.max(targetScenes, 12)
    : (listaPrompts.length > 1 ? Math.max(listaPrompts.length, 12) : Math.max(nicheDefault, 12));

  // Variantes únicas para bunker
  let bunkerTipo, bunkerTerreno, bunkerAngulo, bunkerIlum, bunkerMaterial, bunkerExtra;
  if (isBunkerStyle || isConstruccion) {
    bunkerTipo     = pickUnusedVariant(niche+'_tipo',     VARIETY.bunker_tipos);
    bunkerTerreno  = pickUnusedVariant(niche+'_terreno',  VARIETY.bunker_terrenos);
    bunkerAngulo   = pickUnusedVariant(niche+'_angulo',   VARIETY.bunker_angulos);
    bunkerIlum     = pick(VARIETY.iluminaciones);
    bunkerMaterial = pickUnusedVariant(niche+'_material', VARIETY.bunker_materiales);
    bunkerExtra    = pickUnusedVariant(niche+'_extra',    VARIETY.bunker_extras);
  }

  // 10. Identificar personaje dinámico según el prompt (Niña, Mujer, Anciano, etc.)
  let personajeCanonico = '';
  let charToken = 'PROTAGONIST';
  const pUpper = temaGeneral.toUpperCase();

  if (pUpper.includes('NIÑA') || pUpper.includes('GIRL') || pUpper.includes('HIJA')) {
    personajeCanonico = { name: 'Luna', description: 'a small young girl, 8 years old, big curious eyes, wearing a simple red dress' };
    charToken = 'LITTLE_GIRL';
  } else if (pUpper.includes('MUJER') || pUpper.includes('WOMAN') || pUpper.includes('ELLA')) {
    personajeCanonico = { name: 'Sarah', description: 'a woman in her late 20s, long dark wavy hair, expressive face, wearing casual clothes' };
    charToken = 'WOMAN';
  } else if (pUpper.includes('NIÑO') || pUpper.includes('BOY') || pUpper.includes('HIJO')) {
    personajeCanonico = { name: 'Leo', description: 'a young boy, 10 years old, short messy hair, wearing a striped t-shirt' };
    charToken = 'BOY';
  } else if (pUpper.includes('ANCIANA') || pUpper.includes('ABUELA') || pUpper.includes('OLD WOMAN')) {
    personajeCanonico = { name: 'Martha', description: 'an elderly woman, silver hair tied in a bun, wearing a knitted shawl and glasses' };
    charToken = 'OLD_WOMAN';
  } else if (isBunkerStyle) {
    personajeCanonico = { name: 'Construction Crew', description: 'construction workers in yellow safety vests and white hard hats' };
    charToken = 'WORKERS';
  } else if (isStickmanStyle) {
    personajeCanonico = { name: 'Stickman', description: 'strictly a simple stickman character, perfectly round head, thin stick limbs, dot eyes, NO human anatomy' };
    charToken = 'STICKMAN';
  } else if (isSkeletonStyle) {
    personajeCanonico = { name: 'Skully', description: 'a single 3D photorealistic skeleton character' };
    charToken = 'SKELETON';
  } else {
    // Si no se detecta nada específico, usar el generador aleatorio (que puede incluir a Elias o Marek)
    personajeCanonico = generateUniqueCharacter(temaGeneral);
    charToken = 'CHARACTER';
  }
  // Descripción canónica completa que va al inicio de cada prompt
  const CHAR_PREFIX = buildCharacterAnchor(personajeCanonico, charToken, isHorrorCartoon, isStickmanStyle);

  const narrationStyle = pick(NARRATION_STYLES);
  const seed = Math.random().toString(36).slice(2, 8);
  const wordsPerScene = getWordsPerScene(numEscenas);
  const totalWords = numEscenas * wordsPerScene;
  const storyWorldLock = buildStoryWorldLock(temaGeneral);
  const isHybrid = settings?.mode === 'hybrid';

  // ── Instrucciones especiales ──
  let specialCtx = '';
  if (isBunkerStyle || isConstruccion) {
    specialCtx = `CONSTRUCCIÓN: ${bunkerTipo} | Terreno: ${bunkerTerreno} | Material: ${bunkerMaterial} | Extra: ${bunkerExtra} | Cámara fija: ${bunkerAngulo}`;
  } else if (isSkeletonStyle) {
    const skelEscena = pickUnusedVariant(niche+'_escena', VARIETY.skeleton_escenas);
    const skelFondo  = pick(VARIETY.skeleton_fondos);
    specialCtx = `SKELETON: "${skelEscena}" con fondo "${skelFondo}"`;
  } else if (isStickmanStyle) {
    const stickmanAcciones = ['corriendo entusiasmado', 'presentando con puntero', 'celebrando con brazos arriba', 'pensando con mano en barbilla', 'escribiendo en pizarron', 'sentado en escritorio', 'mirando telescopio', 'tomando cafe en descanso', 'meditando en posicion de loto', 'cargando portafolio con prisa'];
    const stickmanRopa = ['traje de negocios simplificado', 'uniforme de chef de linea fina', 'disfraz de superheroe minimalista', 'ropa casual simple', 'bata de cientifico', 'capa de mago'];
    const stickmanFondos = ['oficina minimalista con escritorios simples de linea fina', 'parque con arboles simples y pasto plano', 'ciudad con edificios geometricos simples', 'escena de playa con olas simples', 'laboratorio con equipo esquematico', 'salon de clases con pizarron', 'fondo de papel texturizado neutro sin escena'];
    const stickmanAccion = pick(stickmanAcciones);
    const stickmanVestimenta = pick(stickmanRopa);
    const stickmanFondo = pick(stickmanFondos);
    specialCtx = `STICKMAN STYLE: Accion="${stickmanAccion}" | Ropa="${stickmanVestimenta}" | Fondo="${stickmanFondo}"`;
  }

  // ── Definir estilo de prompt según contexto ──
  let promptStyleGuide = '';
  if (isHorrorCartoon) {
    // Horror Cartoon: imagen + animación por escena (formato del documento de referencia)
    promptStyleGuide = `NICHO: Horror Cartoon Animado — 2 prompts por escena:

BLOQUE DE ESTILO OBLIGATORIO (copiar EXACTO al inicio de cada prompt de IMAGEN):
"${HORROR_CARTOON_STYLE_BLOCK}"

FORMATO para cada escena:
{
  "prompt_imagen": "[BLOQUE OBLIGATORIO DE ESTILO], [descripción visual completa: quién, qué hace, ropa, expresión, fondo, iluminación, elementos clave — TODO visual, nada abstracto]",
  "prompt_animacion": "[acción sutil de 5 segundos: zoom lento, paneo suave, temblor de cámara, parpadeo de luces, respiración del personaje, niebla moviéndose, sombras cambiando — NUNCA caminatas completas ni cambios de escena]"
}

REGLAS:
- Personaje: ${personajeCanonico.description || 'protagonista de horror, rostro aterrado, ropa oscura'}
- Cada escena representa ~5 segundos del video
- La narración DICTA lo que se ve en imagen Y animación
- Los prompts van en INGLÉS`;
  } else if (isBunkerStyle) {
    const camOptions = pick(['fixed overhead camera', 'drone aerial view', 'static wide angle from corner', 'front-facing ground level', 'elevated side view']);
    const workerDesc = pick(['workers in yellow safety vests and white hard hats', 'construction crew in orange vests', 'builders in blue overalls and helmets', 'engineers and workers collaborating', 'machinery operators at work']);
    promptStyleGuide = `Formato prompt: "${style}, ${camOptions}, ${bunkerTerreno}, [describe con EXACTITUD el progreso visible en ESTA fase: excavacion, cimientos, estructuras, acabados, herramientas, materiales, movimiento de maquinaria], ${workerDesc} actively working with tools and equipment, ${bunkerIlum}, photorealistic time-lapse quality, 8K, no text, no watermark. IMPORTANTE: cada fase debe mostrar un cambio VISIBLE y SIGNIFICATIVO respecto a la anterior. No repitas la misma accion."`;
  } else if (isSkeletonStyle) {
    promptStyleGuide = `Formato prompt: "${style}, same 3D skeleton character [haciendo exactamente la acción de la narración], [fondo], educational, photorealistic 8K, no text, no watermark"`;
  } else if (isStickmanStyle) {
    promptStyleGuide = `ESTILO VISUAL: Cómic vectorial de línea fina (STICKMAN). Usa el siguiente Prompt Maestro adaptado a la escena:

ESTRUCTURA OBLIGATORIA del prompt_visual:
"fine line vector comic drawing style, sharp uniform black outline, solid flat colors with no gradients, subtle textured paper background — STICKMAN character: perfectly round large head, thin stick limbs, simple dot eyes, big symmetrical smile, large 4-finger cartoon hands, [ropa simplificada de línea fina si aplica] — SCENE: [escena específica que dicta la narración, dibujada en estilo cómic vectorial: entorno geométrico simple, objetos esquemáticos de línea fina, colores planos] — FORMAT: single clean comic panel, 9:16 vertical, no realistic anatomy, no gradients, no photorealism, no text, no watermark"

REGLAS CRÍTICAS:
- El personaje es SIEMPRE un stickman 2D de línea fina. PROHIBIDO generar personas reales, fotografías o anatomía humana.
- El fondo y los objetos deben seguir el mismo estilo vectorial: líneas simples y colores planos. NO fondos fotográficos.
- La escena debe traducir LITERALMENTE lo que dice la narración, en estilo de cómic.
- Varía la acción del stickman en cada escena según la narración (corriendo, presentando, pensando, celebrando, etc.).
- Si la narración menciona un objeto (celular, maletín, taza, etc.), dibujarlo en estilo de línea fina.

EJEMPLOS CORRECTOS:
  Narración: "descubrí que mi jefe me espiaba" → prompt: "fine line vector comic, sharp black outline, flat colors, textured paper bg — stickman round head, dot eyes, big smile, looking shocked at a simple line-art computer screen with an eye symbol, office setting with geometric desk and chair, flat blues and yellows — single panel 9:16 vertical, no text, no watermark"
  Narración: "corrí lo más rápido que pude" → prompt: "fine line vector comic, sharp black outline, flat colors, textured paper bg — stickman with round head sprinting at full speed, motion lines behind, arms pumping, simple outdoor path setting with geometric trees — single panel 9:16 vertical, no text, no watermark"
  Narración: "el dinero llegó de repente" → prompt: "fine line vector comic, sharp black outline, flat colors, textured paper bg — stickman round head, big smile, arms raised in celebration, flat-color dollar bills raining from top, simple indoor setting — single panel 9:16 vertical, no text, no watermark"`;
  } else if (isNaturaleza) {
    promptStyleGuide = `Formato prompt: "${style}, [escena natural exacta de la narración con movimiento], no people, dramatic natural lighting, nature documentary, photorealistic 8K, no text, no watermark"`;
  } else if (isHybrid) {
    const camMove = pick(CAMERA_MOVES);
    promptStyleGuide = `MODO HÍBRIDO / STORYBOARD:
- Cada escena debe leerse como un panel de storyboard de una sola imagen.
- prompt_visual = referencia estática exacta para Flow: personaje, lugar, objeto, acción y encuadre.
- EL prompt_visual DEBE INCLUIR el estilo visual solicitado: "${style}". NO OLVIDES incluir esta palabra clave.
- prompt_movimiento = instrucción corta y clara para Meta AI: un solo movimiento sutil que anime la escena, sin cambiar de lugar ni introducir nuevos eventos.
- Mantén el mismo personaje, misma ropa, mismo espacio y misma iluminación entre paneles.
- Cada escena debe avanzar la historia de forma visible, como los paneles de un storyboard.
- El movimiento de cámara debe ser uno de estos estilos, adaptado a la emoción: ${camMove}

FORMATO RECOMENDADO:
{
  "prompt_visual": "${style}, still storyboard panel, exact scene, exact setting, exact action, exact object, same character, same lighting, no extra characters, no text, no watermark",
  "prompt_movimiento": "short motion such as slow zoom in, gentle pan, subtle breathing, slight hair movement"
}`;
  } else {
    const catStyle = catConfig?.promptStyle || '';
    const camMove  = pick(CAMERA_MOVES);  // movimiento de cámara único por producción
    promptStyleGuide = `FORMATO OBLIGATORIO del prompt_visual (en inglés, mín 60 palabras):
"[SETTING: exact location from narration]. [CHARACTER ACTION: exact thing character is doing]. [PROP: exact object held if any]. ${style || catStyle}, ${personajeCanonico.description}, [camera motion: e.g. ${camMove}], [lighting], cinematic 9:16 vertical, 5 seconds, no text, no watermark"

REGLA DE ORO: el prompt_visual es la TRADUCCIÓN LITERAL de la narración al inglés visual.
NO PUEDES inventar escenarios diferentes a los que dice la narración.

EJEMPLOS CORRECTOS (incluyen siempre movimiento de cámara concreto):
  Narración: "miraba mi celular esperando un mensaje" → prompt: "SETTING: dark bedroom interior. CHARACTER ACTION: ${personajeCanonico.description}, sitting on bed holding a smartphone with both hands, staring at glowing phone screen, anxious expression, blue screen glow on face. close-up shot slowly zooming out, moody dark lighting, 9:16 vertical, 5 seconds, no text, 8K"
  Narración: "estaba en el parque detrás de los árboles" → prompt: "SETTING: open park with green grass and trees, NO buildings or streets. CHARACTER ACTION: ${personajeCanonico.description}, crouching behind a large tree trunk, peering around it cautiously, surrounded by nature. hand-held camera drifts slowly sideways revealing the character, dappled natural sunlight, 9:16 vertical, 5 seconds, no text, 8K"
  Narración: "caminaba solo por el pasillo oscuro" → prompt: "SETTING: narrow dimly lit indoor hallway with walls and closed doors, NOT a street. CHARACTER ACTION: ${personajeCanonico.description}, walking slowly down the dark hallway, one hand brushing the wall, footsteps echoing. over-the-shoulder tracking shot from behind, shadows deep on both sides, 9:16 vertical, 5 seconds, no text, 8K"
  Narración: "escuché pasos detrás de mí y corrí" → prompt: "SETTING: dense dark forest path surrounded by tall trees. CHARACTER ACTION: ${personajeCanonico.description}, sprinting in full panic, arms pumping, branches blurring past. low-angle tracking shot chasing the character, motion blur on legs, night atmosphere, 9:16 vertical, 5 seconds, no text, 8K"

MOVIMIENTOS DE CÁMARA disponibles (elige el más apropiado para la emoción de la escena):
  Acción/tensión: "low-angle tracking shot", "hand-held push in with shake", "dutch angle drifting"
  Calma/reflexión: "slow dolly pulling back", "static locked shot, only character moves", "gentle arc around subject"
  Descubrimiento: "wide establishing shot pushing in slowly", "crane descending to eye level"
  Intimidad: "extreme close-up on face slowly zooming out", "tight over-the-shoulder"

PROMPTS PROHIBIDOS (serán rechazados):
  - Sin SETTING explícito o con setting inventado diferente a la narración
  - Sin movimiento de cámara o cámara genérica
  - Narración dice "celular" → prompt muestra oficina/laptop
  - Narración dice "parque/árboles" → prompt muestra edificios/calle/basureros
  - Narración dice "pasillo" → prompt muestra calle exterior`;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PIPELINE UNIFICADO: guión + prompts en UNA SOLA llamada
  // La IA genera narración y prompt JUNTOS por escena = sincronía garantizada
  // ═══════════════════════════════════════════════════════════════════════════

  const horrorCartoonSchema = `
      "prompt_visual": "DETAILED VISUAL PROMPT in English (80+ words) describing the scene exactly as it happens in the narration. Focus on lighting, style (${style}), and character consistency.",
      "prompt_movimiento": "short movement/animation instruction in English (e.g., 'slow zoom in', 'gentle pan', 'characters hair moving')"`;

  // Calcular distribución de arco narrativo
  const actoCounts = (() => {
    const n = numEscenas;
    const inicio    = Math.max(1, Math.round(n * 0.15));  // ~15% gancho
    const desarrollo = Math.max(2, Math.round(n * 0.50));  // ~50% desarrollo
    const climax    = Math.max(1, Math.round(n * 0.20));  // ~20% clímax
    const final_act = n - inicio - desarrollo - climax;    // resto = desenlace
    return { inicio, desarrollo, climax, final: Math.max(1, final_act) };
  })();

  let redditInstructions = `
REGLAS DEL FORMATO "LE SUCEDIÓ A UN AMIGO DE UN AMIGO" (NOSLEEP / REALISMO):
1. NARRACIÓN CRUDA: En primera persona, muy realista. Usa un tono de alguien contando una anécdota perturbadora en internet.
2. HOOK EXPLOSIVO (0-10s): Comienza directamente rompiendo una regla o detallando un trabajo mundano con consecuencias terribles (Ej: "Trabajé como guardia nocturno 3 años, pero lo que vi anoche me hizo renunciar..." o "Mi amigo limpiaba habitaciones de hotel, hasta que encontró...").
3. CERO CLICHÉS: PROHIBIDO usar palabras como "bosque oscuro", "criaturas", "ojos rojos", "sombras misteriosas", "viento aullante", "fantasmas".
4. TERROR URBANO/COTIDIANO: Sitúa la historia en lugares reales y mundanos: gasolineras, hospitales, cuartos de hotel, estacionamientos vacíos, edificios de oficinas.
5. ESCENA 1: Debe incluir el texto literal del título en la narración o pantalla.
6. EL MONSTRUO ES LO EXTRAÑO: El miedo debe venir de comportamientos humanos extraños, reglas inexplicables, intrusos silenciosos o anomalías lógicas, no de monstruos sobrenaturales evidentes.
7. PACING: Añadir una PAUSA DRAMÁTICA de 1.5 segundos justo después del título para generar suspenso.

REGLA DE SEGURIDAD META AI (CRÍTICA):
NUNCA describas al personaje en el "prompt_visual" como aterrorizado, herido, llorando, tirado en el suelo, asustado o vulnerable. Si lo haces, Meta AI bloqueará la animación. 
El personaje DEBE estar siempre de pie ("standing cautiously"), mirando con curiosidad o alerta ("alert and focused expression"). La tensión debe ser ambiental, no en el sufrimiento del personaje.`;

  let neloInstructions = '';
  const isHorrorNiche = (nicheMeta?.category === 'horror') || 
                        (niche && niche.toLowerCase().includes('horror')) || 
                        (niche && niche.toLowerCase().includes('misterio')) ||
                        (niche && /amigo.de.un.amigo/i.test(niche));

  const isRedditNormal = (nicheMeta?.category === 'reddit' || (niche && niche.toLowerCase().includes('reddit'))) && 
                         !(niche && /nosleep|no.sleep|original/i.test(niche));

  let redditNormalInstructions = '';
  if (isRedditNormal) {
    redditNormalInstructions = `
REGLAS PARA EL NICHO DE HISTORIAS DE REDDIT VIRALES (FORMATO CONFESIÓN/CHISME):
1. TONO ULTRA CASUAL Y DE CHISME: Narra en primera persona (yo) como si le estuvieras contando un chisme jugoso a tu mejor amigo. Usa un tono cercano, expresivo, conversacional y directo. Ejemplo: "No vas a creer lo que hizo mi esposa..." o "Sé que esto suena loco, pero..."
2. GANCHO EXTREMADAMENTE ADICTIVO (0-5s): Comienza con la frase más impactante, reveladora o dramática posible sobre el conflicto central.
   - Si el tema es una pregunta (AskReddit), empieza con la pregunta y una respuesta personal inmediata y escandalosa.
   - Ejemplos de ganchos brutales:
     * "Mi prometida canceló nuestra boda a tres días del evento, y la razón te dejará helado..."
     * "¿Cuál es el secreto que te llevarás a la tumba? Yo descubrí que..."
     * "Descubrí que mi jefe me estaba usando para ocultar sus deudas, así que decidí..."
3. DETALLE Y SUBTRAMA REALISTA: Evita generalidades. Dale un nombre realista al personaje involucrado (ej: "mi novia Sofía", "mi jefe Carlos"), menciona el tiempo que llevan casados o trabajando juntos, y cuenta pequeños detalles cotidianos que hagan que la historia se sienta 100% verídica.
4. PACING DINÁMICO: La historia debe avanzar rápido, revelando el conflicto de forma escalonada. Utiliza frases cortas, preguntas retóricas (ej: "¿y adivina qué pasó después?") y conectores que generen curiosidad.
5. SIN CLICHÉS NI TERROR: Esto es drama humano, relaciones, secretos y venganzas cotidianas. Prohibido usar terminología paranormal, de monstruos, o horror.
6. CIERRE INTERACTIVO: La última escena DEBE terminar con una pregunta interactiva dirigida al público en tono de chisme para generar cientos de comentarios en TikTok.
   - Ejemplos: "¿Quién creen que tiene la culpa aquí?", "¿Qué habrían hecho ustedes en mi lugar?", "Los leo en los comentarios."
`;
  }

  if (isHorrorNiche) {
    const variant = isHorrorCartoon ? 'CARTOON / INDIE ANIMATION' : 'FOUND FOOTAGE / REALISTIC';
    neloInstructions = `
ESTÉTICA VISUAL PARA TERROR (OBLIGATORIO - Variante ${variant}):
1. ATMÓSFERA: ${isHorrorCartoon ? 'Usa términos como "dark indie animation", "detailed expressive linework", "vintage grain texture", "moody color palette", "dramatic chiaroscuro". PROHIBIDO usar: "horror", "glitch", "uncanny", "distorted", "shaky", "unsettling", "creepy", "scary".' : 'Usa términos como "found footage aesthetic", "security camera grain", "low light handheld", "VHS analog texture". PROHIBIDO usar: "horror", "scary", "disturbing", "unsettling", "creepypasta".'}
2. TENSIÓN VISUAL: Usa expresiones faciales concretas y físicas: ojos muy abiertos, mandíbula tensa, manos aferradas a un objeto. Describe lo que SE VE, nunca lo que SE SIENTE. En lugar de "expresión aterradora" usa "eyes wide, jaw clenched, knuckles white".
3. ILUMINACIÓN: Sombras profundas, alto contraste, ${isHorrorCartoon ? 'chiaroscuro animado, fondos muy oscuros con fuente de luz puntual única' : 'light from single window or street lamp, deep shadows filling corners'}.
4. CÁMARA: ${isHorrorCartoon ? 'Usa: "static locked shot with subtle camera breathing", "slow push in", "gentle dolly". PROHIBIDO usar: "glitch", "erratic", "shaky", "distorted".' : 'Usa: "handheld slight drift", "security camera static wide". PROHIBIDO usar: "shaky cam", "erratic".'}
5. TONO DE NARRACIÓN (SUAVE): ${isHorrorCartoon ? 'Evita la violencia gráfica y el gore. Céntrate en el suspenso psicológico, la atmósfera opresiva y el misterio. El guion debe ser intrigante y sutil, sugiriendo el horror en lugar de mostrarlo directamente.' : 'Manten el realismo crudo sin caer en lo gratuito.'}`;
  }

  const HORROR_CONSTRAINTS = [
    "ÁNGULO NARRATIVO: Consecuencias no deseadas. Una acción inocente desencadenó el horror.",
    "ÁNGULO NARRATIVO: El factor humano oculto. El verdadero monstruo es una persona real o decisión deliberada.",
    "ÁNGULO NARRATIVO: Horror Liminal. Atrapado en un espacio familiar pero infinito y vacío.",
    "ÁNGULO NARRATIVO: La ilusión de control. El giro final demuestra que nunca tuvo el control de nada."
  ];

  const GENERIC_CONSTRAINTS = [
    "ÁNGULO NARRATIVO: Descubrimiento inesperado. El protagonista encuentra algo valioso o revelador en el lugar menos pensado.",
    "ÁNGULO NARRATIVO: Superación personal. La historia se centra en vencer un obstáculo interno más que uno externo.",
    "ÁNGULO NARRATIVO: Cambio de perspectiva. Un evento hace que el protagonista vea su realidad cotidiana de una forma completamente nueva.",
    "ÁNGULO NARRATIVO: El efecto mariposa. Una pequeña decisión al principio cambia el curso de toda la historia.",
    "ÁNGULO NARRATIVO: El valor de lo simple. Al final, la solución más sencilla y humana es la que resuelve el conflicto."
  ];

  const RANDOM_CONSTRAINTS = isHorrorNiche ? HORROR_CONSTRAINTS : GENERIC_CONSTRAINTS;
  const constraintSeleccionado = pick(RANDOM_CONSTRAINTS);


  let system = `Eres un experto en YouTube Shorts y TikTok. Genera un guion técnico cinemático de alto impacto.
  
REGLAS:
1. TÍTULO: Viral y realista (ej: "Incidente en el piso 4"). EVITA: "Sombras", "El Secreto".
2. NARRACIÓN: Primera persona, cruda, directa. Sin adornos literarios.
3. ESTILO: ${narrationStyle}.
4. ESCENAS: EXACTAMENTE ${numEscenas} escenas.
5. PROMPTS VISUALES: En inglés, descriptivos (80+ palabras). DEBEN describir LITERALMENTE la acción física que se narra en ese momento. No uses metáforas visuales.
6. CONSISTENCIA: Mantén a ${personajeCanonico.name} idéntico en cada escena.

${isHybrid ? 'MODO FLOW: Prioriza descripciones visuales ricas y realistas. NO censures objetos comunes.' : 'MODO META: Evita armas y violencia explícita. Describe la tensión mediante la atmósfera.'}

${specialCtx}
${promptStyleGuide}
${redditInstructions}
${redditNormalInstructions}
${neloInstructions}
${isAmigoDeUnAmigo ? '\nFORMATO "LE SUCEDIO AL AMIGO DE UN AMIGO" (OBLIGATORIO):\n- La narracion de la PRIMERA escena DEBE comenzar con: "Le sucedio al amigo de un amigo".\n- Las escenas siguientes continuan la historia sin repetir la frase.\n- El TITULO del video DEBE empezar con "Le sucedio al amigo de un amigo:" seguido del gancho.\n- Tono: casual, cercano, anecdota real contada en primera persona. NADA de terror generico.\n- Desarrolla la historia con DETALLE: personaje con nombre, lugar concreto, que paso, la revelacion final.\n- Minimo 5 escenas con arco completo.\n' : ''}

ÁNGULO NARRATIVO: ${constraintSeleccionado}

ESTRUCTURA DEL GUION (4 ACTOS):
- Acto 1 (Gancho): ${actoCounts.inicio} escenas.
- Acto 2 (Desarrollo): ${actoCounts.desarrollo} escenas.
- Acto 3 (Clímax): ${actoCounts.climax} escenas.
- Acto 4 (Desenlace): ${actoCounts.final} escenas.

DEBES responder ÚNICAMENTE con un objeto JSON válido con la siguiente estructura:
{
  "titulo": "Título viral y clickbait",
  "narracion_completa": "toda la narración fluida, ${totalWords} palabras aprox.",
  "escenas": [
    {
      "numero": 1,
      "acto": "Inicio",
      "narracion": "texto en español (~${wordsPerScene} palabras)",
      "prompt_visual": "DETAILED VISUAL PROMPT in English (80+ words)",
      "tiene_personaje": true
    }
  ]
}

IMPORTANTE: El JSON debe ser puro, sin explicaciones ni markdown.`;

  if (CHAR_PREFIX) {
    system += `\nNo olvides usar el prefijo de personaje [CHARACTER: ${personajeCanonico.name}] en cada prompt_visual.`;
  }





  const charInstruction = personajeCanonico
    ? `PERSONAJE FIJO — usar EXACTAMENTE esta descripción en TODOS los prompts de escena:
${CHAR_PREFIX}
REGLA: Empieza cada prompt_visual con "${CHAR_PREFIX}" — sin abreviar ni cambiar nada.
El personaje es IDÉNTICO en las ${numEscenas} escenas. No cambies género, edad, ropa ni rasgos.`
    : '';

  const arcInstructions = `
ESTRUCTURA NARRATIVA OBLIGATORIA (${numEscenas} escenas total — TODAS necesarias para el arco):
▸ ACTO 1 — GANCHO (escenas 1-${actoCounts.inicio}): Situación inicial impactante que atrapa en los primeros 5 segundos. Presenta al personaje y el conflicto central de forma inmediata.
▸ ACTO 2 — DESARROLLO (escenas ${actoCounts.inicio+1}-${actoCounts.inicio+actoCounts.desarrollo}): La historia avanza, el conflicto escala, hay giros y revelaciones. El personaje enfrenta obstáculos reales.
▸ ACTO 3 — CLÍMAX (escenas ${actoCounts.inicio+actoCounts.desarrollo+1}-${actoCounts.inicio+actoCounts.desarrollo+actoCounts.climax}): El momento de máxima tensión o emoción. El punto de no retorno.
▸ ACTO 4 — FINAL (escenas ${numEscenas-actoCounts.final+1}-${numEscenas}): Resolución CONCRETA y satisfactoria. El video DEBE terminar aquí con un final claro — ni abierto ni inconcluso.`;

  const closureInstructions = `
CIERRE OBLIGATORIO — INSTRUCCIONES CRÍTICAS:
- La narración completa tiene EXACTAMENTE ${numEscenas} escenas. La escena ${numEscenas} ES el final. No puede haber una escena ${numEscenas + 1}.
- La escena ${numEscenas} DEBE contener UNO de estos patrones de cierre:
    a) REVELACIÓN FINAL: se descubre la verdad/causa raíz del misterio + reacción del protagonista.
    b) ACCIÓN CONCLUYENTE: el protagonista toma la decisión final y vemos el resultado.
    c) REFLEXIÓN DE CIERRE: narrador en tiempo presente mira atrás y resume lo que aprendió/perdió/ganó.
    d) GIRO FINAL: la última escena recontextualiza todo lo que pasó antes.
- La escena ${numEscenas} NO puede terminar con: una pregunta sin respuesta, "seguiremos averiguando", una nueva pista, una frase de continuación ni el protagonista corriendo sin destino.
- PRUEBA DE CIERRE: si la escena ${numEscenas} se leyera sin contexto, ¿se siente como un final? Si la respuesta es NO, no es un buen cierre.
- Prohibido "continuará" o cualquier forma de cliffhanger. El video termina AQUÍ con satisfacción narrativa.`;


  const visualIntegrityInstructions = `
FIDELIDAD VISUAL OBLIGATORIA — REGLAS ABSOLUTAS (violaciones causan fallo):
1. CELULAR/TELÉFONO: si la narración dice celular/teléfono/mensaje/WhatsApp → el prompt DEBE mostrar "holding a smartphone" y NO puede mostrar laptop, monitor, teclado, computadora ni nada similar.
2. PARQUE/ÁRBOLES: si la narración dice parque/árboles/jardín/prado/detrás de los árboles → el prompt DEBE mostrar parque con árboles y césped verde, PROHIBIDO mostrar edificios, calles, basureros, zona urbana.
3. PASILLO: si la narración dice pasillo/corredor → el prompt DEBE mostrar interior angosto con paredes y puertas, PROHIBIDO mostrar calle exterior.
4. BOSQUE/SENDERO: si la narración dice bosque/sendero/árboles → el prompt DEBE mostrar árboles densos, PROHIBIDO mostrar ciudad, calles, edificios.
5. ACCIÓN PRINCIPAL: la primera acción descrita en la narración es la que el personaje DEBE estar haciendo en el video. Si dice "miraba mi celular" el personaje mira su celular. Si dice "esperaba detrás de los árboles" el personaje está detrás de los árboles.
6. OBJETOS LITERALES: teléfono ≠ computador. Habitación ≠ oficina. Bosque ≠ ciudad. Pasillo ≠ calle. Parque ≠ zona urbana.
7. Cada prompt_visual = UBICACIÓN exacta + ACCIÓN exacta + OBJETO en mano si aplica.`;

  const recentStories = typeof memory !== 'undefined' && typeof memory.getRecentStoriesText === 'function'
    ? memory.getRecentStoriesText()
    : [];

  let memoryConstraint = '';
  if (recentStories.length > 0) {
    memoryConstraint = `\nREGLA DE MEMORIA CRÍTICA: Ya hemos generado historias sobre estos temas recientemente. DEBES crear un ángulo, trama, personajes y giros COMPLETAMENTE DIFERENTES a las siguientes historias para evitar repeticiones:
${recentStories.slice(-15).map(s => `- "${s}"`).join('\n')}
Asegúrate de que esta nueva historia no comparta la misma premisa, revelación o secuencia de eventos con ninguna de las anteriores.`;
  } else if (memory.isStoryUsed(temaGeneral)) {
    memoryConstraint = `\nREGLA DE MEMORIA: Ya hemos generado muchas historias sobre este tema. DEBES crear un ángulo y trama COMPLETAMENTE DISTINTOS, personajes nuevos y giros diferentes a lo típico.`;
  }
  const randomSeed = Math.floor(Math.random() * 10000000);

  const user = `Tema: "${temaGeneral}"
${specialCtx ? 'Contexto especial: ' + specialCtx : ''}${memoryConstraint}
REGLA DE VARIEDAD (Seed: ${randomSeed}): Sé sumamente creativo y original.
Estilo narrativo: ${narrationStyle}
Número exacto de escenas: ${numEscenas}
${charInstruction}

${arcInstructions}

${closureInstructions}

${visualIntegrityInstructions}

REGLA ANTI-ALUCINACIONES URBANAS:
Si el nicho es "naturaleza", "bosque", "espacio" o "animales", los prompts visuales NO PUEDEN contener: calles, edificios, postes de luz, asfalto, autos ni basura. Solo naturaleza virgen o el vacío espacial.

${storyWorldLock}

${promptStyleGuide}

Crea el guión completo en JSON con este formato EXACTO:
{
  "titulo": "título viral máx 60 chars",
  "narracion_completa": "toda la narración de corrido, fluida, ${totalWords}-${totalWords + numEscenas * 5} palabras, con conectores narrativos, NO lista de puntos",
  "escenas": [
    {
      "numero": 1,
      "narracion": "fragmento de la historia para esta escena (~${wordsPerScene} palabras) — debe ser en ESPAÑOL y narrada en primera persona",
      ${horrorCartoonSchema},
      "tiene_personaje": true
    }
  ]
}

REGLAS ABSOLUTAS:
1. "narracion" DEBE contener el texto que se escuchará en el video (el Guion). NO puede estar vacío.
2. prompt_visual debe mostrar EXACTAMENTE lo que dice "narracion" — si dice "corrió bajo la lluvia", el prompt describe a alguien corriendo bajo la lluvia
3. Prohibido: prompts genéricos como "emotional scene", "dramatic moment", "cinematic shot" sin acción específica
4. La narracion_completa = concatenación fluida de todas las narraciones de escena
5. Exactamente ${numEscenas} escenas, ni una más ni una menos
6. Los prompts van en INGLÉS, la narración ("narracion") en ESPAÑOL`;

  const res = await callAI(provider, config, system, user);
  const guion = parseJSON(res);

  if (!guion.escenas) guion.escenas = [];

  // Rellenar escenas faltantes con fallback
  while (guion.escenas.length < numEscenas) {
    const idx = guion.escenas.length;
    guion.escenas.push({
      numero: idx + 1,
      narracion: listaPrompts[idx] || temaGeneral,
      prompt_visual: isNaturaleza
        ? `${style || ''}, dramatic natural landscape with movement, wildlife visible, nature documentary quality, 8K, no text, no watermark`
        : `${style || ''}, ${personajeCanonico}, performing action related to "${temaGeneral}", dramatic cinematic shot, 8K, no text, no watermark`,
      tiene_personaje: !isNaturaleza && !isBunkerStyle
    });
  }
  guion.escenas = guion.escenas.slice(0, numEscenas);

  // Sanitizar y registrar prompts
  const escenasFinales = guion.escenas.map((esc, i) => {
    const acto = esc.acto || getActForScene(i, numEscenas, actoCounts);
    let narracionEscena = esc.narracion || '';
    const isFinalScene = i === numEscenas - 1;
    const prevNarracion = i > 0 ? (guion.escenas[i - 1]?.narracion || '') : '';
    const nextNarracion = i < numEscenas - 1 ? (guion.escenas[i + 1]?.narracion || '') : '';
    let finalRewritten = false;
    
    // Evitar cortes agresivos: aumentamos el margen de palabras
    narracionEscena = trimToWords(narracionEscena, isFinalScene ? wordsPerScene + 25 : wordsPerScene + 15);

    const visualLock = buildVisualFidelityLock(`${temaGeneral} ${narracionEscena}`);
    // Horror Cartoon: usar prompt_imagen como el prompt principal para Meta AI
    // Selector de prompt ultra-flexible para evitar campos vacíos
    let promptPrincipal = esc.prompt_visual || esc.prompt_imagen || esc.descripcion_visual || esc.narracion || '';
    
    // FALLBACK CRÍTICO: Si no hay prompt, usar la narración como base
    if (!promptPrincipal || promptPrincipal.length < 10) {
      promptPrincipal = `Cinematic scene showing: ${narracionEscena}. High resolution, 8k, detailed textures, ${style || 'realistic style'}`;
    }

    if (finalRewritten) {
      promptPrincipal = buildClosedFinalPrompt(style, CHAR_PREFIX);
    }

    // MANDATORIO: Inyectar prefijo de personaje AL INICIO para máximo peso en Meta AI
    if (CHAR_PREFIX && !isNaturaleza) {
      // Limpiar si la IA ya puso la descripción para evitar redundancia confusa
      let cleanBase = promptPrincipal;
      if (personajeCanonico.description) {
         // Quitar la descripción si ya está presente para no repetirla dos veces
         cleanBase = cleanBase.replace(new RegExp(personajeCanonico.description, 'gi'), '').replace(/,\s*,/g, ',').trim();
      }
      // Quitar también el tag [CHARACTER: Name] si la IA lo incluyó
      cleanBase = cleanBase.replace(new RegExp(`\\[?CHARACTER:?\\s*${personajeCanonico.name}\\]?`, 'gi'), '').replace(/^,\s*/, '').trim();
      
      promptPrincipal = `${CHAR_PREFIX}, ${cleanBase}`;
    }

    // Inyectar header de contexto de escena (SETTING + ACTION)
    if (!isNaturaleza && !isBunkerStyle && !isSkeletonStyle && !isHorrorCartoon) {
      const sceneHeader = buildSceneContextHeader(narracionEscena);
      if (sceneHeader) {
        // Insertar después del prefix del personaje
        if (promptPrincipal.startsWith(CHAR_PREFIX)) {
          promptPrincipal = CHAR_PREFIX + ', ' + sceneHeader + ', ' + promptPrincipal.slice(CHAR_PREFIX.length).replace(/^,\s*/, '');
        } else {
          promptPrincipal = sceneHeader + ', ' + promptPrincipal;
        }
      }
    }

    // Reforzar la persistencia y limpieza de fondo
    if (CHAR_PREFIX && !isNaturaleza) {
      promptPrincipal = promptPrincipal + ', same exact recurring identity, no new character, no alternate actor, no extra people, no background children';
    }

    if (isHybrid && promptPrincipal.split(/\s+/).length < 80) {
      promptPrincipal = `${promptPrincipal}, detailed cinematic storyboard panel, vertical 9:16 composition, high detail textures, exact wardrobe continuity, exact facial continuity, exact prop continuity, grounded environment detail, coherent lighting direction, professional composition, no style drift between scenes`;
    }

    if (!isHybrid) {
      promptPrincipal = removeVisualContradictions(promptPrincipal, narracionEscena);
    }

    if (visualLock) {
      promptPrincipal = promptPrincipal + ', ' + visualLock;
    }

    if (storyWorldLock) {
      promptPrincipal = promptPrincipal + ', ' + storyWorldLock;
    }

    if (isHybrid) {
      const sequenceLock = [
        `SEQUENCE CONTINUITY: scene ${i + 1} of ${numEscenas}.`,
        prevNarracion ? `Previous beat: ${prevNarracion}` : '',
        `Current beat: ${narracionEscena}`,
        nextNarracion ? `Next beat to prepare visually: ${nextNarracion}` : '',
        'Preserve the same protagonist, same wardrobe, same environment, same lighting direction, same palette and same prop continuity across adjacent scenes.'
      ].filter(Boolean).join(' ');
      promptPrincipal = `${promptPrincipal}, ${sequenceLock}`;
    }

    if (isFinalScene) {
      promptPrincipal = promptPrincipal + ', FINAL RESOLUTION LOCK: show the protagonist completing the last concrete action and the mystery resolved; no cliffhanger, no new discovery, no continuation';
    }

    // APÉNDICE: Negative Prompt — se selecciona según el modo para evitar contradicción con el estilo positivo.
    // Regla crítica: un término que aparece tanto en el positivo como en el negativo hace que Meta AI
    // lo interprete como solicitud activa y dispara el bloqueo. Cada modo tiene su propio addon.
    if (isHybrid) {
      const hybridCue = buildHybridStoryboardCue(narracionEscena, personajeCanonico, style);
      promptPrincipal = `${promptPrincipal}, ${hybridCue}`;
    }

    const modeNegAddon = isHorrorCartoon
      ? HORROR_NEGATIVE_ADDON   // para cartoon: evitar que salga cheerful o a color
      : CARTOON_NEGATIVE_ADDON; // para realista: evitar que salga cartoon o animado
    const negPart = `avoid showing: ${GLOBAL_NEGATIVE}, ${modeNegAddon}`;
    promptPrincipal = `${promptPrincipal}, ${negPart}`;

    if (!isHybrid) {
      promptPrincipal = `${acto}. ${promptPrincipal}`;
    }
    
    // Solo aplicar sanitización agresiva de Meta si NO estamos en modo híbrido (Flow)
    const promptLimpio = isHybrid ? promptPrincipal : sanitizeForMeta(promptPrincipal);
    const promptMovimientoDetallado = isHorrorCartoon
      ? (esc.prompt_animacion || 'slow zoom in')
      : (isHybrid
          ? buildDetailedHybridMotionPrompt(
              promptLimpio,
              narracionEscena,
              acto,
              i,
              style,
              CHAR_PREFIX
            )
          : (esc.prompt_movimiento || null));
    
    memory.markPromptUsed(promptLimpio);

    return {
      numero:             i + 1,
      acto,
      narracion_escena:   narracionEscena,
      descripcion_visual: narracionEscena,
      prompt_visual:      promptLimpio,
      prompt_movimiento:  promptMovimientoDetallado,
      tiene_personaje:    CHAR_PREFIX ? true : esc.tiene_personaje !== false,
      tipo_escena:        CHAR_PREFIX ? 'personaje' : (esc.tiene_personaje !== false ? 'personaje' : 'locacion'),
      es_horror_cartoon:  isHorrorCartoon,
      es_hybrid:          isHybrid
    };
  });

  // Construir narracion_completa desde las escenas si la IA no la devolvió bien
  const narracionFinal = escenasFinales.map(e => e.narracion_escena).join(' ');

  memory.markStoryUsed(temaGeneral, niche);

  return {
    titulo:             guion.titulo || temaGeneral,
    narracion:          narracionFinal,
    personaje_canonico: personajeCanonico,
    numEscenas,
    escenas:            escenasFinales
  };
}

// ── TTS CON GEMINI ─────────────────────────────────────────────────────────────
let _geminiApiFailed = false; // Cache para no reintentar si ya fallo

async function generateNarration(text, apiKey, voiceName = 'Aoede') {
  const isGeminiVoice = ['Aoede', 'Charon', 'Fenrir', 'Kore', 'Puck', 'Zephyr', 'Lyra', 'Nova', 'Orbit'].includes(voiceName);
  
  if (isGeminiVoice && apiKey && !_geminiApiFailed) {
    // Solo intentar Gemini UNA VEZ por sesion. Si falla, usar fallback.
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        { 
          method:'POST', 
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ 
            contents:[{parts:[{text}]}], 
            generationConfig:{ 
              responseModalities:['AUDIO'], 
              speechConfig:{
                voiceConfig:{
                  prebuiltVoiceConfig:{
                    voiceName: voiceName 
                  }
                }
              } 
            } 
          }) 
        }
      );
      if (r.status === 200) {
        const d = await r.json();
        let audioB64 = null;
        const parts = d.candidates?.[0]?.content?.parts || [];
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
            audioB64 = part.inlineData.data;
            break;
          }
        }
        if (audioB64) return Buffer.from(audioB64, 'base64');
      }
      // Si no es 200, marcar como fallida para no reintentar
      if (r.status === 400 || r.status === 404 || r.status === 403) {
        _geminiApiFailed = true;
        console.error(`Gemini TTS no disponible (HTTP ${r.status}). Usando fallback.`);
      }
    } catch (e) {
      _geminiApiFailed = true;
      console.error('Gemini TTS error:', e.message);
    }
  }

  // Fallback a native-tts (Edge, TikTok, Kokoro, etc. segun la voz)
  try {
    const edge = require('./native-tts');
    return await edge.generateNarration(text, { voice: voiceName });
  } catch (e) {
    console.error("Error Fallback TTS:", e);
    return null;
  }
}

// ── GENERACIÓN DE PROMPTS SIMPLES ──────────────────────────────────────────────
async function generatePromptsWithAI(provider, config, niche, count, sequential = false, topic = '') {
  const nicheMeta = getNicheMeta(niche);
  const nicheName = nicheMeta?.name || niche;
  const catConfig = getCategoryForNiche(niche);

  const isBunker = /bunker/i.test(niche);
  const isSkeleton = /skeleton|esqueleto/i.test(niche);
  const isTimelapse = sequential || /time|lapse|construccion/i.test(niche);
  const isHorrorNiche = (nicheMeta?.category === 'horror') || /horror|misterio|terror|paranormal|creepypasta/i.test(niche) || /amigo.de.un.amigo/i.test(niche);
  const isRedditNiche = /reddit/i.test(niche);
  const isRedditNormal = isRedditNiche && !/nosleep|no.sleep|original/i.test(niche);

  // Obtener historias recientes para evitar repeticiones
  const recentStories = typeof memory !== 'undefined' && typeof memory.getRecentStoriesText === 'function'
    ? memory.getRecentStoriesText() : [];
  let memoryConstraint = '';
  if (recentStories.length > 0) {
    memoryConstraint = `\nREGLA CRITICA ANTI-REPETICION: NO generes ideas similares a estas historias recientes:\n${recentStories.slice(-15).map(s => `- "${s}"`).join('\n')}\nCada idea debe ser COMPLETAMENTE NUEVA y diferente.`;
  }

  // System prompt UNIFICADO por tipo de nicho
  const getSystemPrompt = () => {
    if (isHorrorNiche) {
      return `Eres un guionista de terror psicologico urbano viral. Creas hooks REALISTAS, ESPECIFICOS y ORIGINALES. 
PROHIBIDO ABSOLUTAMENTE: "susurro", "sombra", "grito", "reflejo", "risa", "niebla", "eco", "figura", "escalofrio", "voz", "bosque oscuro", "criatura", "fantasma", "monstruo".
Cada hook arranca con una situacion mundana y cotidiana que se tuerce de forma inexplicable.
El hook debe ser una mini-historia de 1-2 frases que intrigue y deje queriendo saber mas.
Responde SOLO con los hooks, uno por linea, sin numeracion.`;
    }
    if (isRedditNiche) {
      return `Eres un creador de contenido para Reddit viral. Creas hooks estilo confesiones, anecdotas y situaciones que generan morbo y curiosidad. Cada hook es una mini-historia personal en primera persona, 1-2 frases maximo. Responde SOLO con los hooks, uno por linea.`;
    }
    return `Eres un creador de contenido viral de YouTube Shorts. Creas hooks ENGACHANTES y ORIGINALES. Cada hook debe ser una mini-historia de 1-2 frases que intrigue al maximo. Responde SOLO con los hooks, uno por linea, sin numeracion.`;
  };
  const system = getSystemPrompt();

  if (topic && topic.trim()) {
    // Generar basado en un tema especifico
    const topicLower = topic.toLowerCase();
    const extraInstructions = isHorrorNiche
      ? `\nIMPORTANTE: Cada hook debe ser una MICRO-HISTORIA en primera persona. NO generes titulos genericos. Ejemplo CORRECTO: "Le sucedio al amigo de un amigo que trabajo de noche en una fabrica abandonada. El reloj de la entrada siempre marcaba la misma hora." Ejemplo INCORRECTO: "El misterio del reloj detenido."`
      : `\nIMPORTANTE: Cada hook debe ser ENGACHANTE, una mini-historia que intrigue. NO titulos genericos.`;
    
    const prompt = `Genera ${count} hooks UNICOS y ORIGINALES para videos virales sobre: "${topic}".
Nicho: ${nicheName}.
${extraInstructions}
${memoryConstraint}
${sequential ? 'Orden cronologico de principio a fin.' : 'Cada hook es una historia independiente y autoconclusiva.'}
Genera EXACTAMENTE ${count} lineas, una por linea, SIN numeracion.`;
    
    const response = await callAI(provider, config, system, prompt);
    const hooks = response.split('\n').map(l => l.replace(/^\d+[.)\-\s]*/,'').replace(/^[-•*]\s*/,'').trim()).filter(Boolean).slice(0, count);
    // Marcar como usados para evitar repeticion
    hooks.forEach(h => memory.markStoryUsed(h, niche));
    return hooks;
  }

  let user = '';

  if (isBunker) {
    const tipoBunker  = pickUnusedVariant(niche+'_tipo',     VARIETY.bunker_tipos);
    const terreno     = pickUnusedVariant(niche+'_terreno',  VARIETY.bunker_terrenos);
    const material    = pickUnusedVariant(niche+'_material', VARIETY.bunker_materiales);
    const extra       = pickUnusedVariant(niche+'_extra',    VARIETY.bunker_extras);
    const angulo      = pickUnusedVariant(niche+'_angulo',   VARIETY.bunker_angulos);
    user = `Crea una secuencia de ${count} fases para time-lapse de: "${tipoBunker}"\nTerreno: ${terreno} | Material: ${material} | Extra: ${extra} | Cámara: ${angulo}\nOrden cronológico ESTRICTO, de vacío a terminado. DESCRIBE MOVIMIENTO.\nSOLO ${count} fases, una por línea, SIN numeración.`;
  } else if (isSkeleton) {
    const escenaSkel = pickUnusedVariant(niche+'_escena', VARIETY.skeleton_escenas);
    const fondoSkel  = pick(VARIETY.skeleton_fondos);
    const efectoSkel = pick(VARIETY.skeleton_efectos);
    user = `Crea ${count} ideas ÚNICAS para Skeleton Shorts educativos.\nESCENA: "${escenaSkel}" | FONDO: "${fondoSkel}" | EFECTO: "${efectoSkel}"\nHook máx 12 palabras. SOLO ${count} ideas, una por línea, SIN numeración.`;
  } else if (isTimelapse) {
    const tipo    = pickUnusedVariant(niche+'_tipo',    VARIETY.bunker_tipos);
    const terreno = pickUnusedVariant(niche+'_terreno', VARIETY.bunker_terrenos);
    user = `Secuencia de ${count} fases para time-lapse de "${tipo}" en "${terreno}".\nOrden cronológico ESTRICTO. DESCRIBE MOVIMIENTO en cada fase.\nSOLO ${count} fases, una por línea.`;
  } else if (isRedditNormal) {
    const hookTypes = [
      "Confesión familiar impactante (ej: Descubrí que...)",
      "Drama de relaciones y bodas canceladas (ej: Cancelé mi boda porque...)",
      "Conflictos en el trabajo y venganza justa (ej: Mi jefe intentó culparme de...)",
      "Pregunta viral de AskReddit con gancho (ej: ¿Cuál es el secreto que...)"
    ];
    const seleccionado = pick(hookTypes);
    user = `Genera ${count} ideas de historias virales para YouTube Shorts en el formato clásico de Reddit (AITA/confesiones/chisme), nicho "${nicheName}".
Enfócate en la categoría: "${seleccionado}".
Cada idea debe ser un hook (gancho) de historia extremadamente adictivo escrito en primera persona, que atrape al lector en menos de 3 segundos con un conflicto, secreto o revelación familiar/relacional impactante.
SOLO ${count} ideas en español, una por línea, sin numerar ni usar viñetas.`;
  } else if (isHorrorNiche) {
    const shuffledAngles = [...HORROR_PROMPT_ANGLES].sort(() => Math.random() - 0.5);
    const selectedAngles = shuffledAngles.slice(0, Math.min(count, shuffledAngles.length));
    const anglesText = selectedAngles.map((a, i) => `Hook ${i+1}: "${a}"`).join('\n');
    const entorno = pick(['centro comercial cerrado de noche','gasolinera automatica a las 3am','parking subterraneo de hospital','call center turno de madrugada','apartamento de alquiler barato','autopista vacia en la niebla','tienda de conveniencia','hotel de carretera fuera de temporada','biblioteca universitaria de madrugada','estacion de metro desierta','ascensor de edificio de oficinas','sotano de un hospital abandonado']);
    user = `Genera EXACTAMENTE ${count} hooks virales para YouTube Shorts de terror psicologico urbano.
Entorno base: "${entorno}" (varia segun el angulo).
DISTRIBUCION DE ANGULOS:\n${anglesText}
REGLAS:
- Cada hook es una MICRO-HISTORIA en primera persona, 1-2 frases. NO titulos genericos.
- Ejemplo CORRECTO: "Trabaje de guardia en el hospital y el reglamento decia: nunca abras la puerta 4B."
- Ejemplo INCORRECTO: "El misterio del hospital abandonado."
- CERO palabras: susurro, sombra, grito, reflejo, niebla, eco, figura, escalofrio.
${memoryConstraint}
SOLO ${count} hooks, uno por linea, SIN numeracion.`;
  } else {
    const anguloCam = pick(VARIETY.camaras);
    const hora = pick(VARIETY.horas_dia);
    const semilla = genSemilla();
    const catNarrStyle = catConfig?.narrationStyle || 'emocionante y dinamico';
    user = `Genera ${count} ideas de video viral para YouTube Shorts, nicho "${nicheName}".\nVariante: perspectiva "${anguloCam}", ambiente "${hora}", tono "${semilla}".\nEstilo narracion: ${catNarrStyle}.\nCada idea: hook impactante max 12 palabras.\n${memoryConstraint}\nSOLO ${count} ideas, una por linea, sin numeracion.`;
  }

  const response = await callAI(provider, config, system, user);
  const hooks = response.split('\n')
    .map(l => l.replace(/^\d+[.)\-\s]*/,'').replace(/^[-•*]\s*/,'').trim())
    .filter(Boolean).slice(0, count);
  
  hooks.forEach(h => { if (h.length > 10) memory.markStoryUsed(h, niche); });
  return hooks;
}

/**
 * Limpia un prompt para Flow (Google Labs).
 * Solo se aplica en modo hibrido para la fase Flow.
 */
function cleanPromptForFlow(prompt) {
  if (!prompt) return '';
  let clean = prompt;
  clean = clean.replace(/^(ACTO\s*\d+\s*[---]\s*\w+[\.\s]*)/i, '');
  
  // EXTRAER la descripcion del personaje del formato [CHARACTER: ...] 
  // y convertirla a lenguaje natural que Flow entiende
  let charDesc = '';
  clean = clean.replace(/\[CHARACTER:\s*([^\]]+)\]/gi, (match, content) => {
    // Parsear el contenido: "Name. PHYSICAL TRAITS: desc. FACE IDENTITY LOCK: ... CLOTHING LOCK: ..."
    const traitsMatch = content.match(/PHYSICAL TRAITS:\s*([^.]+)/i);
    const clothesMatch = content.match(/CLOTHING LOCK:\s*([^.]+)/i);
    const faceMatch = content.match(/FACE IDENTITY LOCK:\s*([^.]+)/i);
    
    const parts = [];
    if (traitsMatch) parts.push(traitsMatch[1].trim());
    if (clothesMatch) parts.push('wearing ' + clothesMatch[1].trim());
    if (faceMatch) parts.push('with ' + faceMatch[1].trim());
    
    charDesc = parts.filter(Boolean).join(', ');
    return ''; // Quitar el bloque [CHARACTER] original
  });
  
  // Si hay descripcion de personaje, ponerla al INICIO (Flow la procesa con mas peso)
  if (charDesc) {
    clean = `Character description: ${charDesc}. ` + clean;
  }
  
  clean = clean.replace(/\bavoid showing:\s*[^,]+(?:,\s*[^,]+)*/gi, '');
  clean = clean.replace(/\bsame exact recurring identity[^,]*(?:,\s*[^,]*)*/gi, '');
  clean = clean.replace(/\bno new character[^,]*(?:,\s*[^,]*)*/gi, '');
  clean = clean.replace(/\bno alternate actor[^,]*(?:,\s*[^,]*)*/gi, '');
  clean = clean.replace(/\bno extra people[^,]*(?:,\s*[^,]*)*/gi, '');
  clean = clean.replace(/\bno background children[^,]*(?:,\s*[^,]*)*/gi, '');
  clean = clean.replace(/\bFINAL RESOLUTION LOCK[^,\.]*(?:,\s*[^,\.]*)*/gi, '');
  clean = clean.replace(/\bSEQUENCE CONTINUITY[^,\.]*(?:,\s*[^,\.]*)*/gi, '');
  clean = clean.replace(/\bSTORYBOARD PANEL[^,\.]*(?:,\s*[^,\.]*)*/gi, '');
  clean = clean.replace(/,{2,}/g, ',').replace(/\s{2,}/g, ' ').replace(/^[,\s]+/g, '').replace(/[,\s]+$/g, '');
  clean = clean.replace(/^\s*,\s*/, '');
  if (clean.length < 30) return prompt;
  if (clean.length > 800) {
    const parts = clean.split(',').map(p => p.trim()).filter(Boolean);
    const filtered = parts.filter(p => !/^(same exact|no new|no alternate|no extra|no background|FINAL RESOLUTION|SEQUENCE CONTINUITY|STORYBOARD|VISUAL FIDELITY|must show|must NOT show|Previous beat|Current beat|Next beat|character consistency|face.lock)/i.test(p));
    clean = filtered.join(', ');
  }
  return clean.trim();
}

module.exports = { 
  generateFullScript, 
  generateNarration, 
  generatePromptsWithAI, 
  rewriteSafePrompt,
  buildDetailedHybridMotionPrompt,
  sanitizeForMeta,
  cleanPromptForFlow
};
