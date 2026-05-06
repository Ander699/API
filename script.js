// ============================================
// SECCIÓN 1: CONFIGURACIÓN GLOBAL
// ============================================

/*
    BASE_URL: Parte común de todas las URLs de la API.
    Las APIs suelen tener una URL base y endpoints específicos.
    Ejemplo: BASE_URL + "President" = "https://api-colombia.com/api/v1/President"
*/
const BASE_URL = 'https://api-colombia.com/api/v1/';

/*
    datosActuales: Variable global (accesible desde cualquier función).
    Guarda los datos originales que vienen de la API.
    Necesitamos guardarlos para poder filtrar después sin volver a pedirlos.
*/
let datosActuales = [];

// ============================================
// SECCIÓN 2: REFERENCIAS AL DOM
// ============================================
/*
    document.getElementById('id') busca un elemento HTML por su atributo id.
    Guardamos la referencia en una constante para no buscarla cada vez.
    Es más eficiente buscar una vez y reutilizar.
*/

const loadingEl      = document.getElementById('loading');
const errorEl        = document.getElementById('error');
const errorMsgEl     = document.getElementById('error-msg');
const tipoSelect     = document.getElementById('tipo-busqueda');
const inputBuscar    = document.getElementById('input-buscar');
const btnCargar      = document.getElementById('btn-cargar');
const contadorEl     = document.getElementById('contador');
const resultadosEl   = document.getElementById('resultados');

// ============================================
// SECCIÓN 3: FUNCIÓN PRINCIPAL - FETCH
// ============================================

/*
    async function: Declara una función asíncrona.
    "Asíncrona" significa que puede usar 'await' para esperar promesas
    sin bloquear la interfaz (el usuario sigue viendo la página).
*/
async function cargarDatos() {
    
    // --- PASO 3.1: Mostrar estado de carga ---
    /*
        Llamamos a mostrarLoading() para:
        - Mostrar el spinner
        - Ocultar errores anteriores
        - Limpiar resultados viejos
    */
    mostrarLoading();
    
    // --- PASO 3.2: Construir la URL ---
    /*
        tipoSelect.value obtiene el valor del <option> seleccionado.
        Ejemplo: si el usuario eligió "President", la URL será:
        "https://api-colombia.com/api/v1/President"
    */
    const tipo = tipoSelect.value;
    const url = BASE_URL + tipo;
    
    // --- PASO 3.3: Bloque try/catch para manejar errores ---
    /*
        try: Intenta ejecutar el código dentro.
        Si algo falla (red caída, servidor error, JSON malo),
        el control salta al catch() automáticamente.
    */
    try {
        
        // --- PASO 3.4: La petición HTTP ---
        /*
            fetch(url) envía una petición GET a la URL.
            Devuelve una "Promesa" (Promise) que representa la respuesta futura.
            await espera a que esa promesa se resuelva antes de seguir.
            MIENTRAS TANTO, el navegador sigue funcionando (no se congela).
        */
        const respuesta = await fetch(url);
        
        // --- PASO 3.5: Verificar si la respuesta es exitosa ---
        /*
            respuesta.ok es true si el código HTTP está entre 200-299.
            Códigos comunes:
              200 = OK (todo bien)
              404 = Not Found (URL no existe)
              500 = Internal Server Error (falló el servidor)
            Si NO es ok, lanzamos un error manual con throw.
        */
        if (!respuesta.ok) {
            throw new Error(`Error ${respuesta.status}: No se pudieron cargar los datos`);
        }
        
        // --- PASO 3.6: Convertir JSON a objeto JavaScript ---
        /*
            respuesta.json() es OTRO proceso asíncrono.
            La respuesta HTTP viene como texto plano (string).
            .json() lo convierte a objeto/array de JavaScript.
            También usamos await porque puede tardar.
        */
        const datos = await respuesta.json();
        
        // --- PASO 3.7: Normalizar los datos ---
        /*
            PROBLEMA: La API devuelve estructuras diferentes:
              - /President → array [{...}, {...}]
              - /Country/Colombia → objeto único {...}
            
            SOLUCIÓN: Array.isArray() verifica si es array.
            Si NO es array (es objeto único), lo metemos en un array [datos]
            para que siempre trabajemos con la misma estructura.
        */
        datosActuales = Array.isArray(datos) ? datos : [datos];
        
        // --- PASO 3.8: Mostrar en pantalla ---
        ocultarLoading();                    // Quita el spinner
        renderizar(datosActuales);           // Pinta las tarjetas
        actualizarContador(datosActuales.length); // Muestra "X resultados"
        
    // --- PASO 3.9: Manejar errores ---
    } catch (error) {
        /*
            error es un objeto con propiedad .message
            Mostramos el mensaje al usuario para que sepa qué pasó
        */
        mostrarError(error.message);
    }
}

