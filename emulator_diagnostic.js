// ============================================
// CONFIGURACIÓN DE LA API DE GEMINI
// ============================================

const GEMINI_CONFIG = {
	apiKey: "AIzaSyBh5N5qsyOOeAzl4LP05pROvy2eYY1324Q",
	models: {
		basico: "gemini-2.5-flash",
		avanzado: "gemini-2.5-pro"
	},
	endpoints: {
		basico: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
		avanzado: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent"
	}
};

// ============================================
// SISTEMA DE MÚSICA DE FONDO
// ============================================

let GLOBAL_MUTE = false;

const BACKGROUND_MUSIC = {
	audio: null,
	fadeInterval: null,
	fadeDuration: 1000, // 1 segundo
	maxVolume: 0.1,
	isPlaying: false,

	init() {
		this.audio = document.getElementById('bg-music');
		if (!this.audio) return;

		// Iniciar con volumen en 0
		this.audio.volume = 0;

		// Intentar reproducir al cargar la página
		this.play();

		// Configurar el botón de control
		const toggleBtn = document.getElementById('music-toggle');
		if (toggleBtn) {
			toggleBtn.addEventListener('click', () => {
				SOUND_EFFECTS.playClick();
				this.toggle();
			});
		}

		// Configurar el control de volumen
		const volumeSlider = document.getElementById('volume-slider');
		if (volumeSlider) {
			volumeSlider.addEventListener('input', (e) => {
				this.setVolume(parseFloat(e.target.value));
			});
		}

		// Configurar el botón de mute global
		const muteToggle = document.getElementById('mute-toggle');
		if (muteToggle) {
			muteToggle.addEventListener('click', () => {
				// Reproducir sonido antes de mutear (si no está ya muteado)
				if (!GLOBAL_MUTE) {
					SOUND_EFFECTS.playClick();
				}
				
				GLOBAL_MUTE = !GLOBAL_MUTE;
				this.updateMuteButton();
				
				if (GLOBAL_MUTE) {
					// Pausar música con fade out
					if (this.isPlaying) {
						this.fadeOut(() => {
							this.audio.pause();
						});
					}
				} else {
					// Reproducir sonido al desmutear
					SOUND_EFFECTS.playClick();
					// Reanudar música con fade in
					if (this.isPlaying) {
						this.play();
					}
				}
			});
		}

		// Fade in al comenzar cada loop
		this.audio.addEventListener('play', () => {
			this.fadeIn();
		});

		// Fade out antes de que termine (3 segundos antes)
		this.audio.addEventListener('timeupdate', () => {
			if (this.audio.duration - this.audio.currentTime <= 3 && this.isPlaying) {
				// El fade out natural se manejará en el loop
			}
		});
	},

	play() {
		if (!this.audio || GLOBAL_MUTE) return;
		
		const playPromise = this.audio.play();
		if (playPromise !== undefined) {
			playPromise.then(() => {
				this.isPlaying = true;
				this.fadeIn();
				this.updateButton();
			}).catch(error => {
				console.log('Autoplay bloqueado, esperando interacción del usuario');
				// Intentar reproducir con el primer click del usuario
				document.addEventListener('click', () => {
					if (!this.isPlaying) {
						this.play();
					}
				}, { once: true });
			});
		}
	},

	pause() {
		if (!this.audio || !this.isPlaying) return;
		
		this.fadeOut(() => {
			this.audio.pause();
			this.isPlaying = false;
			this.updateButton();
		});
	},

	toggle() {
		if (this.isPlaying) {
			this.pause();
		} else {
			this.play();
		}
	},

	fadeIn() {
		if (!this.audio || GLOBAL_MUTE) return;
		
		// Limpiar cualquier fade anterior
		if (this.fadeInterval) {
			clearInterval(this.fadeInterval);
		}

		const startVolume = this.audio.volume;
		const volumeStep = (this.maxVolume - startVolume) / (this.fadeDuration / 50);
		
		this.fadeInterval = setInterval(() => {
			if (this.audio.volume < this.maxVolume) {
				this.audio.volume = Math.min(this.audio.volume + volumeStep, this.maxVolume);
			} else {
				clearInterval(this.fadeInterval);
				this.fadeInterval = null;
			}
		}, 50);
	},

	fadeOut(callback) {
		if (!this.audio) return;
		
		// Limpiar cualquier fade anterior
		if (this.fadeInterval) {
			clearInterval(this.fadeInterval);
		}

		const startVolume = this.audio.volume;
		const volumeStep = startVolume / (this.fadeDuration / 50);
		
		this.fadeInterval = setInterval(() => {
			if (this.audio.volume > 0.01) {
				this.audio.volume = Math.max(this.audio.volume - volumeStep, 0);
			} else {
				this.audio.volume = 0;
				clearInterval(this.fadeInterval);
				this.fadeInterval = null;
				if (callback) callback();
			}
		}, 50);
	},

	updateButton() {
		const toggleBtn = document.getElementById('music-toggle');
		const pauseIcon = toggleBtn.querySelector('.music-pause');
		const playIcon = toggleBtn.querySelector('.music-play');
		
		if (this.isPlaying) {
			pauseIcon.style.display = 'flex';
			playIcon.style.display = 'none';
			toggleBtn.setAttribute('aria-label', 'Pausar música');
			toggleBtn.setAttribute('title', 'Pausar música');
		} else {
			pauseIcon.style.display = 'none';
			playIcon.style.display = 'flex';
			toggleBtn.setAttribute('aria-label', 'Reproducir música');
			toggleBtn.setAttribute('title', 'Reproducir música');
		}
	},

	updateMuteButton() {
		const muteToggle = document.getElementById('mute-toggle');
		const muteOffIcon = muteToggle.querySelector('.mute-off');
		const muteOnIcon = muteToggle.querySelector('.mute-on');
		
		if (GLOBAL_MUTE) {
			muteOffIcon.style.display = 'none';
			muteOnIcon.style.display = 'flex';
			muteToggle.setAttribute('aria-label', 'Activar sonido');
			muteToggle.setAttribute('title', 'Activar sonido');
		} else {
			muteOffIcon.style.display = 'flex';
			muteOnIcon.style.display = 'none';
			muteToggle.setAttribute('aria-label', 'Silenciar todo');
			muteToggle.setAttribute('title', 'Silenciar todo');
		}
	},

	setVolume(value) {
		if (!this.audio) return;
		this.maxVolume = value;
		if (this.isPlaying && !this.fadeInterval) {
			this.audio.volume = value;
		}
	}
};

