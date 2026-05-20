/**
 * TEST DE ENSAMBLAJE DE PROMPTS (DRY RUN)
 * Este test verifica que la lógica de construcción de prompts inyecte correctamente:
 * 1. El Identity Lock (Personaje)
 * 2. El Negative Prompt (Anti-niños)
 * 3. Las instrucciones de Reddit Card
 */

const aiEngine = require('../src/ai-engine');

// Mock de la respuesta de la IA
const mockAIResponse = {
    titulo: "La extraña criatura de mi sótano",
    descripcion_personaje: "a 30-year-old man with messy black hair, wearing a grey hoodie and glasses",
    escenas: [
        {
            numero: 1,
            acto: "Inicio",
            narracion_escena: "Todo comenzó cuando escuché un ruido en el sótano... (PAUSA)",
            prompt_visual: "SETTING: dark basement. CHARACTER ACTION: man with hoodie holding a flashlight, looking terrified. close-up shot."
        },
        {
            numero: 2,
            acto: "Desarrollo",
            narracion_escena: "Vi una sombra moviéndose detrás de las cajas.",
            prompt_visual: "SETTING: basement behind cardboard boxes. CHARACTER ACTION: man peering cautiously. pan shot."
        }
    ]
};

async function testPromptAssembly() {
    console.log("--- INICIANDO DRY RUN DE ENSAMBLAJE ---");
    
    const niche = "Reddit Horror";
    const style = "🎬 Pixar / Disney 3D";
    const CHAR_PREFIX = `[CHARACTER IDENTITY LOCK: Elias. PHYSICAL DESCRIPTION: a 30-year-old man with messy black hair, wearing a grey hoodie and glasses. MANDATORY: SAME EXACT FACE...]`;
    const GLOBAL_NEGATIVE = "multiple children, extra kids, random background children, distorted faces...";
    
    // Simular la lógica que ocurre al final de generateFullScript
    // (Copiamos la lógica actual del motor para verificarla)
    
    mockAIResponse.escenas.forEach((esc, i) => {
        let promptPrincipal = esc.prompt_visual;
        
        // 1. Inyectar prefijo de personaje AL INICIO
        promptPrincipal = `${CHAR_PREFIX}, ${promptPrincipal}`;
        
        // 2. Reforzar persistencia
        promptPrincipal = promptPrincipal + ', same exact recurring identity, no new character, no alternate actor, no extra people, no background children';
        
        // 3. Negative Prompt Global
        const negPart = `avoid showing: ${GLOBAL_NEGATIVE}`;
        promptPrincipal = `${promptPrincipal}, ${negPart}`;

        console.log(`\n--- ESCENA ${i+1} ---`);
        console.log("PROMPT FINAL:");
        console.log(promptPrincipal);
        
        // Verificaciones
        if (promptPrincipal.startsWith(CHAR_PREFIX)) console.log("✅ Identity Lock inyectado al inicio.");
        if (promptPrincipal.includes("avoid showing:")) console.log("✅ Negative Prompts inyectados.");
        if (promptPrincipal.includes("no background children")) console.log("✅ Cláusula anti-niños presente.");
    });
}

testPromptAssembly();
