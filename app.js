// ======================================================
// 🎨 EFECTO DEGRADADO HSL CON MOUSE MOVE (PALETA MELOCOTÓN/CANELA)
// ======================================================

document.addEventListener('mousemove', (e) => {
    // Obtenemos la altura de la ventana
    const viewportHeight = window.innerHeight;
    
    // Obtenemos la posición vertical del ratón (Y), normalizada de 0 a 1
    // 0 (arriba) a 1 (abajo)
    const normalizedY = e.clientY / viewportHeight;
    
    // Matiz (H): Fijo en 20. Representa el color coral/melocotón de tu paleta.
    const hue = 20; 
    
    // Saturación (S): Mantenemos un alto nivel, variando de 50% a 100% para vivacidad.
    const saturation = 50 + normalizedY * 50; // Rango de 50% (abajo) a 100% (arriba)
    
    // Luminosidad (L): Mapeamos para un cambio de oscuro a claro.
    // Ratón arriba (normalizedY=0) -> Luminosidad alta (claro, 80%)
    // Ratón abajo (normalizedY=1) -> Luminosidad media (oscuro, 50%)
    const luminosity = 80 - (normalizedY * 30); // Rango de 50% a 80%
    
    // Generamos el color HSL
    const color = `hsl(${hue}, ${saturation}%, ${luminosity}%)`;
    
    // Aplicamos al fondo del body
    document.body.style.backgroundColor = color;
});

// ======================================================
// /🎨 EFECTO DEGRADADO HSL CON MOUSE MOVE (PALETA MELOCOTÓN/CANELA)
// ======================================================


// ======================================================
// LÓGICA DEL FORMULARIO DE PEDIDO Y RESUMEN
// ======================================================

/** Utilidad: formatea a moneda MXN */
function toMXN(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

/** Utilidad: toma precio desde data-precio (en selects/checks) */
function getPrecioFromDataset(el) {
    const raw = el?.dataset?.precio;
    return raw ? Number(raw) : 0;
}

document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos que usaremos:
    const form = document.getElementById('formPedido');
    const outNombre = document.getElementById('outNombre');
    const outLista = document.getElementById('outLista');
    const outTotal = document.getElementById('outTotal');
    const btnConfirmar = document.getElementById('btnConfirmar');
    const confirmNombre = document.getElementById('confirmNombre');
    const nombreClienteInput = document.getElementById('nombreCliente'); // Nueva referencia

    // Función principal para calcular y mostrar el resumen
    const actualizarResumen = () => {
        // 1) Leemos campos base
        const nombre = nombreClienteInput.value.trim();
        const selModelo = document.getElementById('selModelo');
        const selTalla = document.getElementById('selTalla');
        const selColor = document.getElementById('selColor');
        const cantidad = Number(document.getElementById('inpCantidad')?.value || 0);

        // Si falta información, limpiamos el resumen y deshabilitamos el botón
        if (!nombre || !selModelo.value || !selTalla.value || !selColor.value || cantidad < 1) {
            outNombre.textContent = nombre || '—';
            outLista.innerHTML = '<li class="text-muted">Aún no has generado tu pedido.</li>';
            outTotal.textContent = '$0';
            btnConfirmar.disabled = true;
            return;
        }

        // 2) Precios base
        const optModelo = selModelo.options[selModelo.selectedIndex];
        const precioModelo = getPrecioFromDataset(optModelo); // precio unitario del modelo
        let total = precioModelo * cantidad;
        
        // 3) Extras / personalización
        const chkNombreNumero = document.getElementById('chkNombreNumero');
        const chkParcheLiga = document.getElementById('chkParcheLiga');

        const extrasSeleccionados = [];
        if (chkNombreNumero?.checked) {
            total += getPrecioFromDataset(chkNombreNumero) * cantidad; // costo por prenda
            extrasSeleccionados.push('Color y talla');
        }
        if (chkParcheLiga?.checked) {
            total += getPrecioFromDataset(chkParcheLiga) * cantidad; // costo por prenda
            extrasSeleccionados.push('Imagen personalizada');
        }

        // Campos condicionales (solo se muestran en resumen si tienen contenido)
        const inpNombre = document.getElementById('inpNombre')?.value.trim();
        const inpNumero = document.getElementById('inpNumero')?.value.trim();

        // 4) Envío e instrucciones
        const selEnvio = document.getElementById('selEnvio');
        const optEnvio = selEnvio.options[selEnvio.selectedIndex];
        const costoEnvio = getPrecioFromDataset(optEnvio);
        total += costoEnvio;

        const txtInstr = document.getElementById('txtInstrucciones')?.value.trim();

        // 5) Pintamos resumen
        outNombre.textContent = nombre;

        // Lista HTML del pedido
        const listItems = [
            `<li><strong>Modelo:</strong> ${selModelo.value} — ${toMXN(precioModelo)} c/u × ${cantidad}</li>`,
            `<li><strong>Talla:</strong> ${selTalla.value}</li>`,
            `<li><strong>Color:</strong> ${selColor.value}</li>`,
            `<li><strong>Extras:</strong> ${extrasSeleccionados.length ? extrasSeleccionados.join(', ') : 'Ninguno'}</li>`,
        ];

        if (inpNombre || inpNumero) {
            // Se asume que inpNombre es 'Nombre' e inpNumero es 'Color'
            listItems.push(`<li><strong>Personalización:</strong> ${inpNombre ? 'Nombre: ' + inpNombre : ''} ${inpNumero ? ' | Color: ' + inpNumero : ''}</li>`);
        }
        
        listItems.push(`<li><strong>Envío:</strong> ${selEnvio.value} — ${toMXN(costoEnvio)}</li>`);
        
        if (txtInstr) {
            listItems.push(`<li><strong>Instrucciones:</strong> ${txtInstr}</li>`);
        }

        outLista.innerHTML = listItems.join('');
        outTotal.textContent = toMXN(total);

        // Habilitamos confirmar y pasamos nombre al modal
        btnConfirmar.disabled = false;
        confirmNombre.textContent = nombre;
    };


    // Event Listeners: actualizar resumen al generar el pedido y al confirmar
    form?.addEventListener('submit', (e) => {
        e.preventDefault(); 
        actualizarResumen(); 
    });

    // Añadimos 'input' al formulario para que el resumen se actualice dinámicamente
    form?.addEventListener('input', actualizarResumen);

    btnConfirmar?.addEventListener('click', () => {
        confirmNombre.textContent = nombreClienteInput.value.trim() || 'Cliente';
    });


    // Reset: limpiar también el resumen
    form?.addEventListener('reset', () => {
        setTimeout(() => {
            outNombre.textContent = '—';
            outLista.innerHTML = '<li class="text-muted">Aún no has generado tu pedido.</li>';
            outTotal.textContent = '$0';
            btnConfirmar.disabled = true;
        }, 0);
    });

    // Inicializar el resumen al cargar la página
    actualizarResumen();
});