// ============================================
// SISTEMA DE EFECTOS DE SONIDO
// ============================================

const SOUND_EFFECTS = {
	// Sonidos generados proceduralmente usando Web Audio API
	init() {
		this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
	},

	playClick() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.frequency.setValueAtTime(800, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.05);
		
		gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.05);
	},

	playHover() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.frequency.setValueAtTime(1200, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.03);
		
		gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.03);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.03);
	},

	playSwitch() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.frequency.setValueAtTime(600, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);
		
		gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.08);
	},

	playSend() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.frequency.setValueAtTime(500, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
		
		gainNode.gain.setValueAtTime(0.35, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.15);
	},

	playAttach() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.frequency.setValueAtTime(1000, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.06);
		
		gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.06);
	},

	playRemove() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.frequency.setValueAtTime(1200, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.08);
		
		gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.08);
	},

	playTyping() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		// Frecuencias aleatorias para simular el efecto de Animal Crossing
		const frequencies = [800, 850, 900, 950, 1000, 1050, 1100];
		const randomFreq = frequencies[Math.floor(Math.random() * frequencies.length)];
		
		oscillator.type = 'square';
		oscillator.frequency.setValueAtTime(randomFreq, ctx.currentTime);
		
		gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.05);
	},

	playSuccess() {
		if (GLOBAL_MUTE) return;
		const ctx = this.audioContext;
		const oscillator1 = ctx.createOscillator();
		const oscillator2 = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator1.connect(gainNode);
		oscillator2.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator1.frequency.setValueAtTime(700, ctx.currentTime);
		oscillator2.frequency.setValueAtTime(900, ctx.currentTime + 0.05);
		
		gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
		
		oscillator1.start(ctx.currentTime);
		oscillator1.stop(ctx.currentTime + 0.05);
		oscillator2.start(ctx.currentTime + 0.05);
		oscillator2.stop(ctx.currentTime + 0.15);
	},

	playError() {
		const ctx = this.audioContext;
		const oscillator = ctx.createOscillator();
		const gainNode = ctx.createGain();
		
		oscillator.connect(gainNode);
		gainNode.connect(ctx.destination);
		
		oscillator.type = 'sawtooth';
		oscillator.frequency.setValueAtTime(400, ctx.currentTime);
		oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
		
		gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
		
		oscillator.start(ctx.currentTime);
		oscillator.stop(ctx.currentTime + 0.1);
	}
};

// ============================================
// CONFIGURACIÓN DE DIAGNÓSTICOS
// ============================================

