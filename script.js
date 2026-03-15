const totalDolphins = 20;
const colors = ['yellow', 'blue', 'red', 'green'];
const emojiDolphin = "🐬";

const container = document.getElementById('game-container');
const dolphinsContainer = document.getElementById('dolphins-container');
const tanks = document.querySelectorAll('.tank');

let dolphinsData = [];
let successCount = 0;
let gameWidth = container.offsetWidth;
let gameHeight = container.offsetHeight;

function createDolphins() {
    for (let i = 0; i < totalDolphins; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const dolphinEl = document.createElement('div');
        dolphinEl.classList.add('dolphin', color);
        dolphinEl.innerHTML = emojiDolphin;
        dolphinEl.dataset.color = color;
        
        const startX = Math.random() * (gameWidth - 250) + 125;
        const startY = Math.random() * (gameHeight - 250) + 125;
        
        dolphinEl.style.left = `${startX}px`;
        dolphinEl.style.top = `${startY}px`;

        const dolphinObj = {
            element: dolphinEl,
            x: startX,
            y: startY,
            vx: (Math.random() - 0.5) * 3, 
            vy: (Math.random() - 0.5) * 3,
            isDragging: false,
            isSubmerged: false
        };

        dolphinsData.push(dolphinObj);
        dolphinsContainer.appendChild(dolphinEl);
        setupDragAndDrop(dolphinObj);
    }
}

function setupDragAndDrop(dolphinObj) {
    const el = dolphinObj.element;

    el.onmousedown = function(e) {
        if (dolphinObj.isSubmerged) return;
        
        dolphinObj.isDragging = true;
        el.classList.add('dragging');
        el.style.transition = "none"; // Elimina retrasos al arrastrar

        let shiftX = e.clientX - el.getBoundingClientRect().left;
        let shiftY = e.clientY - el.getBoundingClientRect().top;

        function onMouseMove(e) {
            if (!dolphinObj.isDragging) return;
            
            let newX = e.clientX - container.offsetLeft - shiftX;
            let newY = e.clientY - container.offsetTop - shiftY;
            
            // Evitar que el delfín salga de la pantalla mientras se arrastra
            dolphinObj.x = Math.max(0, Math.min(newX, gameWidth - 120));
            dolphinObj.y = Math.max(0, Math.min(newY, gameHeight - 120));
            
            el.style.left = dolphinObj.x + 'px';
            el.style.top = dolphinObj.y + 'px';
        }

        // Escuchamos en window para que no se "despegue" si el mouse va rápido
        window.addEventListener('mousemove', onMouseMove);

        window.onmouseup = function() {
            if (!dolphinObj.isDragging) return;
            
            window.removeEventListener('mousemove', onMouseMove);
            dolphinObj.isDragging = false;
            el.classList.remove('dragging');
            el.style.transition = "left 0.5s ease-out, top 0.5s ease-out, transform 0.1s"; 

            if (!checkDropZone(dolphinObj)) {
                // Si no acertó, le damos una nueva velocidad para que siga nadando
                dolphinObj.vx = (Math.random() - 0.5) * 3;
                dolphinObj.vy = (Math.random() - 0.5) * 3;
            }
            window.onmouseup = null;
        };
    };
    el.ondragstart = () => false;
}

function checkDropZone(dolphinObj) {
    const dRect = dolphinObj.element.getBoundingClientRect();
    let correct = false;
    
    tanks.forEach(tank => {
        const tRect = tank.getBoundingClientRect();
        if (!(dRect.right < tRect.left || dRect.left > tRect.right || dRect.bottom < tRect.top || dRect.top > tRect.bottom)) {
            if (tank.dataset.color === dolphinObj.element.dataset.color) {
                correct = true;
                dolphinObj.isSubmerged = true;
                dolphinObj.element.classList.add('submerge');
                successCount++;
                
                setTimeout(() => {
                    dolphinObj.element.style.display = 'none';
                    if (successCount === totalDolphins) {
                        alert("¡LOGRADO! El ACUARIO GFM está limpio 🎉");
                        location.reload();
                    }
                }, 400);
            }
        }
    });
    return correct;
}

function animate() {
    dolphinsData.forEach(d => {
        if (!d.isDragging && !d.isSubmerged) {
            d.x += d.vx;
            d.y += d.vy;

            // Rebote inteligente: si toca el borde, lo empujamos 1px hacia adentro
            // para evitar que se quede "pegado" en la colisión
            if (d.x <= 0) { d.vx *= -1; d.x = 1; }
            if (d.x >= gameWidth - 120) { d.vx *= -1; d.x = gameWidth - 121; }
            if (d.y <= 70) { d.vy *= -1; d.y = 71; }
            if (d.y >= gameHeight - 120) { d.vy *= -1; d.y = gameHeight - 121; }

            d.element.style.left = d.x + 'px';
            d.element.style.top = d.y + 'px';

            if (d.vx > 0) d.element.style.transform = "scaleX(1)";
            else d.element.style.transform = "scaleX(-1)";
        }
    });
    requestAnimationFrame(animate);
}

window.onresize = () => { 
    gameWidth = container.offsetWidth; 
    gameHeight = container.offsetHeight; 
};

createDolphins();
animate();