# 🎫 Frontend React - Ticketmaster

Aplicación web en React que consume la API de Ticketmaster para buscar y mostrar eventos.

## 📋 Características

- ✅ Búsqueda de eventos por palabra clave
- ✅ Filtro por país
- ✅ Búsquedas rápidas (Conciertos, Fútbol, Teatro, Festivales)
- ✅ Vista de tarjetas con imágenes
- ✅ Modal con detalles completos del evento
- ✅ Enlace directo para comprar entradas
- ✅ Diseño responsive y moderno
- ✅ Animaciones suaves

## 🚀 Instalación

```powershell
# Navegar a la carpeta frontend
cd frontend

# Instalar dependencias
npm install
```

## ⚙️ Configuración

1. Obtén tu API Key de Ticketmaster:
   - Visita: https://developer.ticketmaster.com/
   - Regístrate gratuitamente
   - Copia tu API Key

2. Abre `src/App.jsx`

3. En la línea 6, reemplaza `TU_API_KEY_AQUI` con tu API Key:
   ```javascript
   const API_KEY = 'tu_api_key_real';
   ```

## 🏃 Ejecutar la aplicación

```powershell
# Modo desarrollo
npm run dev
```

La aplicación se abrirá en `http://localhost:5173`

## 📦 Construir para producción

```powershell
npm run build
```

Los archivos de producción se generarán en la carpeta `dist/`

## 🎨 Estructura del Proyecto

```
frontend/
├── index.html          # HTML principal
├── package.json        # Dependencias
├── vite.config.js      # Configuración de Vite
└── src/
    ├── main.jsx        # Punto de entrada
    ├── App.jsx         # Componente principal
    ├── App.css         # Estilos principales
    └── index.css       # Estilos globales
```

## 🛠️ Tecnologías utilizadas

- **React** 18 - Biblioteca de UI
- **Vite** - Build tool rápido
- **Axios** - Cliente HTTP para llamadas a la API
- **CSS3** - Estilos y animaciones

## 📱 Funcionalidades

### Búsqueda
- Campo de búsqueda por texto
- Selector de país
- Botones de búsqueda rápida

### Vista de Eventos
- Grid responsive de tarjetas
- Imagen del evento
- Nombre, fecha y hora
- Lugar y ciudad
- Precio (si está disponible)
- Badge "Disponible" para eventos a la venta

### Detalles del Evento
- Modal con información completa
- Imagen grande
- Descripción
- Todos los detalles (fecha, hora, lugar, dirección, precio)
- Categoría del evento
- Botón para comprar entradas (enlace a Ticketmaster)

## 🎯 Uso en la presentación

1. Muestra la búsqueda de eventos
2. Demuestra los filtros por país
3. Usa las búsquedas rápidas
4. Haz clic en un evento para mostrar el modal
5. Muestra el botón de comprar entradas