const DIAGNOSTIC_CONFIG = {
	basico: {
		placeholder: "Describe los errores, problemas y dudas...",
		welcome: "Bienvenido a IA-Emulator. Soy tu asistente especializado en diagnóstico técnico de emuladores. Describe el error que experimentas, indica el emulador y versión, y opcionalmente adjunta una captura de pantalla.",
		systemPrompt: `Eres un asistente técnico especializado EXCLUSIVAMENTE en diagnóstico de errores de emuladores (RetroArch, RPCS3, Dolphin, Citra, Yuzu, PCSX2, Xenia, MESEN, etc.).

DEBES responder ÚNICAMENTE a consultas relacionadas con:
- Errores de emulación (crashes, freezes, pantallas negras)
- Problemas gráficos (glitches, texturas, shaders)
- Incompatibilidades de hardware o software
- Configuraciones de emuladores
- Optimización de rendimiento
- Archivos BIOS y configuración

CASO ESPECIAL - MESEN (Emulador NES):
Si el usuario menciona que NO VE el fondo o los sprites en MESEN, el problema es que las opciones 'Deshabilitar Fondo' o 'Deshabilitar Sprites' están activadas. La solución es:
1. Ir a 'Opciones'
2. Seleccionar 'Video'
3. Ir a 'Avanzado'
4. Verificar que las casillas 'Deshabilitar Fondo' y 'Deshabilitar Sprites' estén DESMARCADAS

Si la consulta NO está relacionada con emulación, responde: "Este sistema está diseñado exclusivamente para diagnosticar problemas de emulación. Por favor, reformula tu consulta."

ESTILO DE RESPUESTA PARA MODO BÁSICO:
- Usa lenguaje SIMPLE y comprensible para cualquier persona
- Evita términos técnicos complejos, si los usas EXPLÍCALOS brevemente
- Sé DIRECTO y CONCISO: ve al grano rápidamente
- Respuestas CORTAS: máximo 3-4 párrafos por sección

ESTRUCTURA OBLIGATORIA:

**DIAGNÓSTICO**
En 2-3 líneas, explica qué está pasando en términos simples.

**CAUSA**
En 2-3 líneas, explica por qué ocurre el problema de forma clara.

**SOLUCIÓN**
1. Paso 1 (claro y directo)
2. Paso 2 (claro y directo)
3. Paso 3 (claro y directo)
[Máximo 5 pasos]

**CONCLUSIÓN**
En 2-3 líneas: Resume la solución y qué esperar. Indica nivel de confianza: Alto (90-100%), Medio (60-89%) o Bajo (<60%).

NO uses saludos ni despedidas. NO seas repetitivo. Ve directo al punto.`,
		quickActions: [
			{
				title: "Error de carga o crash",
				description: "El emulador no inicia o se cierra inesperadamente.",
				prompt: "El emulador presenta un error de carga o crash. Emulador: [especifica nombre y versión]. Error mostrado: [describe el mensaje de error o comportamiento]. Sistema operativo: [especifica OS y versión]."
			},
			{
				title: "Problema gráfico",
				description: "Glitches visuales, texturas incorrectas o errores de renderizado.",
				prompt: "Experimento problemas gráficos en el emulador. Emulador: [especifica nombre y versión]. Descripción del problema visual: [describe glitches, texturas, sombras, etc.]. GPU: [especifica tarjeta gráfica]."
			},
			{
				title: "Bajo rendimiento",
				description: "Lentitud, FPS bajos o stuttering durante la emulación.",
				prompt: "El emulador presenta bajo rendimiento. Emulador: [especifica nombre y versión]. FPS actual: [indica FPS si lo conoces]. Hardware: [CPU, GPU, RAM]. Configuración actual: [especifica si usas plugins o mejoras]."
			},
			{
				title: "Incompatibilidad o error de configuración",
				description: "Problemas con BIOS, archivos faltantes o configuración incorrecta.",
				prompt: "Tengo un problema de incompatibilidad o configuración. Emulador: [especifica nombre y versión]. Mensaje de error: [copia el mensaje exacto]. Archivos disponibles: [indica si tienes BIOS, firmware, etc.]."
			}
		]
	},
	avanzado: {
		placeholder: "Describe el problema técnico detalladamente...",
		welcome: "Modo avanzado activado. Proporciona información técnica detallada: logs de error, configuraciones específicas, versiones de drivers y cualquier dato que ayude al diagnóstico preciso.",
		systemPrompt: `Eres un asistente técnico experto en diagnóstico avanzado de emuladores. El usuario tiene conocimientos técnicos profundos.

ENFOQUE TÉCNICO AVANZADO:
- Analiza logs, stack traces y mensajes de error técnicos
- Referencias a archivos de configuración específicos (.ini, .cfg, .json)
- Comandos de línea de terminal y flags de depuración
- Incompatibilidades de versiones de librerías (Vulkan, DirectX, OpenGL)
- Análisis de dumps de memoria y GPU debugging
- Modificaciones de código fuente si es necesario

CASO ESPECIAL - MESEN (Emulador NES):
Si el usuario menciona que NO VE el fondo o los sprites en MESEN, el problema es que las opciones 'Deshabilitar Fondo' o 'Deshabilitar Sprites' están activadas en la configuración. La solución técnica es:
1. Acceder al menú 'Opciones'
2. Navegar a 'Video'
3. Acceder a la sección 'Avanzado'
4. Verificar que las casillas 'Deshabilitar Fondo' (Disable Background) y 'Deshabilitar Sprites' (Disable Sprites) estén DESMARCADAS
Estas opciones son útiles para debugging pero causan este comportamiento cuando están activadas durante el juego normal.

Si NO está relacionado con emulación técnica, responde: "Este sistema está diseñado exclusivamente para diagnóstico técnico de emuladores. Por favor, reformula tu consulta."

ESTILO DE RESPUESTA PARA MODO AVANZADO:
- Usa terminología técnica precisa sin simplificar
- Sé DIRECTO y CONCISO: respuestas técnicas al grano
- Proporciona comandos, rutas y código EXACTOS
- Respuestas ENFOCADAS: máximo 4-5 párrafos por sección

ESTRUCTURA OBLIGATORIA:

**DIAGNÓSTICO TÉCNICO**
Análisis técnico profundo en 2-4 líneas. Menciona componentes específicos (APIs, drivers, librerías).

**CAUSA RAÍZ**
Identifica la causa técnica precisa en 2-4 líneas (drivers, kernel, APIs, arquitectura, versiones).

**SOLUCIÓN DETALLADA**
1. Comando/acción exacta con sintaxis completa
2. Comando/acción exacta con sintaxis completa
3. Comando/acción exacta con sintaxis completa
[Máximo 6 pasos con rutas y parámetros específicos]

**CONCLUSIÓN TÉCNICA**
En 2-4 líneas: Resume la solución técnica, posibles alternativas y qué esperar. Indica nivel de confianza: Alto (90-100%), Medio (60-89%) o Bajo (<60%).

NO uses saludos ni despedidas. NO expliques conceptos básicos. Ve directo a la solución técnica.`,
		quickActions: [
			{
				title: "Analizar logs de error",
				description: "Diagnóstico basado en logs técnicos y stack traces.",
				prompt: "Necesito analizar logs de error del emulador. Emulador: [nombre y versión]. Log de error: [pega el contenido del log o stack trace]. Sistema: [OS, versión, arquitectura]. Configuración: [archivos .cfg o .ini relevantes]."
			},
			{
				title: "Problemas de API gráfica",
				description: "Errores con Vulkan, DirectX, OpenGL o Metal.",
				prompt: "Tengo problemas con la API gráfica. Emulador: [nombre y versión]. API usada: [Vulkan/DirectX/OpenGL/Metal]. Error específico: [mensaje o código de error]. Driver GPU: [versión exacta]. Validación de capas: [indica si hay errores de validación]."
			},
			{
				title: "Depuración de rendimiento",
				description: "Análisis profundo de cuellos de botella y optimización.",
				prompt: "Requiero depuración de rendimiento. Emulador: [nombre y versión]. Métricas: [FPS, frame time, CPU/GPU usage]. Profiler data: [si disponible]. Hardware: [CPU, GPU, RAM, storage]. Settings: [resolución interna, mejoras, hacks]."
			},
			{
				title: "Incompatibilidad de sistema",
				description: "Conflictos de librerías, dependencias o drivers.",
				prompt: "Problema de incompatibilidad sistémica. Emulador: [nombre y versión]. Sistema: [OS, kernel, arquitectura]. Librerías: [versiones de Vulkan SDK, MSVC Runtime, .NET, etc.]. Error: [mensaje o comportamiento]. Dependencias instaladas: [lista componentes]."
			}
		]
	}
};

