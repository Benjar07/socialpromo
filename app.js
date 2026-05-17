const DEFAULT_CAMPOS = "Producto o Servicio\nOferta o Descuento";
const DEFAULT_CONTEXTO = "Crea una imagen publicitaria de alta calidad, estilo moderno y minimalista, optimizada para redes sociales (Instagram/Facebook). La iluminación debe ser profesional y los colores deben ser llamativos pero elegantes. No incluyas texto deformado, enfócate en la estética visual y la composición.";

let currentContexto = DEFAULT_CONTEXTO;

async function loadFiles() {
    // Branding
    const brandName = window.socialPromo_marcaNombre || "SocialPromo";
    const brandTagline = window.socialPromo_marcaTagline || "Crea prompts publicitarios al instante";
    
    document.getElementById('brandName').textContent = brandName;
    document.getElementById('brandTagline').textContent = brandTagline;
    document.title = `${brandName} - Generador de Promos`;

    // Prioridad: 1. Variables globales de campos.js/contexto.js, 2. LocalStorage, 3. Defaults
    let camposRaw = window.socialPromo_campos || localStorage.getItem('socialPromo_campos') || DEFAULT_CAMPOS;
    let contextoRaw = window.socialPromo_contexto || localStorage.getItem('socialPromo_contexto') || DEFAULT_CONTEXTO;

    const campos = processFields(camposRaw);
    currentContexto = contextoRaw.trim();
    
    renderFields(campos);
    return { campos, contexto: currentContexto };
}

function processFields(text) {
    return text.split('\n')
        .map(line => line.trim())
        .filter(line => line !== '');
}

function renderFields(campos) {
    const container = document.getElementById('dynamicFields');
    container.innerHTML = '';

    campos.forEach((campo, index) => {
        const div = document.createElement('div');
        div.className = 'space-y-1';
        div.innerHTML = `
            <label class="block text-sm font-semibold text-slate-700 ml-1">${campo}</label>
            <input 
                type="text" 
                name="field_${index}" 
                placeholder="Escribe aquí..."
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition duration-200 bg-white/50"
                data-label="${campo}"
            >
        `;
        container.appendChild(div);
    });
}

function showToast() {
    const toast = document.getElementById('toast');
    const sound = document.getElementById('successSound');
    
    toast.classList.add('show');
    sound.play().catch(() => {}); // Ignorar si el navegador bloquea audio sin interacción

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

async function init() {
    await loadFiles();
    const form = document.getElementById('promoForm');
    const previewArea = document.getElementById('previewArea');
    const promptPreview = document.getElementById('promptPreview');


    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const inputs = form.querySelectorAll('input');
        let details = "";

        inputs.forEach(input => {
            details += `- ${input.dataset.label}: ${input.value}\n`;
        });

        const finalPrompt = `Genera una imagen promocional con las siguientes características:\n\n${details}\nContexto adicional de diseño:\n${currentContexto}`;

        // Copiar al portapapeles
        try {
            await navigator.clipboard.writeText(finalPrompt);
            
            // Mostrar vista previa
            previewArea.classList.remove('hidden');
            promptPreview.innerText = finalPrompt;

            showToast();
        } catch (err) {
            console.error('Error al copiar:', err);
            alert('No se pudo copiar automáticamente. Por favor, copia el texto manualmente.');
        }
    });
}

document.addEventListener('DOMContentLoaded', init);