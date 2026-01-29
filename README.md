# IA-Emulator

Sistema especializado en diagnóstico técnico de errores de emulación.

## 🎮 Descripción

IA-Emulator es una herramienta de diagnóstico inteligente que utiliza IA (Gemini) para analizar y resolver problemas en emuladores de videojuegos. El sistema identifica errores, incompatibilidades y fallos gráficos, proporcionando soluciones paso a paso.

## ✨ Características

### Modos de Diagnóstico

1. **Modo Básico** 🔍
   - Diagnóstico general de errores
   - Interfaz amigable para usuarios sin conocimientos técnicos profundos
   - Soluciones paso a paso claras y directas
   - Casos de uso rápidos predefinidos

2. **Modo Avanzado** ⚙️
   - Análisis técnico profundo
   - Interpretación de logs y stack traces
   - Diagnóstico de APIs gráficas (Vulkan, DirectX, OpenGL)
   - Comandos de terminal y configuraciones específicas

### Capacidades de Diagnóstico

- **Errores de carga o crash**: Emulador no inicia o se cierra inesperadamente
- **Problemas gráficos**: Glitches visuales, texturas incorrectas, errores de renderizado
- **Bajo rendimiento**: Lentitud, FPS bajos o stuttering
- **Incompatibilidades**: Problemas con BIOS, archivos faltantes o configuración incorrecta

## 🔧 Emuladores Soportados

El sistema puede diagnosticar problemas en emuladores como:
- RetroArch
- RPCS3 (PlayStation 3)
- Dolphin (GameCube/Wii)
- Citra (Nintendo 3DS)
- Yuzu (Nintendo Switch)
- PCSX2 (PlayStation 2)
- Xenia (Xbox 360)
- Y muchos más...

## 📸 Archivos Aceptados

El sistema acepta los siguientes tipos de archivo:
- **Capturas de pantalla**: `.png`, `.jpg`, `.jpeg`, `.webp`, `.bmp`
- **Logs de error**: `.txt`, `.log`

## 🚀 Uso

1. **Selecciona el modo de diagnóstico** (Básico o Avanzado)
2. **Describe el problema**:
   - Nombre y versión del emulador
   - Descripción del error o comportamiento anormal
   - Sistema operativo y hardware
3. **Adjunta archivos** (opcional):
   - Capturas de pantalla del error
   - Logs del emulador
4. **Recibe el diagnóstico** con:
   - Identificación del problema
   - Causa probable
   - Solución paso a paso
   - Nivel de confianza del diagnóstico

## 📊 Estructura del Diagnóstico

Cada respuesta incluye:

```
**DIAGNÓSTICO**
Identificación del problema principal y su naturaleza técnica.

**CAUSA PROBABLE**
Explicación de las razones técnicas del fallo.

**SOLUCIÓN PASO A PASO**
Instrucciones claras, numeradas y accionables.

**NIVEL DE CONFIANZA**
Alto (90-100%), Medio (60-89%) o Bajo (< 60%)
```

## 🔐 Seguridad

- La API Key de Gemini está protegida y no se expone en el frontend
- Todas las comunicaciones se realizan de forma segura
- Los archivos se procesan únicamente para el diagnóstico

## 🛠️ Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **IA**: Google Gemini 2.5 Flash
- **API**: Generative Language API de Google

## 💡 Consejos para Mejores Resultados

- Indica el nombre y versión exacta del emulador
- Describe el error o comportamiento anormal con detalle
- Menciona tu sistema operativo y hardware
- Adjunta capturas de pantalla si es posible
- Incluye mensajes de error completos

## 📝 Notas de Desarrollo

Este proyecto fue transformado de un asistente académico a un sistema especializado en diagnóstico de emuladores, manteniendo:
- La arquitectura modular original
- La integración con Gemini API
- El sistema de archivos adjuntos
- La interfaz conversacional

### Cambios Realizados

1. **Configuración**: `ROLE_CONFIG` → `DIAGNOSTIC_CONFIG`
2. **Modos**: `estudiante/docente` → `basico/avanzado`
3. **Prompts del sistema**: Adaptados para diagnóstico técnico de emuladores
4. **Tipos de archivo**: PDF/Office → Imágenes/Logs
5. **Interfaz**: Textos y placeholders actualizados
6. **Estilos**: Colores y referencias actualizados

## 🎯 Futuras Mejoras

- Integración con bases de datos de problemas conocidos
- Sistema de votación de soluciones
- Historial de diagnósticos
- Exportación de soluciones a PDF
- Soporte multiidioma