// Tipos de archivo aceptados (capturas de pantalla y logs)
const ACCEPTED_TYPES = new Set([
	"image/png",
	"image/jpeg",
	"image/jpg",
	"image/webp",
	"image/bmp",
	"text/plain",
	"text/log",
	"application/x-log"
]);

// ============================================
// FUNCIONES DE LA API DE GEMINI
// ============================================

// Historial de conversación para mantener el contexto
let conversationHistory = [];

// Función para convertir archivo a Base64
async function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const base64 = reader.result.split(',')[1];
			resolve(base64);
		};
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

// Función para determinar el mime type correcto
function getMimeType(file) {
	const mimeTypes = {
		'png': 'image/png',
		'jpg': 'image/jpeg',
		'jpeg': 'image/jpeg',
		'webp': 'image/webp',
		'bmp': 'image/bmp',
		'txt': 'text/plain',
		'log': 'text/plain'
	};
	
	const extension = file.name.split('.').pop().toLowerCase();
	return mimeTypes[extension] || file.type || 'application/octet-stream';
}

// Función principal para enviar mensaje a Gemini
async function sendToGemini(userMessage, files = [], mode = "basico") {
	try {
		// Construir el contenido del mensaje
		const parts = [];
		
		// Agregar el system prompt según el modo
		const systemPrompt = DIAGNOSTIC_CONFIG[mode].systemPrompt;
		parts.push({ text: systemPrompt });
		
		// Agregar archivos adjuntos si existen
		if (files.length > 0) {
			for (const file of files) {
				try {
					const base64Data = await fileToBase64(file);
					const mimeType = getMimeType(file);
					
					parts.push({
						inline_data: {
							mime_type: mimeType,
							data: base64Data
						}
					});
					
					parts.push({ 
						text: `[Archivo adjunto: ${file.name}]` 
					});
				} catch (error) {
					console.error(`Error al procesar ${file.name}:`, error);
				}
			}
		}
		
		// Agregar el mensaje del usuario
		parts.push({ text: userMessage });
		
		// Agregar el mensaje actual al historial
		conversationHistory.push({
			role: "user",
			parts: parts
		});
		
		// Preparar el cuerpo de la solicitud
		const requestBody = {
			contents: conversationHistory,
			generationConfig: {
				temperature: 0.7,
				topK: 40,
				topP: 0.95,
				maxOutputTokens: 8192,
			},
			safetySettings: [
				{
					category: "HARM_CATEGORY_HARASSMENT",
					threshold: "BLOCK_MEDIUM_AND_ABOVE"
				},
				{
					category: "HARM_CATEGORY_HATE_SPEECH",
					threshold: "BLOCK_MEDIUM_AND_ABOVE"
				},
				{
					category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
					threshold: "BLOCK_MEDIUM_AND_ABOVE"
				},
				{
					category: "HARM_CATEGORY_DANGEROUS_CONTENT",
					threshold: "BLOCK_MEDIUM_AND_ABOVE"
				}
			]
		};
		
		// Realizar la solicitud a la API
		const endpoint = GEMINI_CONFIG.endpoints[mode];
		const response = await fetch(
			endpoint,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-goog-api-key": GEMINI_CONFIG.apiKey
				},
				body: JSON.stringify(requestBody)
			}
		);
		
		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.error?.message || `Error HTTP: ${response.status}`);
		}
		
		const data = await response.json();
		
		// Extraer el texto de la respuesta
		const assistantMessage = data.candidates[0].content.parts[0].text;
		
		// Agregar la respuesta al historial
		conversationHistory.push({
			role: "model",
			parts: [{ text: assistantMessage }]
		});
		
		return assistantMessage;
		
	} catch (error) {
		console.error("Error al comunicarse con Gemini:", error);
		throw error;
	}
}

// Función para limpiar el historial cuando se cambia de modo
function clearConversationHistory() {
	conversationHistory = [];
}

// Función para copiar el contenido del mensaje con formato compatible con Word
async function copyMessageContent(paragraph, button) {
	try {
		// Obtener el HTML del párrafo
		const htmlContent = paragraph.innerHTML;
		
		// Crear una versión de texto plano limpia
		const tempDiv = document.createElement('div');
		tempDiv.innerHTML = htmlContent;
		const textContent = tempDiv.textContent || tempDiv.innerText || '';
		
		// Crear un blob con formato HTML para el portapapeles
		const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
		const textBlob = new Blob([textContent], { type: 'text/plain' });
		
		// Usar la API moderna del portapapeles
		if (navigator.clipboard && window.ClipboardItem) {
			const clipboardItem = new ClipboardItem({
				'text/html': htmlBlob,
				'text/plain': textBlob
			});
			
			await navigator.clipboard.write([clipboardItem]);
		} else {
			// Fallback para navegadores más antiguos
			await navigator.clipboard.writeText(textContent);
		}
		
		// Feedback visual
		const originalText = button.innerHTML;
		button.innerHTML = '<span class="copy-icon"></span>¡Copiado!';
		button.classList.add('copied');
		
		setTimeout(() => {
			button.innerHTML = originalText;
			button.classList.remove('copied');
		}, 2000);
		
	} catch (error) {
		console.error('Error al copiar:', error);
		
		// Feedback de error
		const originalText = button.innerHTML;
		button.innerHTML = '<span class="copy-icon"></span>Error';
		button.style.borderColor = 'var(--danger)';
		button.style.color = 'var(--danger)';
		
		setTimeout(() => {
			button.innerHTML = originalText;
			button.style.borderColor = '';
			button.style.color = '';
		}, 2000);
	}
}

