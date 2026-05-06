# 🇨🇴 Explorador API Colombia

## Descripción

Página web sencilla que consume datos de la API pública [api-colombia.com](https://api-colombia.com/). Permite buscar información sobre **presidentes**, **regiones** e **información general de Colombia** en tiempo real.

El proyecto fue desarrollado como actividad académica para aprender el manejo básico de APIs con JavaScript.

---

## Tecnologías usadas

| Tecnología | Uso |
|------------|-----|
| **HTML5** | Estructura de la página |
| **CSS3** | Estilos visuales básicos |
| **JavaScript (ES6+)** | Lógica de la aplicación |
| **Fetch API** | Peticiones HTTP a la API |
| **api-colombia.com** | Fuente de datos |

---

## Instrucciones de uso

### Opción 1: Abrir directamente
1. Descarga o clona este repositorio
2. Abre el archivo `index.html` en tu navegador web
3. Selecciona una categoría del menú desplegable
4. Haz clic en **"Cargar datos"**
5. Escribe en el campo de texto para filtrar resultados

### Opción 2: Servidor local (recomendado)
```bash
# Con Python
python -m http.server 8000

# Con Node.js
npx serve .

# Con PHP
php -S localhost:8000