// ======================================================
// LÓGICA DE ACTIVIDADES DOM (Banner, Testimonios, Contacto)
// ======================================================

document.addEventListener('DOMContentLoaded', () => {
    // -------- Actividad 1: Banner con getElementById --------
    const banner = document.getElementById('banner');
    const btnPromo = document.getElementById('btnPromo');

    btnPromo?.addEventListener('click', () => {
        // Limpio posibles fondos previos del banner
        banner.classList.remove('bg-dark', 'bg-primary', 'bg-success', 'bg-info', 'bg-danger', 'bg-warning');
        // Aplico un nuevo color de fondo (warning = amarillo, definido en tus variables)
        banner.classList.add('bg-warning');
        // Ajusto contraste del texto
        banner.classList.remove('text-white');
        banner.classList.add('text-dark');
    });

    // -------- Actividad 2: Testimonios --------
    // 2.1 VIP en azul (text-primary) usando getElementsByClassName
    const vipItems = document.getElementsByClassName('testimonio-vip');
    for (const item of vipItems) {
        item.classList.add('text-primary'); // color azul/coral de Bootstrap
    }

    // 2.2 TODOS los párrafos en rojo (text-danger) usando getElementsByTagName
    const allParagraphs = document.getElementsByTagName('p');
    for (const p of allParagraphs) {
        // Nota: se agrega 'text-danger' a todos los <p> según la instrucción original
        p.classList.add('text-danger'); 
    }

    // -------- Actividad 3: Formulario de contacto --------
    // 3.1 Primer input de texto con querySelector
    const firstTextInput = document.querySelector('#formContacto input[type="text"]');
    firstTextInput?.classList.add('bg-success', 'bg-opacity-10'); 

    // 3.2 Todos los botones del formulario a btn-danger con querySelectorAll
    const contactoButtons = document.querySelectorAll('#formContacto button');
    contactoButtons.forEach(btn => {
        btn.classList.remove('btn-primary', 'btn-outline-secondary');
        btn.classList.add('btn-danger'); // Cambia a color rojo (danger)
    });

    // 3.3 Campo "nombre" via getElementsByName -> color de texto text-warning
    const nombreInputs = document.getElementsByName('nombre');
    if (nombreInputs.length > 0) {
        const nombreInput = nombreInputs[0];
        nombreInput.classList.add('text-warning'); // texto del input en amarillo/canela
        const label = document.querySelector('label[for="cNombre"]');
        label?.classList.add('text-warning');
    }
});