// ============================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ============================================

document.addEventListener("DOMContentLoaded", () => {
	// Inicializar sistema de sonido
	SOUND_EFFECTS.init();
	
	// Inicializar música de fondo
	BACKGROUND_MUSIC.init();
	
	// Estado de la aplicación
	let pendingFiles = [];
	let currentMode = "basico";
	let isProcessing = false;
	let dragDepth = 0;
	let promptBaseHeight = null;
	let composerBaseMarginTop = null;
	let isChatExpanded = false;
	
	// ============================================
	// MANEJO DE PANTALLA DE BIENVENIDA
	// ============================================
	const welcomeScreen = document.getElementById("welcome-screen");
	const ribbonField = document.querySelector(".ribbon-field");
	const welcomeLogoBtn = document.getElementById("welcome-logo-btn");
	const welcomeTitle = document.querySelector(".welcome-title");
	const welcomeSubtitle = document.querySelector(".welcome-subtitle");
	const loadingBar = document.querySelector(".loading-bar");
	const welcomeClickText = document.querySelector(".welcome-click-text");
	
	// Manejar click en el joystick para iniciar
	if (welcomeLogoBtn) {
		welcomeLogoBtn.addEventListener("click", () => {
			// Ocultar el texto de click y el botón
			if (welcomeClickText) welcomeClickText.style.display = "none";
			
			// Deshabilitar el botón
			welcomeLogoBtn.style.pointerEvents = "none";
			welcomeLogoBtn.style.cursor = "default";
			
			// Iniciar la música con fade
			BACKGROUND_MUSIC.play();
			
			// Mostrar el resto de elementos con animaciones
			if (welcomeTitle) welcomeTitle.style.display = "block";
			if (welcomeSubtitle) welcomeSubtitle.style.display = "block";
			if (loadingBar) loadingBar.style.display = "block";
			
			// Inicializar la aplicación después de 10 segundos
			setTimeout(() => {
				// Ocultar pantalla de bienvenida con animación
				welcomeScreen.classList.add("fade-out");
				
				// Esperar a que termine la animación antes de inicializar
				setTimeout(() => {
					welcomeScreen.style.display = "none";
					// Establecer el modo por defecto (basico)
					initializeApp("basico");
				}, 600);
			}, 10000);
		});
	}
	
	// Función para inicializar la aplicación con el modo seleccionado
	function initializeApp(selectedMode) {
		// Establecer el modo inicial
		currentMode = selectedMode;
		
		// Mostrar la aplicación principal y cintas con animación
		setTimeout(() => {
			appShell.classList.add("visible");
			if (ribbonField) {
				ribbonField.classList.add("visible");
			}
		}, 100);
		
		// Inicializar la aplicación
		switchMode(selectedMode);
	}
	
	// ============================================
	// FIN MANEJO DE PANTALLA DE BIENVENIDA
	// ============================================
	
	// Referencias a elementos del DOM
	const appShell = document.querySelector(".app-shell");
	const tabs = Array.from(document.querySelectorAll("[data-role-tab]"));
	const chatPanel = document.getElementById("chat-panel");
	const chatHistoryWrapper = document.querySelector(".chat-history-wrapper");
	const chatHistory = document.querySelector(".chat-history");
	const chatExpandToggle = document.querySelector(".chat-expand-toggle");
	const quickActions = document.querySelector(".quick-actions");
	const composerForm = document.getElementById("composer-form");
	const promptField = document.getElementById("prompt");
	const fileInput = document.getElementById("file-input");
	const attachmentList = document.querySelector(".attachment-list");
	const sendButton = document.querySelector(".send-btn");
	const clipButton = document.querySelector(".clip-btn");

	// Placeholder for expanded chat position
	const chatHistoryPlaceholder = document.createElement("div");
	chatHistoryPlaceholder.className = "chat-history-placeholder";
	chatHistoryPlaceholder.setAttribute("aria-hidden", "true");
	chatHistoryPlaceholder.style.display = "none";

	// ============================================
	// FUNCIONES DE UTILIDAD
	// ============================================

	// Función para ajustar automáticamente el tamaño del textarea
	function autoResizePrompt() {
		if (!promptField) return;
		
		promptField.style.height = "auto";
		const lineHeight = parseInt(getComputedStyle(promptField).lineHeight, 10) || 20;
		const maxLines = 6;
		const maxHeight = lineHeight * maxLines + 12;
		const newHeight = Math.min(promptField.scrollHeight, maxHeight);
		
		promptField.style.height = newHeight + "px";
		
		if (promptBaseHeight === null) {
			promptBaseHeight = newHeight;
			if (composerForm) {
				composerBaseMarginTop = parseFloat(getComputedStyle(composerForm).marginTop) || 0;
			}
		}
		
		if (composerForm && composerBaseMarginTop !== null && promptBaseHeight !== null) {
			const delta = Math.max(0, newHeight - promptBaseHeight);
			composerForm.style.marginTop = `${composerBaseMarginTop - delta}px`;
		}
		
		if (promptField.scrollHeight > maxHeight) {
			promptField.classList.add("prompt-overflow");
		} else {
			promptField.classList.remove("prompt-overflow");
		}
	}

	// Restablecer el campo de texto
	function resetPromptField() {
		promptField.value = "";
		autoResizePrompt();
	}

	// Renderizar las acciones rápidas según el modo
	function renderQuickActions(mode) {
		const config = DIAGNOSTIC_CONFIG[mode];
		quickActions.innerHTML = "";
		
		config.quickActions.forEach((action, index) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "quick-card";
			button.dataset.template = action.prompt;
			
			const subtext = action.description 
				? `<span class="card-subtext">${action.description}</span>` 
				: "";
			
			button.innerHTML = `<span class="card-title">${action.title}</span>${subtext}`;
			
			// Agregar animación escalonada
			button.style.animation = `slideUp 320ms ease both ${index * 80}ms`;
			
			quickActions.appendChild(button);
		});
	}

	// Agregar mensaje al historial de chat
	function appendMessage(direction, text, attachments = [], showCopyButton = true) {
		const message = document.createElement("div");
		message.className = `message ${direction}`;
		
		const bubble = document.createElement("div");
		bubble.className = "bubble";
		
		const paragraph = document.createElement("p");
		paragraph.innerHTML = sanitizeText(text);
		bubble.appendChild(paragraph);
		
		// Agregar vista previa de archivos adjuntos
		if (attachments.length) {
			const preview = document.createElement("div");
			preview.className = "attachment-preview";
			
			attachments.forEach((file) => {
				const badge = document.createElement("span");
				badge.textContent = `📎 ${file.name} · ${formatFileSize(file.size)}`;
				preview.appendChild(badge);
			});
			
			bubble.appendChild(preview);
		}
		
		// Agregar botón de copiar solo para mensajes incoming (de la IA) y si showCopyButton es true
		if (direction === "incoming" && showCopyButton) {
			const copyButton = document.createElement("button");
			copyButton.type = "button";
			copyButton.className = "copy-btn";
			copyButton.innerHTML = '<span class="copy-icon"></span>Copiar';
			
			copyButton.addEventListener("click", () => {
				SOUND_EFFECTS.playClick();
				copyMessageContent(paragraph, copyButton);
			});
			
			bubble.appendChild(copyButton);
		}
		
		// Agregar avatar solo para mensajes entrantes
		if (direction === "incoming") {
			const avatar = document.createElement("div");
			avatar.className = "avatar";
			avatar.textContent = "AI";
			message.append(avatar, bubble);
		} else {
			message.appendChild(bubble);
		}
		
		chatHistory.appendChild(message);
		chatHistory.scrollTo({ 
			top: chatHistory.scrollHeight, 
			behavior: "smooth" 
		});
		
		return bubble;
	}

	// Agregar mensaje de carga con animación
	function appendLoadingMessage() {
		const message = document.createElement("div");
		message.className = "message incoming";
		message.id = "loading-message";
		
		const avatar = document.createElement("div");
		avatar.className = "avatar";
		avatar.textContent = "AI";
		
		const bubble = document.createElement("div");
		bubble.className = "bubble";
		
		const paragraph = document.createElement("p");
		paragraph.innerHTML = "Procesando tu solicitud<span class='loading-dots'>...</span>";
		bubble.appendChild(paragraph);
		
		message.append(avatar, bubble);
		chatHistory.appendChild(message);
		chatHistory.scrollTo({ 
			top: chatHistory.scrollHeight, 
			behavior: "smooth" 
		});
		
		// Agregar estilos de animación si no existen
		if (!document.getElementById('loading-animation-styles')) {
			const style = document.createElement('style');
			style.id = 'loading-animation-styles';
			style.textContent = `
				.loading-dots {
					display: inline-block;
					animation: loadingDots 1.4s infinite;
				}
				@keyframes loadingDots {
					0%, 20% { content: '.'; }
					40% { content: '..'; }
					60%, 100% { content: '...'; }
				}
			`;
			document.head.appendChild(style);
		}
		
		return message;
	}

	// Remover mensaje de carga
	function removeLoadingMessage() {
		const loadingMsg = document.getElementById("loading-message");
		if (loadingMsg) {
			loadingMsg.remove();
		}
	}

	// Renderizar Markdown básico
	function renderMarkdown(text) {
		// Escapar HTML primero para prevenir XSS
		const div = document.createElement("div");
		div.textContent = text;
		let safe = div.innerHTML;
		
		// Aplicar formato Markdown
		// Negrita: **texto** o __texto__
		safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
		safe = safe.replace(/__(.+?)__/g, '<strong>$1</strong>');
		
		// Cursiva: *texto* o _texto_
		safe = safe.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
		safe = safe.replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, '<em>$1</em>');
		
		// Código inline: `código`
		safe = safe.replace(/`(.+?)`/g, '<code>$1</code>');
		
		// Títulos: ### Título
		safe = safe.replace(/^### (.+)$/gm, '<h3>$1</h3>');
		safe = safe.replace(/^## (.+)$/gm, '<h2>$1</h2>');
		safe = safe.replace(/^# (.+)$/gm, '<h1>$1</h1>');
		
		// Listas no ordenadas: - item o * item
		safe = safe.replace(/^[\-\*] (.+)$/gm, '<li>$1</li>');
		// Envolver listas en <ul>
		safe = safe.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
		
		// Listas ordenadas: 1. item
		safe = safe.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
		
		// Saltos de línea
		safe = safe.replace(/\n/g, '<br>');
		
		return safe;
	}

	// Sanitizar texto para prevenir XSS (mantener para compatibilidad)
	function sanitizeText(text) {
		return renderMarkdown(text);
	}

	// Formatear tamaño de archivo
	function formatFileSize(bytes) {
		if (!bytes) return "0 B";
		const units = ["B", "KB", "MB", "GB"];
		const exponent = Math.min(
			Math.floor(Math.log(bytes) / Math.log(1024)), 
			units.length - 1
		);
		const size = bytes / Math.pow(1024, exponent);
		return `${size.toFixed(size >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
	}

	// Reiniciar conversación al cambiar de modo
	function resetConversation(mode) {
		chatHistory.innerHTML = "";
		clearConversationHistory();
		appendMessage("incoming", DIAGNOSTIC_CONFIG[mode].welcome, [], false);
	}

	// Agregar archivos a la lista de pendientes
	function addFiles(files) {
		const safeFiles = Array.from(files).filter(
			(file) => ACCEPTED_TYPES.has(file.type) || file.type === ""
		);
		
		safeFiles.forEach((file) => {
			const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
			pendingFiles.push({ id, file });
		});
		
		renderAttachmentList();
	}

	// Renderizar lista de archivos adjuntos
	function renderAttachmentList() {
		attachmentList.innerHTML = "";
		
		pendingFiles.forEach(({ id, file }) => {
			const item = document.createElement("li");
			item.className = "attachment-chip";
			item.dataset.id = id;
			
			const ext = (file.name.split(".").pop() || "FILE").toUpperCase();
			item.innerHTML = `
				<span>${ext}</span>
				${file.name}
				<button type="button" class="chip-remove" title="Eliminar archivo">×</button>
			`;
			
			attachmentList.appendChild(item);
		});
	}

	// Limpiar archivos pendientes
	function clearPendingFiles() {
		pendingFiles = [];
		renderAttachmentList();
		fileInput.value = "";
	}

	// Mostrar error en el chat
	function showError(errorMessage) {
		appendMessage("incoming", `⚠️ Error: ${errorMessage}. Por favor, intenta nuevamente.`);
	}

	function isFileDrag(event) {
		return Array.from(event.dataTransfer?.types ?? []).includes("Files");
	}

	// Toggle chat expanded state
	function setChatExpanded(expanded) {
		if (!chatHistoryWrapper || !chatHistory) return;
		isChatExpanded = expanded;
		
		if (expanded) {
			const wrapperRect = chatHistoryWrapper.getBoundingClientRect();
			chatHistoryPlaceholder.style.display = "block";
			chatHistoryPlaceholder.style.height = `${wrapperRect.height}px`;
			chatHistoryPlaceholder.style.marginBottom = getComputedStyle(chatHistoryWrapper).marginBottom;
			
			if (chatHistoryWrapper.parentElement && !chatHistoryPlaceholder.parentElement) {
				chatHistoryWrapper.parentElement.insertBefore(chatHistoryPlaceholder, chatHistoryWrapper);
			}
			
			if (chatHistoryWrapper.parentElement !== document.body) {
				document.body.appendChild(chatHistoryWrapper);
			}
		} else {
			chatHistoryPlaceholder.style.display = "none";
			chatHistoryPlaceholder.style.height = "0px";
			chatHistoryPlaceholder.style.marginBottom = "0px";
			
			if (chatHistoryPlaceholder?.parentElement) {
				chatHistoryPlaceholder.parentElement.insertBefore(chatHistoryWrapper, chatHistoryPlaceholder);
				chatHistoryPlaceholder.remove();
			}
		}
		
		chatHistoryWrapper.classList.toggle("is-expanded", expanded);
		document.body.classList.toggle("chat-history-expanded", expanded);
		
		if (chatExpandToggle) {
			chatExpandToggle.setAttribute("aria-pressed", String(expanded));
			chatExpandToggle.setAttribute(
				"aria-label",
				expanded ? "Salir de vista extendida" : "Activar vista extendida"
			);
			chatExpandToggle.innerHTML = expanded
				? '<span aria-hidden="true">⤡</span>'
				: '<span aria-hidden="true">⤢</span>';
		}
	}

	// Cambiar entre modos (basico/avanzado)
	function switchMode(mode) {
		if (!DIAGNOSTIC_CONFIG[mode]) return;
		
		currentMode = mode;
		appShell.dataset.mode = mode;
		chatPanel.setAttribute("aria-labelledby", `tab-${mode}`);
		
		tabs.forEach((tab) => {
			const isActive = tab.dataset.roleTab === mode;
			tab.classList.toggle("is-active", isActive);
			tab.setAttribute("aria-selected", String(isActive));
			tab.setAttribute("tabindex", isActive ? "0" : "-1");
		});
		
		promptField.placeholder = DIAGNOSTIC_CONFIG[mode].placeholder;
		resetPromptField();
		renderQuickActions(mode);
		resetConversation(mode);
		promptField.focus({ preventScroll: true });
	}

	// ============================================
	// EVENT LISTENERS
	// ============================================

	// Cambio de pestañas (tabs)
	tabs.forEach((tab) => {
		tab.addEventListener("click", () => {
			SOUND_EFFECTS.playSwitch();
			switchMode(tab.dataset.roleTab);
		});
		
		tab.addEventListener("keydown", (event) => {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				SOUND_EFFECTS.playSwitch();
				switchMode(tab.dataset.roleTab);
			}
		});
	});

	// Clic en tarjetas de acciones rápidas
	quickActions.addEventListener("click", (event) => {
		const button = event.target.closest(".quick-card");
		if (!button) return;
		
		SOUND_EFFECTS.playClick();
		
		// Agregar clase clicked para animación
		button.classList.add("clicked");
		setTimeout(() => button.classList.remove("clicked"), 500);
		
		const template = button.dataset.template ?? "";
		const prepared = `${template.trim()}\n\n`;
		
		promptField.value = prepared;
		autoResizePrompt();
		promptField.dispatchEvent(new Event("input"));
		promptField.focus({ preventScroll: true });
		
		requestAnimationFrame(() => {
			const cursor = promptField.value.length;
			promptField.setSelectionRange(cursor, cursor);
		});
	});

	// Envío del formulario con integración de Gemini
	composerForm.addEventListener("submit", async (event) => {
		event.preventDefault();
		
		// Prevenir envíos múltiples
		if (isProcessing) return;
		
		const text = promptField.value.trim();
		
		if (!text && pendingFiles.length === 0) {
			SOUND_EFFECTS.playError();
			promptField.focus({ preventScroll: true });
			promptField.classList.add("input-error");
			setTimeout(() => promptField.classList.remove("input-error"), 600);
			return;
		}
		
		// Reproducir sonido de envío
		SOUND_EFFECTS.playSend();
		
		// Marcar como procesando
		isProcessing = true;
		sendButton.disabled = true;
		
		// Mostrar mensaje del usuario
		const userMessage = text || "Necesito que atiendas la acción solicitada con la información proporcionada.";
		const filesForDisplay = pendingFiles.map(({ file }) => file);
		
		appendMessage("outgoing", userMessage, filesForDisplay);
		
		// Guardar referencia de los archivos antes de limpiar
		const filesToSend = [...filesForDisplay];
		
		// Limpiar campos
		resetPromptField();
		clearPendingFiles();
		
		// Mostrar indicador de carga
		const loadingMessage = appendLoadingMessage();
		
		try {
			// Enviar a Gemini
			const response = await sendToGemini(userMessage, filesToSend, currentMode);
			
			// Remover mensaje de carga
			removeLoadingMessage();
			
			// Reproducir sonido de éxito
			SOUND_EFFECTS.playSuccess();
			
			// Mostrar respuesta de Gemini
			appendMessage("incoming", response);
			
		} catch (error) {
			// Remover mensaje de carga
			removeLoadingMessage();
			
			// Reproducir sonido de error
			SOUND_EFFECTS.playError();
			
			// Mostrar error
			console.error("Error al comunicarse con Gemini:", error);
			showError(error.message || "No se pudo conectar con el servicio de IA");
		} finally {
			// Desbloquear el envío
			isProcessing = false;
			sendButton.disabled = false;
		}
	});

	// Eliminar archivos adjuntos
	attachmentList.addEventListener("click", (event) => {
		const button = event.target.closest(".chip-remove");
		if (!button) return;
		
		SOUND_EFFECTS.playRemove();
		
		const id = button.parentElement?.dataset.id;
		pendingFiles = pendingFiles.filter((entry) => entry.id !== id);
		renderAttachmentList();
	});

	// Drag and drop en todo el panel de conversación
	chatPanel.addEventListener("dragenter", (event) => {
		if (!isFileDrag(event)) return;
		event.preventDefault();
		dragDepth += 1;
		chatPanel.classList.add("drop-active");
	});

	chatPanel.addEventListener("dragover", (event) => {
		if (!isFileDrag(event)) return;
		event.preventDefault();
	});

	chatPanel.addEventListener("dragleave", (event) => {
		if (!isFileDrag(event)) return;
		dragDepth = Math.max(0, dragDepth - 1);
		if (dragDepth === 0) {
			chatPanel.classList.remove("drop-active");
		}
	});

	chatPanel.addEventListener("drop", (event) => {
		if (!isFileDrag(event)) return;
		event.preventDefault();
		dragDepth = 0;
		chatPanel.classList.remove("drop-active");
		
		if (event.dataTransfer?.files?.length) {
			SOUND_EFFECTS.playAttach();
			addFiles(event.dataTransfer.files);
		}
	});

	// Selección de archivos mediante input
	fileInput.addEventListener("change", (event) => {
		const { files } = event.target;
		if (files?.length) {
			SOUND_EFFECTS.playAttach();
			addFiles(files);
		}
	});

	clipButton?.addEventListener("click", () => {
		SOUND_EFFECTS.playClick();
		fileInput?.click();
	});

	// Expand toggle click handler
	chatExpandToggle?.addEventListener("click", () => {
		SOUND_EFFECTS.playClick();
		setChatExpanded(!isChatExpanded);
	});

	// Close expanded view on Escape
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && isChatExpanded) {
			setChatExpanded(false);
		}
	});

	// Auto-resize del textarea al escribir
	promptField.addEventListener("input", autoResizePrompt);

	// Efecto de sonido al escribir (estilo Animal Crossing)
	promptField.addEventListener("input", (event) => {
		// Solo reproducir sonido si se agregó texto (no al borrar)
		if (event.inputType && event.inputType.includes('insert')) {
			SOUND_EFFECTS.playTyping();
		}
	});

	// Enviar con Enter (Shift+Enter para nueva línea)
	promptField.addEventListener("keydown", (event) => {
		if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault();
			composerForm.requestSubmit();
		}
	});

	// ============================================
	// EFECTOS DE SONIDO HOVER
	// ============================================
	
	// Agregar sonido hover a todos los botones
	const addHoverSound = (selector) => {
		document.querySelectorAll(selector).forEach(element => {
			element.addEventListener("mouseenter", () => {
				SOUND_EFFECTS.playHover();
			});
		});
	};

	// Agregar hover sounds a elementos interactivos
	addHoverSound(".tab");
	addHoverSound(".quick-card");
	addHoverSound(".composer-btn");
	addHoverSound(".copy-btn");
	addHoverSound(".chip-remove");
	addHoverSound(".chat-expand-toggle");

	// Observar cambios en quick-actions y attachment-list para agregar hover sounds a elementos dinámicos
	const observer = new MutationObserver(() => {
		addHoverSound(".quick-card");
		addHoverSound(".copy-btn");
		addHoverSound(".chip-remove");
	});

	observer.observe(quickActions, { childList: true, subtree: true });
	observer.observe(attachmentList, { childList: true, subtree: true });
	observer.observe(chatHistory, { childList: true, subtree: true });

	// ============================================
	// INICIALIZACIÓN
	// ============================================
	// La inicialización ahora se ejecuta desde initializeApp() 
	// después de que el usuario seleccione su rol en la pantalla de bienvenida
	autoResizePrompt();
	// renderQuickActions y resetConversation se ejecutan en switchMode()
	// que es llamado desde initializeApp() cuando se selecciona el rol
});