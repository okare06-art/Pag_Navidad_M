// --- 1. LÓGICA DE CUENTA REGRESIVA ---

function actualizarCuentaRegresiva() {
    let anioNavidad = new Date().getFullYear();
    let fechaNavidad = new Date(anioNavidad, 11, 25, 0, 0, 0, 0).getTime(); 
    const ahora = Date.now();
    let diferencia = fechaNavidad - ahora;

    if (diferencia < 0) {
        anioNavidad++;
        fechaNavidad = new Date(anioNavidad, 11, 25, 0, 0, 0, 0).getTime();
        diferencia = fechaNavidad - ahora;
    }
    
    const reloj = document.getElementById("reloj-cuenta");
    if (!reloj) return;

    if (diferencia <= 0) {
        // Al terminar, quitamos el estilo de cajas y mostramos el mensaje
        reloj.innerHTML = `<span class='font-bold text-4xl text-yellow-300 title-fancy'>¡Feliz Navidad! 🎁</span>`;
        return;
    }

    const d = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const h = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diferencia % (1000 * 60)) / 1000);

    // Helpers HTML actualizados para usar la estructura de "cajitas" (.time-box)
    const unidad = (val, label) => `
        <div class="time-box">
            <span class="time-unit-value">${String(Math.max(0, val)).padStart(2, '0')}</span> 
            <span class="time-unit-label">${label}</span>
        </div>`;
        
    const sep = `<div class="time-separator">:</div>`;

    // Renderizamos el HTML con la nueva estructura
    reloj.innerHTML = `
        ${unidad(d, 'DÍAS')} 
        ${sep} 
        ${unidad(h, 'HRS')} 
        ${sep} 
        ${unidad(m, 'MIN')} 
        ${sep} 
        ${unidad(s, 'SEG')}
    `;
}

// --- 2. LÓGICA DE DESEOS (LocalStorage) ---
// Adaptada de tu archivo 'scripts.js' para que funcione en este diseño

function getStoredWishes() {
    const stored = localStorage.getItem('santaWishes');
    return stored ? JSON.parse(stored) : [];
}

function renderWishes() {
    const wishes = getStoredWishes();
    const container = document.getElementById('wishesContainer');
    const emptyMsg = document.getElementById('emptyMessage');
    
    if (!container) return;
    
    // Limpiar contenedor (pero mantener el mensaje de vacío oculto si hay deseos)
    container.innerHTML = '';
    
    if (wishes.length === 0) {
        if(emptyMsg) {
            emptyMsg.style.display = 'block';
            container.appendChild(emptyMsg);
        } else {
            container.innerHTML = '<p class="text-white text-center italic mt-4" id="emptyMessage">No hay deseos aún.</p>';
        }
        return;
    }

    wishes.forEach(wish => {
        const card = document.createElement('div');
        // Estilos adaptados al diseño oscuro/navideño
        card.className = 'p-4 rounded-lg shadow-md bg-dark border-l-4 border-yellow-300 transform transition hover:scale-[1.01]';
        
        card.innerHTML = `
            <p class="text-white mb-2 text-base leading-relaxed">
                <i class="fas fa-star text-yellow-300 mr-2 text-xs"></i>${wish.text.replace(/\n/g, '<br>')}
            </p>
            <div class="text-xs text-gray-400 flex justify-between items-center border-t border-gray-600 pt-2 mt-2">
                <span><i class="fas fa-calendar-alt mr-1"></i> ${wish.date}</span>
                <span>Visitante</span>
            </div>
        `;
        container.appendChild(card);
    });
}

function addWish() {
    const input = document.getElementById('wishInput');
    const wishText = input.value.trim();
    const btn = document.getElementById('sendWishButton');

    if (wishText === "") {
        alert("Por favor escribe un deseo.");
        return;
    }

    const wishes = getStoredWishes();
    const newWish = {
        id: Date.now(),
        text: wishText,
        date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute:'2-digit' })
    };
    
    // Añadir al principio del array
    wishes.unshift(newWish);
    localStorage.setItem('santaWishes', JSON.stringify(wishes));

    // Efecto visual en el botón
    const originalText = btn.innerHTML;
    btn.innerHTML = `<i class="fas fa-check mr-2"></i> Enviado`;
    btn.classList.remove('bg-accent');
    btn.classList.add('bg-green-600');
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('bg-green-600');
        btn.classList.add('bg-accent');
    }, 2000);

    input.value = "";
    renderWishes();
}

function clearWishes() {
    if(confirm('¿Deseas borrar todos los deseos de tu lista local?')) {
        localStorage.removeItem('santaWishes');
        renderWishes();
    }
}

// --- 3. INICIALIZACIÓN ---

document.addEventListener('DOMContentLoaded', () => {
    // Iniciar reloj
    setInterval(actualizarCuentaRegresiva, 1000);
    actualizarCuentaRegresiva();

    // Cargar deseos iniciales
    renderWishes();

    // Event Listeners
    const btnSend = document.getElementById('sendWishButton');
    if(btnSend) btnSend.addEventListener('click', addWish);

    const btnClear = document.getElementById('clearWishesBtn');
    if(btnClear) btnClear.addEventListener('click', clearWishes);

    const wishInput = document.getElementById('wishInput');
    if (wishInput) {
        wishInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addWish();
            }
        });
    }
});