// ======================================================
// 🛒 LÓGICA DEL CARRITO DE COMPRAS INTERACTIVO (ACTIVIDAD)
// ======================================================

/**
 * Función para agregar un producto al carrito (Refleja en el DOM con estilo verde).
 * @param {string} nombreProducto - El nombre del producto a agregar.
 */
function agregarProducto(nombreProducto) {
    const lista = document.getElementById('listaCarrito');
    const mensaje = document.getElementById('mensajeAccion');
    const btnEliminar = document.getElementById('btnEliminar');

    // 1. Ocultar el mensaje de "Carrito vacío" si está visible
    const vacio = document.getElementById('carritoVacio');
    if (vacio) vacio.remove();

    // 2. Crear el nuevo elemento <li>
    const nuevoItem = document.createElement('li');
    // Utilizamos list-group-item-success (verde) para la acción de "Agregar"
    nuevoItem.className = 'list-group-item list-group-item-success d-flex justify-content-between align-items-center animate-in'; 
    nuevoItem.textContent = nombreProducto;
    
    // Opcional: Icono de producto añadido
    const iconSpan = document.createElement('span');
    iconSpan.innerHTML = '<i class="bi bi-cart-plus-fill"></i>';
    nuevoItem.appendChild(iconSpan);

    // 3. Agregar el elemento al inicio de la lista (prepend) para que sea el primero en verse
    lista.prepend(nuevoItem);

    // 4. Mostrar mensaje de acción (verde)
    mensaje.className = 'alert alert-success text-center';
    mensaje.textContent = `✅ ${nombreProducto} agregado.`;

    // 5. Habilitar el botón de eliminar
    btnEliminar.disabled = false;
}

/**
 * Función para eliminar el último producto agregado del carrito (Refleja en el DOM con estilo rojo).
 */
function eliminarProducto() {
    const lista = document.getElementById('listaCarrito');
    const mensaje = document.getElementById('mensajeAccion');
    const btnEliminar = document.getElementById('btnEliminar');
    
    // Obtenemos el primer elemento <li> (el más reciente, excluyendo el placeholder "Carrito vacío")
    const ultimoItem = lista.querySelector('li:not(#carritoVacio)');
    
    if (ultimoItem) {
        const nombreEliminado = ultimoItem.textContent.trim();
        
        // 1. Aplicar estilo rojo (danger) antes de eliminar
        ultimoItem.className = 'list-group-item list-group-item-danger d-flex justify-content-between align-items-center animate-out';

        // 2. Mostrar mensaje de acción (rojo)
        mensaje.className = 'alert alert-danger text-center';
        mensaje.textContent = `❌ ${nombreEliminado} eliminado.`;

        // 3. Eliminar el elemento después de un pequeño retraso (para que se vea el color rojo)
        setTimeout(() => {
            ultimoItem.remove();

            // 4. Si el carrito queda vacío, deshabilitar el botón y mostrar mensaje inicial
            if (lista.children.length === 0) {
                btnEliminar.disabled = true;
                lista.innerHTML = '<li class="list-group-item text-muted" id="carritoVacio">Carrito vacío</li>';
                mensaje.className = 'alert alert-light text-center';
                mensaje.textContent = '¡Empieza a agregar productos! 🛍️';
            }
        }, 300); // 300ms de retraso para visibilidad
        
    }
}


// Asignación de Eventos del Carrito dentro del DOMContentLoaded (al final)

document.addEventListener('DOMContentLoaded', () => {
    // ... (Tu código existente de lógica de actividades) ...

    // ======================================================
    // 🛒 LÓGICA DEL CARRITO INTERACTIVO (ASIGNACIÓN DE EVENTOS)
    // ======================================================
    
    const botonesAgregar = document.querySelectorAll('.btn-agregar');
    const btnEliminar = document.getElementById('btnEliminar');

    // Asignar evento a los botones 'Agregar'
    botonesAgregar.forEach(button => {
        button.addEventListener('click', (e) => {
            // Obtenemos el nombre del producto desde el atributo data-nombre
            const nombre = e.currentTarget.getAttribute('data-nombre');
            agregarProducto(nombre);
        });
    });

    // Asignar evento al botón 'Eliminar'
    btnEliminar.addEventListener('click', eliminarProducto);
    
});