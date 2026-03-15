// Configuración
const totalDolphins = 20;
const colors = ['yellow', 'blue', 'red', 'green'];
const emojiDolphin = "🐬";

// Elementos del DOM
const container = document.getElementById('game-container');
const dolphinsContainer = document.getElementById('dolphins-container');
const tanks = document.querySelectorAll('.tank');

// Sonidos (Opcional: Asegúrate de tener pop.mp3 y win.mp3 en la carpeta)
const soundPop = new Audio('pop.mp3'); 
const soundWin = new Audio('win.mp3');
soundPop.volume = 0.4; // Volumen un poco más bajo

let dolphinsData = [];
let successCount = 0;

// Obtener dimensiones del área de juego
let gameWidth = container.offsetWidth;
let gameHeight = container.offsetHeight;

// 1. Crear los delfines
function createDolphins() {
    for (let i = 0; i < totalDolphins; i++) {
        // Asignar color aleatorio
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        // Crear elemento HTML
        const dolphinEl = document.createElement('div');
        dolphinEl.classList.add('dolphin');
        dolphinEl.innerHTML = emojiDolphin;
        dolphinEl.dataset.color = color;
        
        // Aplicar color visual al emoji
        applyColorStyle(dolphinEl, color);

        // Posición inicial aleatoria concentrada en el CENTRO
        const startX = gameWidth / 2 + (Math.random() - 0.5) * (gameWidth * 0.3);
        const startY = gameHeight / 2 + (Math.random() - 0.5) * (gameHeight * 0.3);
        
        dolphinEl.style.left = `${startX}px`;
        dolphinEl.style.top = `${startY}px`;

        // Guardar datos de física y estado
        const dolphinObj = {
            element: dolphinEl,
            x: startX,
            y: startY,
            // Velocidad de nado aleatoria y suave
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            isDragging: false,
            isSubmerged: false
        };

        dolphinsData.push(dolphinObj);
        dolphinsContainer.appendChild(dolphinEl);
        
        // Activar la funcionalidad de arrastrar
        setupDragAndDrop(dolphinObj);
    }
}

// Colorea un poco el emoji para identificarlo
function applyColorStyle(el, color) {
    const colorMap = {
        'yellow': '#fdd835',
        'blue': '#1e88e5',
        'red': '#e53935',
        'green': '#43a047'
    };
    // Usamos drop-shadow para dar un brillo del color alrededor del emoji
    el.style.filter = `drop-shadow(0 0 8px ${colorMap[color]})`;
}

// 2. Lógica de Arrastrar y Soltar (Mouse)
function setupDragAndDrop(dolphinObj) {
    const el = dolphinObj.element;

    el.onmousedown = function(e) {
        if (dolphinObj.isSubmerged) return; // No agarrar si ya ganó

        dolphinObj.isDragging = true;
        el.classList.add('dragging');
        
        // Intentar reproducir sonido de burbuja al agarrar (navegadores modernos pueden bloquearlo hasta que haya interacción)
        soundPop.play().catch(()=>{}); 

        // Calcular desfase del click dentro del delfín
        let shiftX = e.clientX - el.getBoundingClientRect().left;
        let shiftY = e.clientY - el.getBoundingClientRect().top;

        // Mueve el delfín a la posición del mouse
        function moveAt(pageX, pageY) {
            // Mantener dentro de los límites del contenedor
            let newX = pageX - container.offsetLeft - shiftX;
            let newY = pageY - container.offsetTop - shiftY;

            dolphinObj.x = newX;
            dolphinObj.y = newY;
            el.style.left = newX + 'px';
            el.style.top = newY + 'px';

            // Feedback visual: Iluminar estanque si estamos encima
            checkHover(el);
        }

        function onMouseMove(e) {
            moveAt(e.pageX, e.pageY);
        }

        // Escuchar movimiento en todo el documento
        document.addEventListener('mousemove', onMouseMove);

        // Al soltar el click
        el.onmouseup = function() {
            document.removeEventListener('mousemove', onMouseMove);
            dolphinObj.isDragging = false;
            el.classList.remove('dragging');
            el.onmouseup = null;

            // Verificar si cayó en el lugar correcto
            const success = checkDropZone(dolphinObj);

            if (!success) {
                // Si falla, vuelve suavemente al centro (gracias a la transición CSS)
                dolphinObj.x = gameWidth / 2 + (Math.random() - 0.5) * 100;
                dolphinObj.y = gameHeight / 2 + (Math.random() - 0.5) * 100;
                el.style.left = dolphinObj.x + 'px';
                el.style.top = dolphinObj.y + 'px';
            }
        };
    };

    // Prevenir comportamiento por defecto de arrastre de imágenes del navegador
    el.ondragstart = function() { return false; };
}

