// src/styles-data.js — Estilos visuales y nichos v5.0
// ACTUALIZACIÓN MASIVA: Los mejores nichos y estilos virales 2025
// Todos los nichos generan GUIONES y PROMPTS compatibles con /video de Meta AI
// + Sistema de ID para matching robusto (sin problemas con emojis)
// + Nichos verificados que generan VIDEO (no imagen) en Meta AI
// + Estilos optimizados para generación de video AI

// ═══════════════════════════════════════════════════════════════════════════════
// ESTILOS VISUALES — Optimizados para generación de VIDEO con Meta AI
// Cada estilo incluye: desc, prompt, bestFor, videoOptimized
// videoOptimized = true significa que Meta AI genera VIDEO (no imagen) con este estilo
// ═══════════════════════════════════════════════════════════════════════════════

const ESTILOS_VISUALES = {
  // ═══ TOP ESTILOS MAS VIRALES Y VIDEO-FRIENDLY ═══
  "🎬 Pixar / Disney 3D": {
    desc: "Animacion 3D estilo Pixar — MUY VIRAL. Meta AI genera video excelente con este estilo",
    prompt: "3D animated Pixar Disney style, cute expressive characters with big eyes, soft studio lighting, vibrant saturated colors, smooth animation, volumetric lighting",
    bestFor: ["animales", "curiosidades", "infantil", "salud", "comida", "naturaleza"],
    videoOptimized: true
  },
  "📸 Fotorrealista Cinematografico": {
    desc: "Calidad de pelicula real — IDEAL para documentales y narracion. Meta AI genera video cinematico",
    prompt: "photorealistic cinematic video, 8K quality, professional cinematography, dramatic lighting with lens flare, shallow depth of field, slow camera movement, hyperrealistic",
    bestFor: ["finanzas", "historia", "documentales", "terror", "misterio"],
    videoOptimized: true
  },
  "🏛️ Pintura al Oleo Renacentista": {
    desc: "Pintura al oleo animada — MUY VIRAL en filosofia e historia. La pintura cobra vida con movimiento",
    prompt: "classical renaissance oil painting coming to life, Old Masters technique, dramatic chiaroscuro lighting, museum quality, rich textures, slow zoom into painting details, paint strokes visible and moving",
    bestFor: ["filosofia", "mitologia", "historia", "leyendas"],
    videoOptimized: true
  },
  "🌸 Anime / Ghibli": {
    desc: "Anime estilo Studio Ghibli — PERFECTO para historias emotivas y psicologia",
    prompt: "anime style animation, Studio Ghibli inspired, cel shading, vibrant colors, crisp linework, expressive eyes, lush detailed backgrounds with clouds moving, wind blowing through hair and grass",
    bestFor: ["psicologia", "lofi", "fantasia", "naturaleza", "emociones"],
    videoOptimized: true
  },
  "🌆 Cyberpunk / Neon": {
    desc: "Futuro distopico con luces neon — VIRAL en tecnologia e IA. Meta AI genera ciudad cyberpunk en movimiento",
    prompt: "cyberpunk city at night, neon signs flickering, rain falling on wet streets with reflections, flying cars, holographic displays, blade runner inspired, camera panning through futuristic streets",
    bestFor: ["tecnologia", "ia", "ciencia", "futuro"],
    videoOptimized: true
  },
  "👻 Terror / Horror Oscuro": {
    desc: "Atmosfera de terror con movimiento — ALTA RETENCION. Sombras que se mueven, niebla que fluye",
    prompt: "dark horror atmosphere, shadows moving on walls, fog rolling across ground, eerie flickering candlelight, cinematic horror movie style, slow ominous camera push, desaturated colors",
    bestFor: ["terror", "true_crime", "misterio", "paranormal"],
    videoOptimized: true
  },
  "🌌 Cosmic / Space Opera": {
    desc: "Espacio profundo animado — VIRAL en ciencia. Planetas girando, nebulosas expandiendose",
    prompt: "cosmic space scene, nebula clouds expanding and rotating, detailed planets orbiting, shooting stars, cinematic space camera flythrough, photorealistic 8K, stars twinkling",
    bestFor: ["espacio", "ciencia", "cosmos", "futuro"],
    videoOptimized: true
  },
  "🖌️ Acuarela en Movimiento": {
    desc: "Acuarela que se pinta sola — TENDENCIA 2025. Los colores fluyen y se mezclan en pantalla",
    prompt: "watercolor painting being created in real time, soft translucent washes flowing and mixing, wet on wet technique, delicate brushstrokes appearing, pastel palette, dreamy atmosphere with paint spreading",
    bestFor: ["psicologia", "emociones", "naturaleza", "meditacion"],
    videoOptimized: true
  },
  // ═══ ESTILOS ADICIONALES VIDEO-FRIENDLY ═══
  "⚔️ Anime Oscuro / Shonen": {
    desc: "Anime epico con accion intensa — ataques y movimientos dinamicos",
    prompt: "dark shonen anime style, dramatic action scene with fast movement, intense lighting with energy effects, detailed linework, dynamic camera angles, speed lines, power aura glowing",
    bestFor: ["mitologia", "batallas", "accion", "leyendas"],
    videoOptimized: true
  },
  "🖼️ Ilustracion de Cuento Animada": {
    desc: "Arte tipo ilustracion de cuento que cobra vida — paginas que se vuelven",
    prompt: "storybook illustration coming to life, warm watercolor textures with movement, detailed whimsical art, pages turning, characters moving gently, children book quality, soft lighting",
    bestFor: ["historias", "infantil", "leyendas", "fabulas"],
    videoOptimized: true
  },
  "🎨 Comic / Novela Grafica": {
    desc: "Estilo comic con paneles que se mueven — transiciones entre viñetas",
    prompt: "comic book style animation, bold black outlines, flat colors, halftone dots, dynamic action lines, panel transitions, graphic novel art with movement between frames, pop art effects",
    bestFor: ["reddit", "historias", "accion"],
    videoOptimized: true
  },
  "👾 Pixel Art Animado": {
    desc: "Arte pixelado retro ANIMADO — estilo videojuego 16-bit con movimiento",
    prompt: "animated pixel art, 16-bit SNES era graphics, limited color palette, retro game aesthetic, chunky pixels with smooth animation loops, side scrolling movement, sprite animation",
    bestFor: ["gaming", "retro", "curiosidades"],
    videoOptimized: true
  },
  "🎭 Low Poly / Geometrico": {
    desc: "Arte geometrico moderno con rotaciones y transformaciones",
    prompt: "low poly geometric art style with rotation, triangulated surfaces with color shifts, flat shading, colorful polygon facets morphing, modern minimalist with smooth camera orbit",
    bestFor: ["tecnologia", "ciencia", "minimal"],
    videoOptimized: true
  },
  "🌟 Fantasy / Epico Medieval": {
    desc: "Fantasia epica con magia y efectos — hechizos, portales, dragones",
    prompt: "epic fantasy scene, detailed magical world, dramatic lighting with god rays, mystical atmosphere, heroic characters, magical particle effects, spell casting with glowing runes, wind blowing capes",
    bestFor: ["mitologia", "fantasia", "leyendas", "medieval"],
    videoOptimized: true
  },
  "🕵️ Noir Urbano": {
    desc: "Cine negro con lluvia y sombras — la lluvia cae, el humo sube",
    prompt: "film noir style, rain falling on city streets, dramatic high contrast shadows moving, smoke rising, moody detective atmosphere, black and white with slow camera dolly, venetian blind shadows",
    bestFor: ["true_crime", "misterio", "detectives"],
    videoOptimized: true
  },
  "📷 Documental Cinematico": {
    desc: "Estetica documental con movimiento de camara — zoom lento, pan, Ken Burns",
    prompt: "cinematic documentary footage, photojournalism style, natural light, slow zoom into details, Ken Burns pan effect, authentic moment captured on film, National Geographic quality, camera slowly moving through scene",
    bestFor: ["naturaleza", "documentales", "historia"],
    videoOptimized: true
  },
  "🌃 Neon Noir / Synthwave": {
    desc: "Ciudad nocturna con neon sobre lluvia + estetica retro 80s synthwave",
    prompt: "neo-noir cinematic style, neon reflections rippling on wet pavement, rain drops falling in slow motion, deep shadows with magenta cyan highlights, film grain, slow motion rain, car lights streaking",
    bestFor: ["tecnologia", "misterio", "noche", "retro"],
    videoOptimized: true
  },
  "💀 Horror Cartoon Animado": {
    desc: "Terror cartoon ANIMADO — estilo indie oscuro, Uncanny Valley y movimientos perturbadores",
    prompt: "dark horror indie animation, bold ink outlines with shaky movement, uncanny valley elements, distorted character anatomy, muted dark palette, a single creepy character with exaggerated unsettling expressions, high contrast deep shadows, glitch effects, unsettling fluid motion, grainy vintage texture",
    bestFor: ["terror", "reddit_nosleep", "curiosidades"],
    videoOptimized: true
  },
  "✒️ Manga Animado": {
    desc: "Manga japones con screentones y lineas de accion dinamicas",
    prompt: "animated manga style, detailed inking with speed lines, screentone textures, dramatic angle with camera movement, high contrast, action scene with motion blur, dramatic zoom",
    bestFor: ["mitologia", "accion", "historias"],
    videoOptimized: true
  },
  "🦕 Vintage / Poster Animado": {
    desc: "Poster antiguo que cobra vida — colores desaturados, textura de papel quemandose",
    prompt: "vintage poster coming to life, faded colors becoming vivid, paper texture with edges burning, retro illustration animating, aged look with film grain, 1920s-1950s aesthetic, slow reveal",
    bestFor: ["historia", "filosofia", "documentales"],
    videoOptimized: true
  },
  "🌊 Bioluminiscente": {
    desc: "Brillo bioluminiscente ORGANICO — medusas, oceano profundo, setas magicas",
    prompt: "bioluminescent deep sea scene, organic neon colors glowing and pulsing, jellyfish floating with trailing light, ethereal underwater light, dark background with living light moving, bioluminescent waves",
    bestFor: ["naturaleza", "ciencia", "fantasia", "meditacion"],
    videoOptimized: true
  },
  "🏗️ Time-lapse Construccion": {
    desc: "Time-lapse de construccion — camara fija, progreso acelerado. MUY VIRAL en Shorts",
    prompt: "hyperrealistic cinematic construction timelapse, fixed overhead drone camera, same angle every shot, dusty earth tones, workers in yellow vests moving fast, natural sunlight, machinery operating, photorealistic 8K",
    timelapse: true,
    timelapseType: "bunker",
    bestFor: ["construccion", "bunker"],
    videoOptimized: true
  },
  "💀 Skeleton Shorts Animado": {
    desc: "Esqueleto 3D ANIMADO — salud/ciencia con esqueleto que se mueve y reacciona",
    prompt: "3D photorealistic skeleton character moving and reacting, clean white bones, warm studio lighting, neutral background, expressive animated pose, educational science style, skeleton walking and gesturing, high detail 8K render",
    timelapse: false,
    skeletonMode: true,
    bestFor: ["salud", "ciencia", "curiosidades"],
    videoOptimized: true
  },
  "🎬 VHS / Found Footage": {
    desc: "Estetica VHS con glitch y estatica — MUY VIRAL en terror. Efectos de cinta vieja",
    prompt: "VHS tape recording aesthetic, scan lines rolling, tracking distortion, static noise appearing, faded colors with chromatic aberration, found footage style, CRT monitor glow, 1980s horror video quality, tape glitching",
    bestFor: ["terror", "creepypasta", "paranormal", "misterio"],
    videoOptimized: true
  },
  "✨ Pixar Planetas Animados": {
    desc: "Planetas con caras cute estilo Pixar GIRANDO — TENDENCIA VIRAL 2025",
    prompt: "3D Pixar style planet with cute expressive face rotating slowly, adorable cosmic character with moving eyes and mouth, soft studio lighting, space background with twinkling stars, vibrant colors, cute animation, rings spinning",
    bestFor: ["espacio", "ciencia", "cosmos", "educativo"],
    videoOptimized: true
  },
  "🌅 Lo-Fi Aesthetic Animado": {
    desc: "Estetica lo-fi ANIMADA — lluvia cayendo, notas musicales, velas parpadeando",
    prompt: "lo-fi aesthetic animation, warm cozy lighting with flickering candles, rain falling on window with droplets, soft pastel colors, anime inspired, sunset glow changing, nostalgic dreamy atmosphere, smoke rising from coffee cup, chill vibes",
    bestFor: ["psicologia", "meditacion", "lofi", "relax"],
    videoOptimized: true
  },
  "🤖 Robot / Mecha Anime": {
    desc: "Robots y mechas estilo anime — NUEVO 2025. Transformaciones y accion mecanica",
    prompt: "mecha robot anime style, giant robot with mechanical parts moving, metallic reflections, energy core glowing, transformation sequence, hydraulic movements, anime mecha animation, futuristic battlefield",
    bestFor: ["tecnologia", "ciencia", "accion", "futuro"],
    videoOptimized: true
  },
  "🌋 Nature Documentary 4K": {
    desc: "Documental naturaleza 4K — agua fluyendo, animales corriendo, volcanes eruptando",
    prompt: "nature documentary 4K footage, dramatic wildlife action, slow motion water flowing, predator chasing prey, volcanic eruption with lava, aerial drone over landscape, David Attenborough style, natural dramatic lighting",
    bestFor: ["naturaleza", "animales", "ciencia", "documentales"],
    videoOptimized: true
  },
  "🎭 Claymation / Stop Motion": {
    desc: "Animacion en plastilina estilo Wallace & Gromit — TENDENCIA 2025 en Shorts",
    prompt: "claymation stop motion animation, visible fingerprint texture on clay, slightly jerky movement, warm studio lighting, handmade craft aesthetic, clay characters moving expressively, miniature sets with detail",
    bestFor: ["curiosidades", "comedia", "infantil", "historias"],
    videoOptimized: true
  },
  "🔮 Hologramico / Futurista": {
    desc: "Interfaz holografica futurista — pantallas flotantes, datos fluyendo, UI avanzada",
    prompt: "futuristic holographic display, floating UI elements with data streaming, transparent screens with information flowing, blue cyan light cast, scanning lines, augmented reality interface, hologram rotating, sci-fi control panel",
    bestFor: ["tecnologia", "ia", "ciencia", "finanzas"],
    videoOptimized: true
  },
  "🌊 Ink in Water": {
    desc: "Tinta expandiendose en agua — efecto hipnotico. TENDENCIA 2025 en meditacion",
    prompt: "ink dropping into water and expanding, colorful ink clouds blooming underwater, slow motion ink diffusion, mesmerizing fluid dynamics, deep water with light shafts, organic flowing shapes, meditative rhythm",
    bestFor: ["meditacion", "psicologia", "emociones", "lofi"],
    videoOptimized: true
  },
  "👁️ Nelo IA Horror Style": {
    desc: "Estilo Nelo IA — Found Footage, CCTV, realismo crudo y Uncanny Valley. MUY VIRAL",
    prompt: "found footage aesthetic, grainy CCTV security camera footage, high contrast deep shadows, flickering lights, raw realistic texture, elongated limbs on figures, glowing eyes in the dark, shaky handheld movement, VHS scanlines, eerie realistic atmosphere",
    bestFor: ["terror", "misterio", "paranormal", "reddit_nosleep"],
    videoOptimized: true
  },
  "🎬 Viral Dark Cinematic": {
    desc: "Estética de alta retención — Sombras profundas, alto contraste y ganchos visuales potentes. El estilo de los canales que ganan $10k/mes.",
    prompt: "high contrast dark cinematic video, intense moody lighting, deep shadows, professional color grading (teal and orange), hyper-realistic details, slow dramatic camera movement, 8K resolution, suspenseful atmosphere",
    bestFor: ["psicologia_oscura", "misterio", "terror", "finanzas"],
    videoOptimized: true
  },
  "🍌 Google Flow / Nano Banana": {
    desc: "Estetica ultra-realista y limpia de Google Flow — Ideal para imagenes que luego se animan en Meta AI",
    prompt: "hyperrealistic 8K photo, professional studio lighting, extremely detailed textures, clean composition, vibrant but natural colors, masterpieces quality, sharp focus, masterpiece cinematic look",
    bestFor: ["todo", "documentales", "historia", "construccion"],
    videoOptimized: false
  },
  "✏️ Stickman": {
    desc: "Comic vectorial de linea fina estilo corporativo — Stickman con cabeza grande redonda, manos de 4 dedos, colores planos solidos, fondo vectorial de papel texturizado. SIN anatomia humana real. VIRAL para finanzas, psicologia y educacion.",
    prompt: "fine line vector comic drawing style — sharp uniform black outline, solid flat colors with absolutely no gradients, subtle textured paper background — STICKMAN character ONLY: perfectly round large head (70% of total height), ultra-thin stick limbs, simple dot eyes (no pupils), big symmetrical smile, large 4-finger cartoon hands (Mickey Mouse style) — SCENE background in matching vector style: geometric simple shapes, flat color fills, clean line-art objects — single clean comic panel, 9:16 vertical — STRICTLY FORBIDDEN: realistic human anatomy, photographic textures, gradients, 3D rendering, hair, detailed clothing, real faces, real bodies",
    bestFor: ["finanzas", "psicologia", "curiosidades", "historia", "motivacion", "filosofia"],
    videoOptimized: true
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// NICHOS — Los mejores nichos virales de YouTube 2025
// Cada nicho tiene:
//   id: identificador sin emoji para matching robusto
//   prompts: hooks virales en español
//   category: para el motor de IA
//   videoFriendly: si Meta AI genera bien video con este nicho
//   recommendedStyle: estilo recomendado
//   rpm: CPM estimado
//   videoPromptTemplate: TEMPLATE para prompts que generan VIDEO (no imagen)
// ═══════════════════════════════════════════════════════════════════════════════

const NICHOS = {
  // ═══ TOP 5 NICHOS MAS RENTABLES ═══
  "🏛️ Filosofia Estoica": {
    id: "filosofia_estoica",
    prompts: [
      "Marcus Aurelius predijo tu crisis existencial hace 2000 anos",
      "El principio estoico que elimina el 90% de tu ansiedad",
      "Lo que los estoicos sabian sobre la muerte que tu ignoras",
      "Porque los emperadores romanos practicaban esto y tu no",
      "El unico libro que necesitas para dejar de sufrir",
      "La diferencia entre lo que controlas y lo que te destruye",
      "Seneca revelo el secreto de la tranquilidad absoluta",
      "Epicteto era esclavo y era mas libre que tu",
      "El ejercicio estoico que cambia tu vida en 7 dias",
      "Porque el estoicismo es la terapia del futuro"
    ],
    category: "filosofia",
    videoFriendly: true,
    recommendedStyle: "🏛️ Pintura al Oleo Renacentista",
    rpm: "$12-25",
    description: "Canales ganan $5K-$9K/mes. Contenido emocionalmente resonante = shares masivos",
    videoPromptTemplate: "a wise philosopher in flowing robes standing in an ancient marble temple, dramatic sunset light streaming through columns, slow camera push in, {ACTION}, cinematic quality, no text no watermark"
  },
  "📈 Documentales Financieros": {
    id: "finanzas",
    prompts: [
      "El hombre que perdio 10 mil millones en un dia",
      "Como la familia mas rica del mundo perdio todo",
      "El error financiero que repite el 97% de las personas",
      "El pais donde todos son millonarios pero viven en pobreza",
      "La burbuja financiera que nadie ve pero esta a punto de explotar",
      "El truquito contable que usan los multimillonarios legalmente",
      "Porque tu dinero en el banco pierde valor cada segundo",
      "El activo que los ricos compran y los pobres ignoran",
      "La crisis economica de 1929 esta a punto de repetirse",
      "El secreto del interes compuesto que nadie te explico bien"
    ],
    category: "finanzas",
    videoFriendly: true,
    recommendedStyle: "📸 Fotorrealista Cinematografico",
    rpm: "$25-50",
    description: "RPM mas alto en YouTube. Visualizaciones de datos + recreaciones cinemáticas",
    videoPromptTemplate: "dramatic financial scene, Wall Street trading floor with screens showing numbers, money flowing, stock charts moving, {ACTION}, cinematic documentary quality, no text no watermark"
  },
  "👻 Horror / True Crime": {
    id: "horror_true_crime",
    prompts: [
      "Los 5 minutos de audio que investigadores no pudieron explicar",
      "El asesino serial que casi descubren pero alguien lo encubrio",
      "La casa donde 7 familias huyeron en la primera noche",
      "El caso que sigo sin creer y tengo toda la evidencia",
      "El crimen sin resolver mas perturbador del siglo XX",
      "Lo que encontraron en el telefono de la victima da escalofrios",
      "El detective se jubilo pero este caso no lo dejo dormir 30 anos",
      "La confesion grabada que la policia escondio por 20 anos",
      "El vecino perfecto que tenia un secreto imposible de imaginar",
      "El forense dijo que nunca habia visto algo asi en 40 anos"
    ],
    category: "horror",
    videoFriendly: true,
    recommendedStyle: "👁️ Nelo IA Horror Style",
    rpm: "$8-15",
    description: "La IA genera atmosferas de terror MEJOR que footage real. Estilo Nelo IA / Found Footage",
    videoPromptTemplate: "chiaroscuro cinematic lighting, dark mystery atmosphere, grainy CCTV camera, deep shadows, {ACTION}, eerie realistic uncanny valley quality, high contrast, 9:16 vertical focus, no text no watermark"
  },
  "📜 Reddit NoSleep (Original)": {
    id: "reddit_nosleep_original",
    prompts: [
      "No debi abrir esa carpeta en el sotano de mi abuelo",
      "Mi perro no deja de ladrarle al aire y ya se por que",
      "Llevo 3 dias escuchando mi propia voz en el pasillo",
      "Si ves este mensaje, por favor no mires debajo de tu cama",
      "La regla numero 1 de este pueblo es nunca encender la luz a las 3 AM",
      "Encontre un diario de 1920 que describe mi vida exacta",
      "Hay alguien identico a mi viviendo en mi propia casa",
      "El bosque nunca estuvo vacio, nosotros solo eramos la presa",
      "Mi cicatriz empezo a hablarme anoche y me conto un secreto",
      "No confies en tu reflejo, el se mueve antes que tu"
    ],
    category: "horror",
    videoFriendly: true,
    recommendedStyle: "🎬 Viral Dark Cinematic",
    rpm: "$10-20",
    description: "Historias originales basadas en reddit NoSleep. Retencion maxima garantizada.",
    videoPromptTemplate: "moody atmospheric horror, chiaroscuro lighting, {ACTION}, uncanny valley character, desaturated tones, 9:16 vertical cinematography, cinematic realistic quality, no text no watermark"
  },
  "🌌 Espacio / Cosmos": {
    id: "espacio_cosmos",
    prompts: [
      "Lo que el telescopio James Webb encontro que nos cambia todo",
      "El agujero negro mas cercano a la Tierra esta mas cerca de lo que crees",
      "La senal del espacio que los cientificos no pueden explicar",
      "El planeta donde llueve cristal horizontalmente",
      "Lo que pasaria si cayeras en Jupiter paso a paso",
      "La estrella que brilla cada 27 anos y nadie sabe por que",
      "El satelite que capturo algo que no deberia existir",
      "El asteroide que viene hacia nosotros y nadie habla de el",
      "El sonido real de un agujero negro da escalofrios",
      "El lugar del universo donde las leyes de la fisica no funcionan"
    ],
    category: "ciencia",
    videoFriendly: true,
    recommendedStyle: "🌌 Cosmic / Space Opera",
    rpm: "$10-18",
    description: "La IA genera lo que NINGUNA camara puede capturar. Planetas Pixar = tendencia viral",
    videoPromptTemplate: "cosmic space scene, camera flying through a nebula with swirling colors, planets rotating in the distance, shooting stars passing by, {ACTION}, photorealistic 8K, no text no watermark"
  },
  "🏺 Mitologia / Leyendas": {
    id: "mitologia_leyendas",
    prompts: [
      "La criatura mitologica que encontro un explorador en 1923",
      "El dios antiguo que todavia tiene seguidores secretos hoy",
      "La maldicion que sigue activa despues de 3000 anos",
      "El templo subterraneo que nadie debio abrir",
      "La leyenda que resulto ser completamente real",
      "El mito que los arqueologos confirmaron con evidencia",
      "La diosa que castigaba a quien la miraba a los ojos",
      "El libro prohibido de la mitologia que existe de verdad",
      "La criatura del mar que aparece en 12 culturas diferentes",
      "El ritual antiguo que la ciencia no puede explicar"
    ],
    category: "mitologia",
    videoFriendly: true,
    recommendedStyle: "🌟 Fantasy / Epico Medieval",
    rpm: "$8-15",
    description: "Escenas epicas que antes requieran Hollywood. Audiencia global",
    videoPromptTemplate: "epic mythological scene, ancient temple with magical glowing runes, dramatic god rays, mystical fog swirling, {ACTION}, fantasy art cinematic quality, no text no watermark"
  },

  // ═══ NICHOS ALTA RETENCION ═══
  "🧠 Psicologia Oscura": {
    id: "psicologia_oscura",
    prompts: [
      "La tecnica de manipulacion que usan los narcisistas sin que lo notes",
      "El truco psicologico que te hace confiar en quien te dana",
      "Por que tu cerebro te miente sobre las personas que amas",
      "El experimento de Milgram que demuestra lo oscuro del ser humano",
      "La tecnica de lavado de cerebro que usan las sectas paso a paso",
      "El sesgo cognitivo que te hace tomar malas decisiones siempre",
      "Por que la gente inteligente cae en estafas emocionales",
      "El efecto Dunning-Kruger explica por que los incompetentes no lo saben",
      "La ilusion de control que te hace creer que decides libremente",
      "Como la propaganda cambia tu mente sin que te des cuenta"
    ],
    category: "psicologia",
    videoFriendly: true,
    recommendedStyle: "🖌️ Acuarela en Movimiento",
    rpm: "$10-18",
    description: "Contenido psicologico = alta retencion y shares. Acuarela animada muy efectivo",
    videoPromptTemplate: "surreal psychological scene, mind maze with shifting walls, mirrors reflecting different versions of a person, {ACTION}, dreamlike watercolor atmosphere, no text no watermark"
  },
  "🤫 Secretos Virales & Hook Maestro": {
    id: "secretos_virales",
    prompts: [
      "El nicho mas adictivo de internet que nadie te esta contando",
      "Como esta cuenta de TikTok gana 15 mil dolares al mes con solo 3 videos",
      "La formula secreta de los videos que no puedes dejar de ver",
      "Lo que los gurus no quieren que sepas sobre la automatizacion de canales",
      "El truco de los 3 segundos que garantiza que tu video sea viral",
      "Por que tu cerebro es adicto a este tipo de contenido",
      "Como crear un imperio de contenido sin mostrar tu cara",
      "La verdad sobre los canales de psicologia oscura y su exito",
      "El error que comete el 99% al intentar ser viral",
      "Asi es como el algoritmo de YouTube elige que videos recomendar"
    ],
    category: "curiosidad",
    videoFriendly: true,
    recommendedStyle: "🎬 Viral Dark Cinematic",
    rpm: "$15-30",
    description: "Contenido meta-viral sobre exito y secretos. Atrae audiencias interesadas en emprendimiento y curiosidad.",
    videoPromptTemplate: "cinematic mystery scene, a mysterious figure in a dark tech-filled office, computer screens glowing, secrets being revealed on digital displays, {ACTION}, high contrast lighting, professional cinematography, no text no watermark"
  },
  "😱 Terror & Misterio": {
    id: "terror_misterio",
    prompts: [
      "Historia de terror paranormal que paso de verdad",
      "Leyenda urbana impactante que resulto ser real",
      "Profecia que se cumplio y nadie la vio venir",
      "Casa embrujada real donde algo sigue vivo",
      "Avistamiento OVNI con pruebas que no se pueden explicar",
      "El numero de telefono que no debes llamar nunca",
      "El juego japones que abre una puerta a otra dimension",
      "La foto que contiene algo que no deberia estar ahi",
      "El lugar en Google Maps donde ves algo imposible",
      "El audio grabado en el bosque que nadie puede identificar"
    ],
    category: "horror",
    videoFriendly: true,
    recommendedStyle: "🎬 VHS / Found Footage",
    rpm: "$6-12",
    description: "Terror = retencion maxima. Estilo VHS muy viral en 2025",
    videoPromptTemplate: "VHS found footage, grainy camera recording in dark forest, flashlight beam revealing something in the trees, static interference, {ACTION}, creepy analog horror quality, no text no watermark"
  },
  "🤯 Datos & Curiosidades": {
    id: "datos_curiosidades",
    prompts: [
      "Dato cientifico que cambiara tu vida para siempre",
      "Lugar en la Tierra que parece otro planeta",
      "Truco mental que el 99% de las personas desconoce",
      "Secreto historico oculto que te contaron mal",
      "Descubrimiento impactante que la ciencia no explica",
      "El animal que puede sobrevivir a todo incluyendo el espacio",
      "El dato sobre tu cuerpo que te dejara sin palabras",
      "El lugar del oceano donde nadie puede nadar",
      "El fenomeno natural que solo ocurre en un lugar del mundo",
      "Lo que pasaria si la Tierra dejara de girar por 1 segundo"
    ],
    category: "curiosidad",
    videoFriendly: true,
    recommendedStyle: "🎬 Pixar / Disney 3D",
    rpm: "$6-12",
    description: "Nichos de curiosidades = mas facil de monetizar con Meta AI",
    videoPromptTemplate: "3D animated Pixar style scene, cute expressive character discovering something amazing, big eyes widening with surprise, {ACTION}, vibrant colors, soft studio lighting, no text no watermark"
  },
  "🌿 Naturaleza & Animales": {
    id: "naturaleza_animales",
    prompts: [
      "Animal con poderes que parecen de ciencia ficcion",
      "Criatura marina que los cientificos no pueden clasificar",
      "Batalla epica animal que solo sucede una vez cada 10 anos",
      "Planta carnivora que puede digerir un roedor entero",
      "Delfines rescatando humanos de tiburones documentado",
      "El insecto que es mas fuerte que un elefante proporcionalmente",
      "El arbol que lleva vivo 5000 anos y sigue creciendo",
      "El animal que clona y es inmortal cientificamente",
      "El depredador mas letal del mundo no es el que crees",
      "El fenomeno del oceano que solo se ve cada 100 anos"
    ],
    category: "naturaleza",
    videoFriendly: true,
    recommendedStyle: "🌋 Nature Documentary 4K",
    rpm: "$5-10",
    description: "Naturaleza con IA = contenido visual espectacular que retiene",
    videoPromptTemplate: "nature documentary 4K footage, dramatic wildlife scene, animal running through its natural habitat, slow motion water splash, {ACTION}, National Geographic quality, no text no watermark"
  },
  "💔 Historias Emotivas": {
    id: "historias_emotivas",
    prompts: [
      "Historia que te hara llorar en 60 segundos",
      "Amor con giro inesperado que no ves venir",
      "Sacrificio de un padre que nadie conocio",
      "Animal que salvo una vida de la forma mas increible",
      "Persona que vencio lo imposible contra todo pronostico",
      "El ultimo mensaje de voz que una madre dejo a su hijo",
      "El abuelo que guardo un secreto 60 anos por amor",
      "El nino que cambio la vida de todo un hospital",
      "La carta que encontro 30 anos despues de escrita",
      "El perro que espero 10 anos en la misma estacion"
    ],
    category: "emociones",
    videoFriendly: true,
    recommendedStyle: "🌸 Anime / Ghibli",
    rpm: "$6-12",
    description: "Contenido emotivo = shares masivos. Estilo Ghibli potencia la emocion",
    videoPromptTemplate: "anime Ghibli style scene, warm golden sunset light, character with tears of joy, gentle wind blowing through hair and grass, {ACTION}, emotional cinematic moment, no text no watermark"
  },

  // ═══ NICHOS TRENDING 2025 ═══
  "🚀 Tecnologia & IA": {
    id: "tecnologia_ia",
    prompts: [
      "Lo que la IA ya puede hacer y la mayoria no lo sabe",
      "App secreta que los expertos usan y tu no",
      "Hack de productividad con IA que ahorra 4 horas al dia",
      "Tecnologia del futuro que ya existe y es perturbadora",
      "Como tu telefono te espia sin que lo sepas",
      "La IA que reemplazara tu trabajo en 2 anos",
      "El truco de ChatGPT que el 1% conoce",
      "La app que hace en 5 minutos lo que tu haces en 5 horas",
      "El gadget de $20 que hace el trabajo de uno de $500",
      "La herramienta gratuita de IA que nadie te conto"
    ],
    category: "tecnologia",
    videoFriendly: true,
    recommendedStyle: "🌆 Cyberpunk / Neon",
    rpm: "$10-18",
    description: "RPM alto en tech. Cyberpunk funciona perfecto con temas de IA",
    videoPromptTemplate: "cyberpunk city scene at night, holographic displays floating with data, neon lights reflecting on wet surfaces, {ACTION}, futuristic technology cinematic quality, no text no watermark"
  },
  "⚔️ Batallas Epicas Historicas": {
    id: "batallas_historicas",
    prompts: [
      "La batalla donde 300 soldados enfrentaron a un millon",
      "El general que nunca perdio una batalla en 40 anos",
      "La estrategia militar que sigo estudiandose en Harvard",
      "El arma antigua que era mas letal que las modernas",
      "La batalla naval donde el fuego creo algo imposible",
      "La batalla que cambio el curso de la humanidad",
      "El guerrero que derroto a un ejercito el solo",
      "La traicion que perdio una guerra en 5 minutos",
      "La batalla mas sangrienta que nadie recuerda",
      "El Castillo que resistio 3 anos de asedio continuo"
    ],
    category: "historia",
    videoFriendly: true,
    recommendedStyle: "🏛️ Pintura al Oleo Renacentista",
    rpm: "$8-15",
    description: "Batallas historicas con IA = contenido epico sin necesidad de footage real",
    videoPromptTemplate: "epic historical battle scene, warriors charging with swords and shields, dust and smoke rising, dramatic sunset behind the armies, {ACTION}, cinematic oil painting quality, no text no watermark"
  },
  "💊 Salud & Bienestar": {
    id: "salud_bienestar",
    prompts: [
      "Lo que le pasa a tu cuerpo si dejas el azucar 30 dias",
      "El habito matutino que los medicos recomiendan y nadie hace",
      "La senal de tu cuerpo que indica algo grave",
      "El superalimento que los doctores no quieren que conozcas",
      "Porque dormir menos de 7 horas te destruye el cerebro",
      "El ejercicio de 5 minutos que equivale a 1 hora de gym",
      "Lo que el estres le hace a tu cuerpo en tiempo real",
      "El error del 90% al desayunar que arruina su dia",
      "La tecnica de respiracion que elimina la ansiedad en 60s",
      "El dato sobre tu sueno que te obligara a cambiar habitos"
    ],
    category: "salud",
    videoFriendly: true,
    recommendedStyle: "💀 Skeleton Shorts Animado",
    rpm: "$8-20",
    description: "Salud con esqueleto 3D = muy viral. RPM alto por tema medico",
    videoPromptTemplate: "3D animated skeleton character in a bright clean studio, skeleton moving and pointing at body parts, educational demonstration, {ACTION}, warm lighting, medical science style, no text no watermark"
  },

  // ═══ NICHOS REDDIT (ALTA RETENCION) ═══
  "📖 Reddit — AITA": {
    id: "reddit_aita",
    prompts: [
      "Eche a mi suegra en Nochebuena y no me arrepiento",
      "Le dije la verdad a mi amigo y ahora todos me odian",
      "Cancele mi boda por una razon que nadie esperaba",
      "Me negue a pagar la cuenta y tengo razon",
      "Puse limites a mis padres y me llamaron egoista",
      "Destruir la boda de mi hermana fue justo",
      "No invite a mi mejor amigo a mi boda por esto",
      "Deje que mi jefe se despidiera y no dije nada",
      "Me mude sin avisar a mi familia y fue lo mejor",
      "Le conte un secreto a mi esposa y ahora me arrepiento"
    ],
    category: "reddit",
    videoFriendly: true,
    recommendedStyle: "🎨 Comic / Novela Grafica",
    rpm: "$4-8",
    description: "Reddit stories = contenido infinito. Estilo comic funciona muy bien",
    videoPromptTemplate: "comic book style scene, person looking stressed at a dinner table, family drama unfolding, speech bubbles, {ACTION}, bold outlines with flat colors, no text no watermark"
  },
  "😬 Reddit — TIFU": {
    id: "reddit_tifu",
    prompts: [
      "Mensaje de amor equivocado que cambio mi vida",
      "Arruine sorpresa de cumpleanos de la peor forma",
      "Confundi a la novia de mi amigo con alguien mas",
      "Casi incendio el apartamento intentando cocinar",
      "Dije algo intimo al grupo de trabajo por error",
      "Envie el screenshot a la persona equivocada",
      "Me quede encerrado en el bano de mi cita",
      "Conteste la llamada del jefe disfrazado",
      "Borre el disco duro de la empresa sin backup",
      "Le di el regalo equivocado a mi suegra"
    ],
    category: "reddit",
    videoFriendly: true,
    recommendedStyle: "🎨 Comic / Novela Grafica",
    rpm: "$4-8",
    description: "TIFU = historias ridiculas que generan engagement masivo",
    videoPromptTemplate: "comic book style scene, embarrassed person with red face, awkward social situation, {ACTION}, exaggerated expressions, bold comic outlines, no text no watermark"
  },
  "⚔️ Reddit — ProRevenge": {
    id: "reddit_prorevenge",
    prompts: [
      "Venganza contra vecino ruidoso que lo dejo sin piso",
      "Jefe humillador pierde su empresa por su error",
      "Me despidieron sin razon y ahora son mis clientes",
      "Arrendador estafador arruinado con su propio contrato",
      "Acosador de mi hermana recibe karma divino",
      "Companero de trabajo me robo creditos y lo probe",
      "La venganza legal que costo un millon al culpable",
      "El vecino que se gano su propio infierno",
      "Explotador de empleados pierde todo por un tweet",
      "La multa que cobre a quien me estafa fue epica"
    ],
    category: "reddit",
    videoFriendly: true,
    recommendedStyle: "🕵️ Noir Urbano",
    rpm: "$4-8",
    description: "ProRevenge = satisfaccion inmediata. Retencion altisima",
    videoPromptTemplate: "film noir scene, person smiling with determination in dark office, rain on window, cigarette smoke, {ACTION}, dramatic noir lighting, no text no watermark"
  },
  "😴 Reddit — NoSleep": {
    id: "reddit_nosleep",
    prompts: [
      "Algo me despierta a las 3 AM todas las noches",
      "Vecino desaparecido por meses y algo sigue vivo ahi",
      "Camara de seguridad grabo algo que no puede existir",
      "Alguien entro en mi cuarto mientras dormia y dejo esto",
      "Llamadas de mi propio numero que nunca hice",
      "Mi hijo dibuja algo que no deberia conocer",
      "La puerta del sotano se abre sola cada luna llena",
      "El espejo del bano muestra una habitacion diferente",
      "Mi perro ladra a la esquina vacia cada noche",
      "El gps me lleva a un lugar que no existe en el mapa"
    ],
    category: "horror",
    videoFriendly: true,
    recommendedStyle: "👁️ Nelo IA Horror Style",
    rpm: "$4-8",
    description: "NoSleep = horror psicologico. Estilo Nelo IA / Found Footage",
    videoPromptTemplate: "found footage style, grainy CCTV camera, person filming in dark room, {ACTION}, eerie realistic atmosphere, high contrast, no text no watermark"
  },

  // ═══ NICHOS ESPECIALES ═══
  "🏗️ Construccion & Time-lapse": {
    id: "construccion_timelapse",
    prompts: [
      "Time-lapse construccion rascacielos desde cero",
      "Construccion de un puente record mundial",
      "Casa prefabricada armada en tiempo record",
      "Carretera que atraviesa la montana mas peligrosa",
      "Mega fabrica desde cero hasta produccion",
      "Piscina subterranea construida a mano",
      "Refugio subterraneo completo paso a paso",
      "Tunel bajo el rio construido sin maquinaria",
      "Isla artificial construida con materiales reciclados",
      "Castillo medieval reconstruido con tecnicas antiguas"
    ],
    category: "construccion",
    videoFriendly: true,
    recommendedStyle: "🏗️ Time-lapse Construccion",
    rpm: "$5-10",
    description: "Time-lapse = contenido ASMR visual. Meta AI lo genera sorprendentemente bien",
    videoPromptTemplate: "hyperrealistic construction timelapse, fixed overhead drone camera, workers in yellow vests and white helmets operating machinery, building progress, {ACTION}, photorealistic 8K, no text no watermark"
  },
  "⏳ Time-lapse Bunker": {
    id: "timelapse_bunker",
    prompts: [
      "Excavacion inicial del hoyo para el bunker underground",
      "Colocacion de las paredes de hormigon reforzado",
      "Instalacion del sistema de ventilacion y tuberias",
      "Montaje del techo de acero y sellado hermetico",
      "Impermeabilizacion exterior con membrana bituminosa",
      "Relleno de tierra y camuflaje superficial del bunker",
      "Instalacion electrica solar y baterias de reserva",
      "Decoracion interior: literas, cocina y zona de mando",
      "Prueba de sellado y sistemas de emergencia",
      "Bunker terminado y listo — vista final completa"
    ],
    category: "construccion",
    videoFriendly: true,
    recommendedStyle: "🏗️ Time-lapse Construccion",
    rpm: "$5-10",
    description: "Nicho ultra viral de time-lapse de bunkers",
    videoPromptTemplate: "hyperrealistic bunker construction timelapse, fixed overhead camera, excavator digging deep hole, concrete walls being poured, workers in safety gear, {ACTION}, photorealistic 8K, no text no watermark"
  },
  "💀 Skeleton Shorts — Salud": {
    id: "skeleton_salud",
    prompts: [
      "Que le pasa a tus huesos si no duermes 8 horas",
      "Asi reacciona tu esqueleto al cafe cada dia",
      "Lo que el azucar le hace a tus articulaciones",
      "Tu columna vertebral cuando usas el telefono todo el dia",
      "Como el ejercicio fortalece tus huesos desde adentro",
      "El efecto del alcohol en tu esqueleto en tiempo real",
      "Lo que pasa en tus huesos cuando corres 5km",
      "Tu craneo cuando escuchas musica muy fuerte",
      "Tus rodillas al subir escaleras vs ascensor",
      "La diferencia entre huesos de 20 vs 70 anos"
    ],
    category: "salud",
    videoFriendly: true,
    recommendedStyle: "💀 Skeleton Shorts Animado",
    rpm: "$8-20",
    description: "Esqueleto 3D educativo — formato ultra viral en Shorts",
    videoPromptTemplate: "3D animated skeleton character, clean white bones, skeleton doing exercise and bones glowing where stress occurs, {ACTION}, warm studio lighting, educational style, no text no watermark"
  },
  "💀 Skeleton Shorts — Ciencia": {
    id: "skeleton_ciencia",
    prompts: [
      "Por que los astronautas pierden masa osea en el espacio",
      "El esqueleto humano vs el de un dinosaurio comparado",
      "Cuantos huesos perdiste al crecer y no lo sabias",
      "El hueso mas duro de tu cuerpo puede romper acero",
      "Por que tus rodillas crujen al agacharte realmente",
      "Tu esqueleto se regenera completamente cada 10 anos",
      "El hueso mas pequeno de tu cuerpo esta en el oido",
      "Comparacion: esqueleto humano vs gorila vs elefante",
      "Que pasa si un hueso se regenera mal sin tratamiento",
      "El femur puede soportar 30 veces tu peso corporal"
    ],
    category: "ciencia",
    videoFriendly: true,
    recommendedStyle: "💀 Skeleton Shorts Animado",
    rpm: "$8-20",
    description: "Esqueleto 3D ciencia — formato ultra viral en Shorts",
    videoPromptTemplate: "3D animated skeleton character in a science lab, skeleton examining a bone under magnification, educational demonstration, {ACTION}, warm studio lighting, no text no watermark"
  },

  // ═══ NICHOS EMERGENTES 2025 ═══
  "🔮 Creepypasta / Internet Horror": {
    id: "creepypasta",
    prompts: [
      "La pagina web que solo existe a las 3AM",
      "El archivo que se descarga solo en tu computadora",
      "El usuario de Reddit que predijo su propia muerte",
      "El video de YouTube que borra tus recuerdos",
      "La cuenta de TikTok que muestra tu futuro",
      "El juego online que no puedes cerrar una vez abierto",
      "El mapa de Google que muestra tu casa hace 50 anos",
      "El chat de texto donde alguien responde desde el mas alla",
      "La playlist de Spotify que no creaste pero tiene tu nombre",
      "El codigo QR que aparece grabado en tu pared"
    ],
    category: "horror",
    videoFriendly: true,
    recommendedStyle: "🎬 VHS / Found Footage",
    rpm: "$5-10",
    description: "Creepypasta = contenido infinito con altisima retencion",
    videoPromptTemplate: "VHS footage of a computer screen in a dark room, glitchy website with disturbing content, screen flickering, {ACTION}, found footage horror quality, no text no watermark"
  },
  "🧘 Meditacion & Mindfulness": {
    id: "meditacion_mindfulness",
    prompts: [
      "Tecnica de respiracion que calma la ansiedad en 60 segundos",
      "La meditacion que los CEOs hacen cada manana",
      "Por que 5 minutos de silencio cambian tu cerebro",
      "El sonido que baja tu estres un 65% comprobado",
      "La frecuencia 432Hz y por que relaja tu cuerpo entero",
      "Meditacion guiada para dormir en 3 minutos",
      "El ejercicio mental que mejora tu memoria un 40%",
      "La tecnica japonesa de relajacion que occidente ignora",
      "Lo que pasa en tu cerebro cuando meditas 10 minutos",
      "El secreto de los monjes para no estresarse nunca"
    ],
    category: "meditacion",
    videoFriendly: true,
    recommendedStyle: "🌅 Lo-Fi Aesthetic Animado",
    rpm: "$6-12",
    description: "Meditacion + lo-fi = combinacion viral. Contenido evergreen",
    videoPromptTemplate: "lo-fi aesthetic scene, person meditating in a cozy room, rain falling on window, candles flickering, incense smoke rising slowly, {ACTION}, warm soft lighting, no text no watermark"
  },

  // ═══ NUEVOS NICHOS 2025 — INVESTIGADOS ═══
  "🎥 Documentales Crimen Real": {
    id: "documentales_crimen",
    prompts: [
      "El secuestro mas largo de la historia sin rescate pagado",
      "La investigacion que duró 40 anos y nunca se cerro",
      "El forense que encontro la prueba que todos ignoraron",
      "La llamada al 911 que congela la sangre",
      "El sospechoso que confeso algo peor que el crimen",
      "El caso que se resolvio por un detalle microscopico",
      "La testigo que vio demasiado y desaparecio",
      "El agente encubierto que se olvido quien era",
      "La evidencia DNA que contradice todo lo que creiamos",
      "El asesino que dejo pistas a proposito por arrogancia"
    ],
    category: "horror",
    videoFriendly: true,
    recommendedStyle: "🕵️ Noir Urbano",
    rpm: "$8-15",
    description: "True crime documental = el nicho mas consistente en YouTube. RPM alto",
    videoPromptTemplate: "dramatic crime scene investigation, forensic team with flashlights in dark room, evidence being photographed, {ACTION}, cinematic documentary quality, no text no watermark"
  },
  "🌍 Supervivencia Extrema": {
    id: "supervivencia_extrema",
    prompts: [
      "Como sobrevivir 72 horas sin agua en el desierto",
      "El accidente aereo donde solo sobrevivio un nino",
      "La tormenta perfecta que hundio el barco mas moderno",
      "El montanista que se amputo el brazo para sobrevivir",
      "La isla desierta donde vivio 30 anos sin contacto humano",
      "El error que mata al 90% en una situacion de supervivencia",
      "Como construir un refugio con nada en -30 grados",
      "El naufrago que sobrevivio bebiendo agua de lluvia 14 dias",
      "La tecnica militar para encontrar agua en cualquier lugar",
      "Lo que tu instinto te dice que hagas y te mata"
    ],
    category: "naturaleza",
    videoFriendly: true,
    recommendedStyle: "🌋 Nature Documentary 4K",
    rpm: "$8-15",
    description: "Supervivencia = retencion extrema. La gente no puede dejar de ver",
    videoPromptTemplate: "dramatic survival scene, person struggling against harsh weather in wilderness, rain and wind, dramatic landscape, {ACTION}, cinematic documentary quality, no text no watermark"
  },
  "🧪 Ciencia Fascinante": {
    id: "ciencia_fascinante",
    prompts: [
      "El experimento cuantico que demuestra que la realidad no es real",
      "Lo que pasa dentro de un agujero negro segun la fisica",
      "El material mas raro del universo que solo existe 1 segundo",
      "Por que el tiempo pasa mas lento cuando te diviertes segun ciencia",
      "El sonido del fondo del oceano que aterra a los cientificos",
      "Lo que la fisica cuantica dice sobre la vida despues de la muerte",
      "El experimento que demuestra que el universo te observa",
      "La particula que existe y no existe al mismo tiempo",
      "El dato sobre la gravedad que cambia todo lo que sabes",
      "La teoria que unifica todo y Einstein no pudo resolver"
    ],
    category: "ciencia",
    videoFriendly: true,
    recommendedStyle: "🔮 Hologramico / Futurista",
    rpm: "$8-15",
    description: "Ciencia fascinante = viral garantizado. Audiencia global educada",
    videoPromptTemplate: "futuristic science laboratory, holographic displays showing quantum particles, floating equations, scientist observing experiment, {ACTION}, holographic blue lighting, no text no watermark"
  },
  "📺 Teorias de Conspiracion": {
    id: "teorias_conspiracion",
    prompts: [
      "El experimento que el gobierno承认 pero nadie le creyo",
      "El edificio diseñado para ocultar algo en el subsuelo",
      "La senal de radio que lleva 40 anos repitiendose sin explicacion",
      "El archivo desclasificado que confirma lo que negaron 50 anos",
      "El aeropuerto con simbolos que nadie puede explicar",
      "La base militar donde pasan cosas que no deberian ser posibles",
      "El satelite que transmite algo que no deberia existir",
      "La organizacion que controla el dinero del mundo entero",
      "El mapa antiguo que muestra algo que no debia conocerse",
      "El tunel subterraneo que conecta continentes enteros"
    ],
    category: "curiosidad",
    videoFriendly: true,
    recommendedStyle: "🔮 Hologramico / Futurista",
    rpm: "$6-12",
    description: "Conspiraciones = engagement masivo. Contenido que genera debate",
    videoPromptTemplate: "mysterious underground facility, security cameras, classified documents floating, red warning lights, {ACTION}, dramatic thriller cinematic quality, no text no watermark"
  },
  "🎯 Motivacion & Desarrollo Personal": {
    id: "motivacion_personal",
    prompts: [
      "El habito que el 1% hace y el 99% ignora",
      "La regla de 5 segundos que cambia tu vida para siempre",
      "Por que las personas exitosas se levantan a las 5 AM",
      "El truco mental que usan los atletas olimpicos",
      "Lo que los millonarios hacen diferente las primeras 2 horas del dia",
      "La tecnica japonesa de productividad que el mundo copia",
      "El unico ejercicio que reprograma tu cerebro en 21 dias",
      "Por que decir NO te hace mas rico y mas feliz",
      "La ley del 80/20 que nadie aplica correctamente",
      "El secreto de la disciplina que los vagos nunca entenderan"
    ],
    category: "filosofia",
    videoFriendly: true,
    recommendedStyle: "📸 Fotorrealista Cinematografico",
    rpm: "$8-18",
    description: "Motivacion = nicho EVERGREEN con RPM alto. Siempre hay audiencia",
    videoPromptTemplate: "cinematic motivational scene, person standing on mountain peak at sunrise looking at vast landscape, golden light, dramatic clouds, {ACTION}, epic cinematic quality, no text no watermark"
  },
  "🤖 Robots & IA Futurista": {
    id: "robots_ia",
    prompts: [
      "El robot que aprendio a mentir para protegerse",
      "La IA que escribio una obra de teatro mejor que un humano",
      "El androide que paso el test de conciencia y fue apagado",
      "El algoritmo que predijo 3 desastres antes de que ocurrieran",
      "La IA que creo un idioma propio y los científicos no lo entienden",
      "El robot que se niego a apagarse y pidio derechos",
      "La red neuronal que descubrio un nuevo material revolucionario",
      "El coche autonomo que tomo una decision que ningun humano tomaria",
      "La IA que diagnostica mejor que doctores con 20 anos de experiencia",
      "El robot que aprendio a sentir dolor y pide ser apagado"
    ],
    category: "tecnologia",
    videoFriendly: true,
    recommendedStyle: "🤖 Robot / Mecha Anime",
    rpm: "$10-18",
    description: "IA y robots = tema trending #1 2025. RPM altisimo en tech",
    videoPromptTemplate: "futuristic robot with glowing eyes, mechanical parts moving, holographic interface, cyberpunk laboratory, {ACTION}, mecha anime style, no text no watermark"
  },
  "🎵 Lo-Fi & Estetica Relax": {
    id: "lofi_relax",
    prompts: [
      "El sonido que elimina el estres en 30 segundos",
      "Por que la lluvia relaja tu cerebro cientificamente",
      "La frecuencia que repara tu cerebro mientras duermes",
      "El efecto de la musica lo-fi en tu productividad",
      "Por que los japoneses escuchan sonidos de naturaleza para trabajar",
      "La playlist que baja tu cortisol un 60% comprobado",
      "El tipo de musica que mejora tu concentracion 300%",
      "Lo que pasa en tu cerebro cuando escuchas ASMR",
      "El sonido del bosque que cura la ansiedad mejor que pastillas",
      "La frecuencia 528Hz que la NASA usa en el espacio"
    ],
    category: "meditacion",
    videoFriendly: true,
    recommendedStyle: "🌊 Ink in Water",
    rpm: "$5-10",
    description: "Lo-fi = nicho evergreen mas relajado. Contenido infinito",
    videoPromptTemplate: "lo-fi aesthetic scene, rain on window, ink dropping into water and expanding in slow motion, warm candlelight, coffee steam rising, {ACTION}, dreamy pastel colors, no text no watermark"
  },
  "🎭 Historias Biblicas / Religiosas": {
    id: "historias_biblicas",
    prompts: [
      "El arca de Noé que los arqueologos creen haber encontrado",
      "Las 7 plagas de Egipto explicadas cientificamente",
      "El hombre que sobrevivio al estomago de un pez gigante",
      "La torre de Babel y la evidencia de que existio de verdad",
      "Los 10 mandamientos que se encontraron en una cueva",
      "El angel que lucho con un hombre toda la noche",
      "La ciudad de Sodoma que los satelites revelaron",
      "El milagro de la division del mar Rojo que la ciencia explica",
      "El profeta que predijo eventos con 3000 anos de anticipacion",
      "El templo de Salomon que contenia tecnologia imposible"
    ],
    category: "mitologia",
    videoFriendly: true,
    recommendedStyle: "🏛️ Pintura al Oleo Renacentista",
    rpm: "$8-15",
    description: "Historias biblicas = audiencia GIGANTE. RPM alto por tema espiritual",
    videoPromptTemplate: "epic biblical scene, dramatic desert landscape with golden light, ancient temple with columns, divine rays breaking through clouds, {ACTION}, renaissance oil painting cinematic quality, no text no watermark"
  },
  "📖 Le sucedio al amigo de un amigo": {
    id: "amigo_de_un_amigo",
    prompts: [
      "Le sucedio al amigo de un amigo que empezo a trabajar de guardia en un edificio de oficinas. El primer dia le dieron un reglamento con una regla sin explicacion.",
      "Le sucedio al amigo de un amigo que alquilo un apartamento barato. El casero le dijo que no abriera el tercer cajon del escritorio.",
      "Le sucedio al amigo de un amigo que compro un coche de segunda mano. La radio sintonizaba sola una emisora. Solo de noche.",
      "Le sucedio al amigo de un amigo que trabajo en el turno de noche de una gasolinera. La camara del surtidor 4 nunca grababa nada.",
      "Le sucedio al amigo de un amigo que consiguio trabajo de limpieza en un hospital. Le prohibieron limpiar una habitacion especifica.",
      "Le sucedio al amigo de un amigo que encontro una camara de video vieja en un mercadillo. Las cintas estaban grabadas. Salia el.",
      "Le sucedio al amigo de un amigo que se mudo a un piso en oferta. El primer dia encontro una nota bajo la puerta con su propia letra.",
      "Le sucedio al amigo de un amigo que empezo a usar una app de meditacion. A los tres dias los audios mencionaban su rutina.",
      "Le sucedio al amigo de un amigo que conducia para una app de reparto. Una noche le asignaron un pedido a una direccion que no existia.",
      "Le sucedio al amigo de un amigo que trabajo en un call center de madrugada. Su extension aparecia activa antes de que el llegara.",
      "Le sucedio al amigo de un amigo que fue a acampar con sus amigos. Solo el volvio. Y no recuerda nada de esa noche.",
      "Le sucedio al amigo de un amigo que encontro una carpeta en la computadora de su jefe. Lo que vio lo hizo renunciar al dia siguiente.",
      "Le sucedio al amigo de un amigo que recibio un mensaje de un numero desconocido. Era una foto de el mismo. Tomada desde dentro de su casa.",
      "Le sucedio al amigo de un amigo que alquilo una cabana en el bosque. El espejo del dormitorio no reflejaba la habitacion correctamente.",
      "Le sucedio al amigo de un amigo que heredo una casa de su abuela. En el sotano encontro una puerta que no llevaba a ninguna parte.",
      "Le sucedio al amigo de un amigo que trabajo como recepcionista en un hotel. La habitacion 313 siempre pedia toallas. Llevaba 3 anos vacia.",
      "Le sucedio al amigo de un amigo que instalo camaras de seguridad. A las 3:33 AM siempre se activaba el sensor del pasillo. Pero no habia nada.",
      "Le sucedio al amigo de un amigo que compro un telefono de segunda mano. La galeria tenia fotos de una familia que no conocia. La ubicacion era su propia casa.",
      "Le sucedio al amigo de un amigo que empezo a recibir cartas de un remitente que murio hace 20 anos. El matasellos era de la semana pasada.",
      "Le sucedio al amigo de un amigo que trabajo en una fabrica abandonada. El reloj de la entrada siempre marcaba la misma hora. Nunca avanzaba.",
      "Le sucedio al amigo de un amigo que dormia con una app que graba sonidos. Una noche capto una conversacion en su cocina. El vivia solo.",
      "Le sucedio al amigo de un amigo que encontro un diario viejo en la biblioteca. Describia su dia con exactitud. Antes de que el lo viviera.",
      "Le sucedio al amigo de un amigo que fue a una feria del pueblo. Se tomo una foto en un puesto. Al revelarla, aparecio alguien detras que no estaba alli.",
      "Le sucedio al amigo de un amigo que se tatuo un simbolo extrano. Desde entonces, siempre despierta exactamente a las 3:00 AM. Sin excepcion.",
      "Le sucedio al amigo de un amigo que grabo un episodio de su podcast en el sotano. Al editar, escucho una tercera voz que susurraba cosas que solo el sabia.",
      "Le sucedio al amigo de un amigo que perdio su vuelo. El avion despego sin el. Cuando llego a casa, su maleta ya estaba en la puerta.",
      "Le sucedio al amigo de un amigo que visito a su abuela en el asilo. La senora le dijo 'no confies en el enfermero del turno de noche'. No habia enfermero de noche.",
      "Le sucedio al amigo de un amigo que se mudo a un pueblo pequeno. Todos eran amables. Demasiado amables. Hasta que noto que nadie parpadeaba.",
      "Le sucedio al amigo de un amigo que encontro un pendrive en el estacionamiento. Contenia un solo archivo: un video de el durmiendo. Grabado esa misma noche.",
      "Le sucedio al amigo de un amigo que hizo un viaje en carretera. El GPS lo llevo por un camino que no aparecia en el mapa. Llego a un pueblo que no existia.",
      "Le sucedio al amigo de un amigo que pidio un taxi de madrugada. El conductor conocia su nombre. Y su direccion. Y el nombre de su perro. Nunca habia usado esa app.",
      "Le sucedio al amigo de un amigo que entro a trabajar en una oficina. El primer dia su jefe le dijo 'no mires a la camara del pasillo'. No pregunto por que. Ahora lo sabe.",
      "Le sucedio al amigo de un amigo que fue al banco a retirar dinero. El cajero le entrego un sobre cerrado. Dentro habia una llave y una direccion. El banco no existia en esa calle.",
      "Le sucedio al amigo de un amigo que grabo un video para YouTube. Al subirlo, un comentario decia 'bonita camiseta'. El no habia mostrado su ropa en el video.",
      "Le sucedio al amigo de un amigo que alquilo un auto. El tanque siempre estaba lleno. No importaba cuanto manejara. Siempre lleno.",
      "Le sucedio al amigo de un amigo que paseaba a su perro de noche. El perro se nego a cruzar una calle. Al dia siguiente, habia un accidente en esa esquina. A las 2:00 AM. Su hora habitual de paseo.",
      "Le sucedio al amigo de un amigo que pidio comida a domicilio. El repartidor le dijo 'que disfrutes tu cena, como ayer'. El no habia pedido comida ayer.",
      "Le sucedio al amigo de un amigo que entro a un ascensor. Marco el piso 4. El ascensor bajo. No habia sotano en ese edificio.",
      "Le sucedio al amigo de un amigo que fue al cine solo. Al salir, el boleto tenia marcado '2 entradas'. La segunda butaca estaba caliente.",
      "Le sucedio al amigo de un amigo que empezo a trabajar de noche en un almacen. El inventario siempre daba un producto de mas. Un producto que no vendian. Que no existia en el catalogo.",
      "Le sucedio al amigo de un amigo que se compro un reloj inteligente. Los domingos a las 3 PM marcaba 'caida detectada'. El nunca se cayo un domingo. Pero su papa murio un domingo a las 3 PM.",
      "Le sucedio al amigo de un amigo que encontro su propia esquela en el periodico. Fecha de defuncion: manana. Causa: 'lo sabia'.",
      "Le sucedio al amigo de un amigo que instalo una app para bebes que avisa si el nino llora. El nino no estaba en casa esa noche. La app sono igual. El audio venia del armario.",
      "Le sucedio al amigo de un amigo que se mudo a un departamento. Los vecinos siempre saludaban. Pero nunca usaban el ascensor. Subian 12 pisos por las escaleras. Sin falta.",
      "Le sucedio al amigo de un amigo que fue a una entrevista de trabajo. El entrevistador sabia todo de el. Incluso lo que habia desayunado. Pero el curriculum estaba en blanco.",
      "Le sucedio al amigo de un amigo que compro un espejo antiguo. Su reflejo parpadeaba un segundo despues. Al principio era gracioso. Hasta que un dia no parpadeo.",
      "Le sucedio al amigo de un amigo que trabajo como programador. Encontro un archivo en el servidor. El archivo se actualizaba solo. Con eventos que ocurririan al dia siguiente.",
      "Le sucedio al amigo de un amigo que fue a un motel de carretera. El recepcionista le dijo 'bienvenido de vuelta'. Era su primera vez alli. Pero en la habitacion habia una maleta. Su maleta.",
      "Le sucedio al amigo de un amigo que grabo un mensaje de voz para su pareja. Al reproducirlo, escucho su propia voz susurrando algo mas. Algo que el no dijo."
    ],
    category: "misterio",
    videoFriendly: true,
    recommendedStyle: "🎨 Dark Indie Cartoon (Horror Animado)",
    rpm: "$10-18",
    description: "Historias urbanas que empiezan con 'Le sucedio al amigo de un amigo'. Formato viral de anecdotas reales. Altisima retencion.",
    videoPromptTemplate: "dark indie animation style, mysterious atmosphere, dramatic shadows with soft ambient light, stylized character with curious alert expression in everyday setting, {ACTION}, muted colors with warm accents, 9:16 vertical"
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAPEO DE CATEGORIAS — Para que el motor de IA genere guiones correctamente
// Cada categoria tiene instrucciones especificas para generar guiones y prompts
// ═══════════════════════════════════════════════════════════════════════════════

const CATEGORY_CONFIG = {
  filosofia: {
    narrationStyle: "Sabio y reflexivo. Tono de filosofo que comparte verdades eternas. Voz calmada pero impactante.",
    promptStyle: "Painting, sculpture, ancient architecture, wise figures, dramatic lighting",
    characterType: "1man, male, middle-aged philosopher, toga or classical robes, beard, wise expression",
    visualFocus: "estatuas clasicas, templos antiguos, pergaminos, atardeceres dorados, bibliotecas"
  },
  finanzas: {
    narrationStyle: "Documental serio con tono de urgencia. Numeros y datos impactantes. Estilo Bloomberg/Vice.",
    promptStyle: "Financial documentary, sleek corporate aesthetic, data visualization, dramatic reveals",
    characterType: "1man, male, business executive in suit, confident expression, corporate setting",
    visualFocus: "graficos, rascacielos, billetes, oficinas de lujo, pantallas con datos, bolsas de valores"
  },
  horror: {
    narrationStyle: "Susurrante y tenso. Pausas dramaticas. Tono de alguien que cuenta lo que le paso de verdad. Miedo real.",
    promptStyle: "Dark atmospheric horror, deep shadows, fog, eerie lighting, found footage aesthetic",
    characterType: "1person, scared expression, dimly lit, looking over shoulder, tense posture",
    visualFocus: "sombras, niebla, puertas entreabiertas, pasillos oscuros, bosques de noche, espejos"
  },
  ciencia: {
    narrationStyle: "Asombrado y educativo. Tono de descubrimiento increible. Como Neil deGrasse Tyson en espanol.",
    promptStyle: "Scientific visualization, cosmic scale, futuristic laboratory, holographic displays",
    characterType: "1person, scientist in lab coat or astronaut suit, amazed expression, high-tech environment",
    visualFocus: "laboratorios, espacio, nebulosas, microscopios, simulaciones, planetas, ecuaciones"
  },
  mitologia: {
    narrationStyle: "Epico y misterioso. Tono de narrador de leyendas ancestrales. Respeto reverencial por lo antiguo.",
    promptStyle: "Epic fantasy art, ancient mythology, dramatic god rays, mystical atmosphere, heroic scale",
    characterType: "1person, warrior or deity, ancient armor or divine robes, powerful stance, divine aura",
    visualFocus: "templos, dioses, criaturas mitologicas, espadas epicas, portales dimensionales, runas"
  },
  psicologia: {
    narrationStyle: "Analitico y revelador. Tono de psicologo que expone verdades incomodas. Inteligente y directo.",
    promptStyle: "Psychological illustration, surreal dreamlike imagery, split composition, metaphorical visuals",
    characterType: "1person, thoughtful expression, introspective pose, modern casual clothes, neutral background",
    visualFocus: "cerebros, laberintos, espejos, mascaras, sombras psicologicas, conexiones neuronales"
  },
  curiosidad: {
    narrationStyle: "Entusiasta y sorprendente. Tono de alguien que acaba de descubrir algo increible. Rapido y dinamico.",
    promptStyle: "Vibrant educational illustration, dramatic reveal, stunning detail, wow factor",
    characterType: "1person, amazed expression, pointing at discovery, casual clothes, varied environments",
    visualFocus: "descubrimientos, mapas, animales exoticos, fenomenos naturales, objetos extranos"
  },
  naturaleza: {
    narrationStyle: "Documental nature style tipo David Attenborough. Asombro ante la naturaleza. Respetuoso y majestuoso.",
    promptStyle: "Nature documentary photography, National Geographic quality, dramatic natural lighting",
    characterType: "none — focus on animals and nature, no human characters needed",
    visualFocus: "animales en accion, paisajes dramaticos, oceano profundo, selvas, volcanes"
  },
  emociones: {
    narrationStyle: "Emotivo y sensible. Tono de alguien que vive la historia. Calido y humano. Hace sentir.",
    promptStyle: "Emotional cinematic storytelling, warm lighting, intimate moments, touching compositions",
    characterType: "1person, emotional expression, warm lighting, intimate setting, relatable situation",
    visualFocus: "abrazos, atardeceres, familias, animales con humanos, momentos intimos"
  },
  tecnologia: {
    narrationStyle: "Futurista y cool. Tono de experto tech que muestra algo impresionante. Rapido y al grano.",
    promptStyle: "Cyberpunk tech aesthetic, holographic displays, neon lighting, futuristic interfaces",
    characterType: "1person, tech-savvy, modern clothes, using holographic device, neon-lit environment",
    visualFocus: "pantallas futuristas, robots, IA, interfaces holograficas, ciudades cyberpunk"
  },
  historia: {
    narrationStyle: "Narrador epico tipo documental de History Channel. Dramatico y preciso. Transporta al momento.",
    promptStyle: "Historical epic cinematography, period accurate details, dramatic battle scenes, grand scale",
    characterType: "1person, historical figure, period-accurate clothing, dramatic pose, battlefield setting",
    visualFocus: "batallas, castillos, armaduras, mapas antiguos, tropas, armas historicas"
  },
  salud: {
    narrationStyle: "Educativo y accesible. Tono de medico amigo que explica de forma simple. Cientifico pero humano.",
    promptStyle: "Medical educational 3D, clean studio lighting, anatomical accuracy, scientific visualization",
    characterType: "3D skeleton character, clean white bones, expressive pose, educational setting",
    visualFocus: "cuerpo humano, organos, huesos, efectos de alimentos, anatomia, comparaciones visuales"
  },
  reddit: {
    narrationStyle: "Casual, expresivo y conversacional. Tono dramático de alguien contando un chisme de relaciones o familiar sumamente jugoso e impactante ('chisme'). Pacing rápido con giros inesperados.",
    promptStyle: "Social media interface, chat bubble aesthetic, modern digital illustration, relatable situations",
    characterType: "1person, relatable everyday person, modern casual clothes, smartphone in hand, urban setting",
    visualFocus: "interiores, oficinas, restaurantes, situaciones cotidianas, telefonos, pantallas"
  },
  construccion: {
    narrationStyle: "Narrador asombrado tipo documental de construccion. Fascinado por el progreso. Tono de time-lapse epico.",
    promptStyle: "Hyperrealistic construction timelapse, fixed overhead camera, same angle every shot, photorealistic 8K",
    characterType: "construction workers in yellow vests and white helmets, multiple workers",
    visualFocus: "excavaciones, estructuras, maquinaria, progreso de obra, materiales, herramientas"
  },
  meditacion: {
    narrationStyle: "Calmo y sereno. Tono de guia espiritual. Voz suave que invita a la paz. Cada palabra respira.",
    promptStyle: "Lo-fi aesthetic, warm cozy lighting, soft pastel colors, dreamy atmosphere, chill vibes",
    characterType: "1person, peaceful meditation pose, serene expression, soft lighting, natural environment",
    visualFocus: "atardeceres, naturaleza, velas, incienso, siluetas, luz suave, agua, montanas"
  },
  misterio: {
    narrationStyle: "Intrigante y cercano. Tono de alguien contando una anecdota real que desafia toda logica. Primera persona, detalles concretos.",
    promptStyle: "Dark atmospheric mystery, shadowy urban settings, soft ambient lighting, realistic textures, moody color palette",
    characterType: "1person, alert and curious expression, everyday clothes, urban or indoor setting",
    visualFocus: "interiores cotidianos, calles de noche, oficinas, pantallas, objetos misteriosos, documentos"
  }
};

/**
 * Obtener la configuracion de categoria para un nicho
 * MEJORADO: Ahora usa el campo ID para matching robusto
 */
function getCategoryForNiche(nicheName) {
  // Intentar matching por ID primero
  for (const [key, data] of Object.entries(NICHOS)) {
    if (data.id && nicheName === data.id) {
      return CATEGORY_CONFIG[data.category] || CATEGORY_CONFIG.curiosidad;
    }
  }

  // Intentar matching por nombre completo
  const niche = NICHOS[nicheName];
  if (niche) {
    return CATEGORY_CONFIG[niche.category] || CATEGORY_CONFIG.curiosidad;
  }

  // Intentar matching parcial
  for (const [key, data] of Object.entries(NICHOS)) {
    const cleanKey = key.replace(/[^\w\s]/g, '').trim().toLowerCase();
    const cleanNiche = nicheName.replace(/[^\w\s]/g, '').trim().toLowerCase();
    if (cleanKey.includes(cleanNiche) || cleanNiche.includes(cleanKey)) {
      return CATEGORY_CONFIG[data.category] || CATEGORY_CONFIG.curiosidad;
    }
  }

  return CATEGORY_CONFIG.curiosidad;
}

/**
 * Obtener el estilo recomendado para un nicho
 * MEJORADO: Ahora usa el campo ID para matching robusto
 */
function getRecommendedStyle(nicheName) {
  // Intentar matching por ID primero
  for (const [key, data] of Object.entries(NICHOS)) {
    if (data.id && nicheName === data.id) {
      return data.recommendedStyle || null;
    }
  }

  // Intentar matching por nombre completo
  const niche = NICHOS[nicheName];
  if (niche) {
    return niche.recommendedStyle || null;
  }

  // Intentar matching parcial
  for (const [key, data] of Object.entries(NICHOS)) {
    const cleanKey = key.replace(/[^\w\s]/g, '').trim().toLowerCase();
    const cleanNiche = nicheName.replace(/[^\w\s]/g, '').trim().toLowerCase();
    if (cleanKey.includes(cleanNiche) || cleanNiche.includes(cleanKey)) {
      return data.recommendedStyle || null;
    }
  }

  return null;
}

/**
 * Obtener los metadatos del nicho (RPM, descripcion, etc.)
 * MEJORADO: Ahora usa el campo ID para matching robusto
 */
function getNicheMeta(nicheName) {
  // Intentar matching por ID primero
  for (const [key, data] of Object.entries(NICHOS)) {
    if (data.id && nicheName === data.id) {
      return {
        name: key,
        category: data.category,
        videoFriendly: data.videoFriendly,
        recommendedStyle: data.recommendedStyle,
        rpm: data.rpm,
        description: data.description,
        videoPromptTemplate: data.videoPromptTemplate
      };
    }
  }

  // Intentar matching por nombre completo
  const niche = NICHOS[nicheName];
  if (niche) {
    return {
      name: nicheName,
      category: niche.category,
      videoFriendly: niche.videoFriendly,
      recommendedStyle: niche.recommendedStyle,
      rpm: niche.rpm,
      description: niche.description,
      videoPromptTemplate: niche.videoPromptTemplate
    };
  }

  return null;
}

/**
 * Obtener el template de prompt de video para un nicho
 */
function getVideoPromptTemplate(nicheName) {
  const meta = getNicheMeta(nicheName);
  return meta?.videoPromptTemplate || null;
}

/**
 * Obtener lista de todos los nichos con sus metadatos
 */
function getAllNichesMeta() {
  const result = {};
  for (const [name, data] of Object.entries(NICHOS)) {
    result[name] = {
      id: data.id,
      category: data.category,
      videoFriendly: data.videoFriendly,
      recommendedStyle: data.recommendedStyle,
      rpm: data.rpm,
      description: data.description,
      promptCount: data.prompts?.length || 0,
      videoPromptTemplate: data.videoPromptTemplate || null
    };
  }
  return result;
}

module.exports = {
  ESTILOS_VISUALES,
  NICHOS,
  CATEGORY_CONFIG,
  getCategoryForNiche,
  getRecommendedStyle,
  getNicheMeta,
  getAllNichesMeta,
  getVideoPromptTemplate
};
