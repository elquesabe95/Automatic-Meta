const aiEngine = require('../src/ai-engine');
const path = require('path');
const fs = require('fs');

async function testGeneration() {
    console.log("--- TEST DE GENERACIÓN ESTRATÉGICA ---");
    
    // Simular parámetros de un nicho Reddit Horror
    const params = {
        niche: "Reddit Horror / r/nosleep",
        style: "💀 Horror Cartoon Animado",
        targetScenes: 4,
        provider: "openai", // o cloudflare
        config: "gpt-4o"
    };

    console.log(`Simulando generación para: ${params.niche} con estilo ${params.style}`);

    try {
        // Nota: Esto requiere que callAI funcione o que usemos un mock.
        // Para este test, quiero ver los PROMPTS FINALES que el motor construye.
        // Voy a interceptar la salida de generateFullScript si es posible o simplemente 
        // revisar la lógica de construcción de prompts.
        
        const script = await aiEngine.generateFullScript(
            ["Historia de un hombre atrapado en un bucle temporal en su sótano"], 
            params.style, 
            params.niche, 
            params.provider, 
            params.config, 
            params.targetScenes
        );

        console.log("\n--- RESULTADO DEL GUION ---");
        console.log("Título:", script.titulo);
        console.log("Descripción Personaje:", script.descripcion_personaje);
        
        script.escenas.forEach((esc, i) => {
            console.log(`\n--- ESCENA ${i+1} ---`);
            console.log("Narración:", esc.narracion_escena);
            console.log("Prompt Visual:", esc.prompt_visual);
            
            // Verificaciones
            const hasPrefix = esc.prompt_visual.startsWith("[CHARACTER IDENTITY LOCK:");
            const hasNegative = esc.prompt_visual.includes("avoid showing:");
            const hasReddit = esc.prompt_visual.includes("Reddit Card") || esc.prompt_visual.includes("Reddit Comment");
            
            console.log("¿Tiene Identity Lock?", hasPrefix ? "✅ SÍ" : "❌ NO");
            console.log("¿Tiene Negative Prompts?", hasNegative ? "✅ SÍ" : "❌ NO");
            if (i === 0) {
                console.log("¿Tiene Reddit Card (Escena 1)?", hasReddit ? "✅ SÍ" : "❌ NO");
            }
        });

    } catch (e) {
        console.error("Error en el test:", e.message);
        console.log("\nTIP: Si no tienes API keys configuradas, este test fallará en la llamada a la IA.");
    }
}

testGeneration();