// Ilumina el estanque si el delfín está sobre él
function checkHover(dolphinEl) {
    const dRect = dolphinEl.getBoundingClientRect();
    
    tanks.forEach(tank => {
        const tRect = tank.getBoundingClientRect();
        if (isOverlapping(dRect, tRect)) {
            tank.classList.add('hover');
        } else {
            tank.classList.remove('hover');
        }
    });
}

// Verifica si el delfín se soltó en el estanque correcto
function checkDropZone(dolphinObj) {
    const el = dolphinObj.element;
    const dRect = el.getBoundingClientRect();
    let correctDrop = false;

    tanks.forEach(tank => {
        const tRect = tank.getBoundingClientRect();
        tank.classList.remove('hover'); // Quitar iluminación

        // Si hay colisión
        if (isOverlapping(dRect, tRect)) {
            // Ver si coincide el color
            if (tank.dataset.color === el.dataset.color) {
                correctDrop = true;
                finalizeDolphin(dolphinObj);
            }
        }
    });
    return correctDrop;
}

// Función auxiliar para detectar choques entre rectángulos
function isOverlapping(rect1, rect2) {
    return !(rect1.right < rect2.left || 
             rect1.left > rect2.right || 
             rect1.bottom < rect2.top || 
             rect1.top > rect2.bottom);
}

// Animación de éxito y desaparición
function finalizeDolphin(dolphinObj) {
    dolphinObj.isSubmerged = true;
    dolphinObj.element.classList.add('submerge'); // Animación CSS (encogerse)
    successCount++;

    // Pequeño delay para que se vea la animación antes de quitarlo del todo
    setTimeout(() => {
        dolphinObj.element.style.display = 'none';
        checkWinCondition();
    }, 400);
}

// Verificar si ganaron
function checkWinCondition() {
    if (successCount === totalDolphins) {
        // Sonido de victoria
        soundWin.play().catch(()=>{});
        
        setTimeout(() => {
            alert("¡INCREÍBLE! ¡ACUARIO GFM COMPLETO! 🎉\nTodos los delfines están felices en sus estanques.");
            location.reload(); // Reiniciar juego
        }, 500);
    }
}

// 3. Animación de nado (Bucle principal)
function animateNado() {
    dolphinsData.forEach(d => {
        // Solo mover si no se está arrastrando y no se ha hundido
        if (!d.isDragging && !d.isSubmerged) {
            d.x += d.vx;
            d.y += d.vy;

            // Rebotar en los bordes del acuario (dejando margen)
            const margin = 110; // Un poco más que el tamaño del delfín
            if (d.x < margin || d.x > gameWidth - margin) d.vx *= -1;
            if (d.y < margin || d.y > gameHeight - margin) d.vy *= -1;

            // Aplicar nueva posición
            d.element.style.left = `${d.x}px`;
            d.element.style.top = `${d.y}px`;
            
            // Opcional: Girar el emoji según la dirección (vx)
            if (d.vx > 0) {
                d.element.style.transform = 'scaleX(1)'; // Mirando a la derecha
            } else {
                d.element.style.transform = 'scaleX(-1)'; // Mirando a la izquierda
            }
        }
    });
    // Solicitar siguiente cuadro de animación
    requestAnimationFrame(animateNado);
}

// --- INICIO ---
// Ajustar tamaños si cambia la ventana
window.onresize = () => {
    gameWidth = container.offsetWidth;
    gameHeight = container.offsetHeight;
};

// Arrancar
createDolphins();
animateNado();