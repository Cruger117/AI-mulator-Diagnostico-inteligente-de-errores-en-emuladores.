# Instrucciones de Prueba - IA-Emulator

## 🧪 Cómo Probar el Sistema

### 1. Abrir la Aplicación

Simplemente abre el archivo `index.html` en tu navegador web moderno (Chrome, Firefox, Edge, Safari).

### 2. Selección de Modo

En la pantalla de bienvenida, verás dos opciones:
- **Básico** 🔍: Para diagnósticos generales
- **Avanzado** ⚙️: Para análisis técnico profundo

Selecciona el modo que prefieras para comenzar.

### 3. Casos de Prueba Sugeridos

#### Prueba 1: Error de Carga Básico
```
Emulador: RPCS3 versión 0.0.29
Error: El emulador se cierra inmediatamente al intentar cargar un juego
Sistema: Windows 11
```

#### Prueba 2: Problema Gráfico
```
Emulador: Dolphin 5.0
Problema: Las texturas aparecen borrosas y hay sombras negras extrañas
GPU: NVIDIA GTX 1660
Archivo adjunto: [Captura de pantalla del problema]
```

#### Prueba 3: Bajo Rendimiento
```
Emulador: Yuzu Early Access
FPS: 15-20 FPS (debería ser 60)
Hardware: Ryzen 5 3600, RTX 2060, 16GB RAM
Configuración: Resolución 1080p, sin mejoras gráficas
```

#### Prueba 4: Modo Avanzado - Análisis de Logs
```
Emulador: PCSX2 versión 1.7.4
Log de error:
[ERROR] Vulkan: vkCreateDevice failed with VK_ERROR_EXTENSION_NOT_PRESENT
[ERROR] Failed to initialize graphics backend
Sistema: Ubuntu 22.04, AMD Radeon RX 580
Driver: Mesa 23.0.4
```

### 4. Funcionalidades a Probar

#### ✅ Conversación
- [ ] El sistema responde a consultas relacionadas con emulación
- [ ] Rechaza consultas no relacionadas con emuladores
- [ ] Mantiene el contexto de la conversación
- [ ] Proporciona respuestas estructuradas

#### ✅ Adjuntar Archivos
- [ ] Botón de clip funciona para seleccionar archivos
- [ ] Drag & drop de imágenes funciona
- [ ] Muestra vista previa de archivos adjuntos
- [ ] Permite eliminar archivos antes de enviar

#### ✅ Acciones Rápidas
- [ ] Las 4 tarjetas de diagnóstico rápido funcionan
- [ ] Insertan el texto template en el campo de entrada
- [ ] El texto es editable después de insertarse

#### ✅ Cambio de Modo
- [ ] Pestañas "Básico" y "Avanzado" cambian correctamente
- [ ] Los colores cambian según el modo (azul/rojo)
- [ ] Los prompts y acciones rápidas cambian
- [ ] El historial se reinicia al cambiar de modo

#### ✅ Vista Expandida
- [ ] Botón de expandir chat funciona
- [ ] Chat se muestra en pantalla completa
- [ ] Botón de cerrar funciona
- [ ] ESC cierra la vista expandida

#### ✅ Botón Copiar
- [ ] Aparece en respuestas de la IA
- [ ] Copia el contenido al portapapeles
- [ ] Muestra feedback visual ("¡Copiado!")
- [ ] El formato se mantiene al pegar en Word

### 5. Estructura de Respuesta Esperada

Cada diagnóstico debe incluir:

```
**DIAGNÓSTICO**
[Identificación del problema]

**CAUSA PROBABLE**
[Explicación técnica]

**SOLUCIÓN PASO A PASO**
1. [Paso uno]
2. [Paso dos]
3. [Paso tres]

**NIVEL DE CONFIANZA**
[Alto/Medio/Bajo con porcentaje]
```

### 6. Verificación de Seguridad

- [ ] La API Key NO aparece en las herramientas de desarrollador
- [ ] Las llamadas a la API se realizan correctamente
- [ ] Los archivos adjuntos se procesan de forma segura
- [ ] No hay errores en la consola del navegador

### 7. Pruebas de Rechazo

El sistema debe rechazar consultas no relacionadas:

```
❌ "¿Cuál es la mejor receta de pizza?"
❌ "Explícame cómo funciona el motor de un coche"
❌ "Dame consejos para estudiar matemáticas"
```

Respuesta esperada:
> "Este sistema está diseñado exclusivamente para diagnosticar problemas de emulación. Por favor, reformula tu consulta enfocándola en errores o fallos de emuladores."

### 8. Pruebas de Responsividad

- [ ] Funciona en pantallas grandes (1920x1080)
- [ ] Funciona en tablets (768px)
- [ ] Funciona en móviles (375px)
- [ ] Los elementos se reorganizan correctamente

### 9. Compatibilidad de Navegadores

Probar en:
- [ ] Google Chrome (último)
- [ ] Mozilla Firefox (último)
- [ ] Microsoft Edge (último)
- [ ] Safari (si disponible)

### 10. Rendimiento

- [ ] La carga inicial es rápida (< 2 segundos)
- [ ] Las respuestas de la IA llegan en tiempo razonable (< 10 segundos)
- [ ] No hay lag al escribir en el textarea
- [ ] Las animaciones son fluidas

## 🐛 Reporte de Errores

Si encuentras algún problema, documenta:
1. Navegador y versión
2. Pasos para reproducir
3. Comportamiento esperado vs actual
4. Capturas de pantalla (si aplica)
5. Mensajes de error en consola

## ✅ Checklist Final

- [ ] Todas las funcionalidades básicas funcionan
- [ ] El sistema rechaza consultas no relacionadas
- [ ] Los diagnósticos son útiles y estructurados
- [ ] La interfaz es intuitiva y responsive
- [ ] No hay errores en consola
- [ ] La API Key está segura

---

**Nota**: Este sistema usa la API de Gemini, por lo que requiere conexión a internet para funcionar.