// ============================================
// SECCIÓN 4: RENDERIZAR - Mostrar datos en HTML
// ============================================

/*
    Recibe un array de datos y crea tarjetas HTML para cada uno.
    Esta función NO sabe de dónde vienen los datos (API o filtro).
    Solo sabe recibir un array y pintarlo.
*/
function renderizar(lista) {
    
    // Limpiar contenedor (borra tarjetas anteriores)
    resultadosEl.innerHTML = '';
    
    // --- CASO ESPECIAL: Array vacío ---
    if (lista.length === 0) {
        resultadosEl.innerHTML = `
            <div class="sin-resultados">
                <span>🔍</span>
                <p>No se encontraron resultados</p>
            </div>
        `;
        return;  // Sale de la función, no ejecuta lo de abajo
    }
    
    // --- BUCLE: Recorrer cada elemento ---
    /*
        forEach ejecuta la función una vez por cada elemento.
        'item' es el elemento actual (presidente, región o país).
    */
    lista.forEach(item => {
        
        // Crear un <div> vacío en memoria (aún no visible)
        const tarjeta = document.createElement('div');
        
        // Agregar clase CSS 'tarjeta'
        tarjeta.className = 'tarjeta';
        
        // --- DECIDIR QUÉ PINTAR según el tipo seleccionado ---
        const tipo = tipoSelect.value;
        
        if (tipo === 'President') {
            /*
                innerHTML inserta HTML como string.
                Llamamos a una función que devuelve el HTML específico.
                Pasamos 'item' (el objeto del presidente actual).
            */
            tarjeta.innerHTML = renderPresidente(item);
            
        } else if (tipo === 'Region') {
            tarjeta.innerHTML = renderRegion(item);
            
        } else {
            // Country/Colombia: es un solo objeto, le agregamos clase extra
            tarjeta.className += ' tarjeta-pais';  // += agrega clase sin borrar
            tarjeta.innerHTML = renderPais(item);
        }
        
        // --- AGREGAR AL DOM ---
        /*
            appendChild toma el elemento 'tarjeta' (que está en memoria)
            y lo pega como hijo de 'resultadosEl' (que SÍ está visible).
            AHORA el usuario lo ve.
        */
        resultadosEl.appendChild(tarjeta);
    });
}

// ============================================
// SECCIÓN 5: RENDERIZADORES ESPECÍFICOS
// ============================================
/*
    Cada función recibe UN objeto y devuelve un string HTML.
    Usan template literals (backticks ``) para interpolar variables.
    Ej: `${p.name}` inserta el valor de p.name en el string.
*/

function renderPresidente(p) {
    /*
        || 'Sin nombre' → operador OR lógico.
        Si p.name es undefined/null/false/empty, usa el texto por defecto.
        Evita mostrar "undefined" feo en pantalla.
    */
    return `
        <h3>👤 ${p.name || 'Sin nombre'}</h3>
        <p><strong>Período:</strong> ${p.startPeriodDate || '?'} — ${p.endPeriodDate || '?'}</p>
        <p><strong>Partido:</strong> ${p.politicalParty || 'No registrado'}</p>
        ${
            // Operador ternario: ¿tiene descripción? Sí → muestra primeros 100 chars. No → nada.
            p.description ? `<p>${p.description.substring(0, 100)}...</p>` : ''
        }
        <span class="etiqueta">Presidente</span>
    `;
}

function renderRegion(r) {
    return `
        <h3>🗺️ ${r.name || 'Sin nombre'}</h3>
        <p><strong>ID:</strong> ${r.id}</p>
        ${r.description ? `<p>${r.description}</p>` : ''}
        <span class="etiqueta">Región</span>
    `;
}

function renderPais(c) {
    /*
        ?. (optional chaining): accede a propiedades anidadas seguro.
        Si c.flags es undefined, NO da error, devuelve undefined.
        || 'url-por-defecto' → fallback si no hay bandera.
    */
    const bandera = c.flags?.[1] || c.flags?.[0] || 'https://flagcdn.com/w640/co.png';
    
    /*
        toLocaleString('es-CO'): formatea números con separadores colombianos.
        Ej: 50882891 → "50.882.891"
    */
    return `
        <h3>📊 ${c.name || 'Colombia'}</h3>
        <img src="${bandera}" alt="Bandera" onerror="this.src='https://flagcdn.com/w640/co.png'">
        <p><strong>Capital:</strong> ${c.stateCapital || 'Bogotá'}</p>
        <p><strong>Población:</strong> ${c.population ? c.population.toLocaleString('es-CO') : 'No disponible'}</p>
        <p><strong>Superficie:</strong> ${c.surface ? c.surface.toLocaleString('es-CO') + ' km²' : 'No disponible'}</p>
        <p><strong>Moneda:</strong> ${c.currency || 'Peso colombiano'}</p>
        <p><strong>Idiomas:</strong> ${c.languages?.map(l => l.name).join(', ') || 'Español'}</p>
        <span class="etiqueta">País</span>
    `;
}

