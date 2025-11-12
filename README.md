# 🎫 Ticketmaster - Proyecto de Ejemplo para Clase

Proyecto completo que integra la API:
1. **Frontend** - Aplicación web en React


## 📋 Requisitos previos

1. Obtener una API Key gratuita de Ticketmaster:
   - Visita: https://developer.ticketmaster.com/
   - Regístrate y obtén tu API Key
   - Copia la API Key

---

## 🎨 FRONTEND - Aplicación React 

### Instalación y configuración

```powershell
# Navegar a la carpeta frontend
cd frontend

# Instalar dependencias
npm install
```

### Configurar API Key

1. Abre `frontend/src/App.jsx`
2. En la línea 6, reemplaza `TU_API_KEY_AQUI` con tu API Key real:
   ```javascript
   const API_KEY = 'tu_api_key_real';
   ```

### Ejecutar

```powershell
# Modo desarrollo
npm run dev
```

Abre tu navegador en `http://localhost:5173`

### ✨ Características del Frontend

- ✅ Búsqueda de eventos en tiempo real
- ✅ Filtro por país (España, USA, México, etc.)
- ✅ Búsquedas rápidas (Conciertos, Fútbol, Teatro, Festivales)
- ✅ Vista de tarjetas con imágenes de alta calidad
- ✅ Modal con detalles completos del evento
- ✅ Enlace directo para comprar entradas
- ✅ Diseño responsive y moderno
- ✅ Animaciones suaves
- ✅ Colores degradados modernos

### 📸 Capturas de pantalla

La aplicación muestra:
- Header atractivo con título y descripción
- Buscador con input de texto y selector de país
- Botones de búsqueda rápida
- Grid de eventos con tarjetas informativas
- Modal emergente con todos los detalles

**[Ver documentación completa del Frontend](frontend/README.md)**


## 🛠️ Tecnologías utilizadas
- React 18
- Vite
- Axios
- CSS3 con gradientes y animaciones



## 📚 Documentación de Ticketmaster

Para más información sobre la API:
https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/

---

## 📁 Estructura del proyecto

```
TicketMaster/
├── frontend/              # Aplicación React
│   ├── src/
│   │   ├── App.jsx       # Componente principal
│   │   ├── App.css       # Estilos
│   │   └── main.jsx      # Entry point
│   ├── index.html
│   └── package.json
│
└── README.md             # Este archivo
```

---

## 🚀 Despliegue

### Frontend
```powershell
cd frontend
npm run build
# Los archivos estarán en frontend/dist/
```

### Backend
```powershell
npm start
```


Si tienes dudas, revisa:
- [Documentación del Frontend](frontend/README.md)
- [API de Ticketmaster](https://developer.ticketmaster.com/)