// ============================================
// SECCIÓN 6: FILTRAR - Búsqueda en tiempo real
// ============================================

function filtrarDatos() {
    
    // --- OBTENER TEXTO DEL INPUT ---
    /*
        .value: obtiene el texto que escribió el usuario.
        .toLowerCase(): convierte a minúsculas para comparación insensible.
            "Santos" → "santos" (igual que "santos")
        .trim(): quita espacios al inicio y final.
            "  santos  " → "santos"
    */
    const texto = inputBuscar.value.toLowerCase().trim();
    
    // --- CASO: input vacío ---
    if (texto === '') {
        // Mostrar todos los datos originales (sin filtrar)
        renderizar(datosActuales);
        actualizarContador(datosActuales.length);
        return;
    }
    
    // --- FILTRAR CON .filter() ---
    /*
        filter() crea un NUEVO array con los elementos que cumplan la condición.
        NO modifica el array original (datosActuales sigue intacto).
        
        La función dentro de filter() debe devolver true (incluir) o false (excluir).
    */
    const filtrados = datosActuales.filter(item => {
        
        // Preparar campos de búsqueda (minúsculas para comparar)
        const nombre   = (item.name || '').toLowerCase();
        const partido  = item.politicalParty ? item.politicalParty.toLowerCase() : '';
        const capital  = item.stateCapital ? item.stateCapital.toLowerCase() : '';
        
        // includes() devuelve true si el texto contiene la búsqueda
        // || OR lógico: basta que UNO sea true para incluir el elemento
        return nombre.includes(texto) || 
               partido.includes(texto) || 
               capital.includes(texto);
    });
    
    // --- MOSTRAR RESULTADOS FILTRADOS ---
    renderizar(filtrados);
    actualizarContador(filtrados.length);
}

// ============================================
// SECCIÓN 7: UTILIDADES AUXILIARES
// ============================================

/*
    Estas funciones controlan la visibilidad de elementos.
    classList es una API moderna para manipular clases CSS.
    .add('hidden') agrega la clase → display: none (por CSS)
    .remove('hidden') quita la clase → vuelve a ser visible
*/

function mostrarLoading() {
    loadingEl.classList.remove('hidden');   // Muestra spinner
    errorEl.classList.add('hidden');        // Oculta error anterior
    resultadosEl.innerHTML = '';            // Limpia resultados viejos
    contadorEl.textContent = '';            // Limpia contador
}

function ocultarLoading() {
    loadingEl.classList.add('hidden');      // Oculta spinner
}

function mostrarError(mensaje) {
    loadingEl.classList.add('hidden');      // Quita spinner
    errorEl.classList.remove('hidden');     // Muestra caja de error
    errorMsgEl.textContent = mensaje;       // Inserta texto del error
}

function actualizarContador(cantidad) {
    // options[selectedIndex] obtiene el <option> actualmente seleccionado
    // .text obtiene el texto visible (no el value)
    const tipo = tipoSelect.options[tipoSelect.selectedIndex].text;
    contadorEl.textContent = `${cantidad} resultado(s) de ${tipo}`;
}

// ============================================
// SECCIÓN 8: EVENT LISTENERS
// ============================================
/*
    addEventListener('evento', funcion) escucha eventos del usuario.
    Cuando el evento ocurre, ejecuta la función.
*/

// --- Evento 1: Clic en botón "Cargar" ---
btnCargar.addEventListener('click', cargarDatos);

// --- Evento 2: Escribir en el input ---
/*
    'input' se dispara CADA VEZ que el usuario presiona una tecla.
    Es "tiempo real": no necesita presionar Enter.
    e.target.value sería el texto, pero filtrarDatos() ya lo lee directamente.
*/
inputBuscar.addEventListener('input', filtrarDatos);

// --- Evento 3: Cambiar el <select> ---
tipoSelect.addEventListener('change', () => {
    inputBuscar.value = '';   // Limpiar búsqueda anterior
    cargarDatos();            // Cargar nueva categoría
});

// --- Evento 4: Página lista ---
/*
    'DOMContentLoaded' se dispara cuando el HTML terminó de cargar.
    Garantiza que todos los elementos existen antes de ejecutar JS.
    Es más seguro que poner el script al final del body (aunque ambos funcionan).
*/
document.addEventListener('DOMContentLoaded', cargarDatos);