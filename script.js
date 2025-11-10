// Global variables
let participants = [];
let colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52BE80',
    '#EC7063', '#5DADE2', '#58D68D', '#F4D03F', '#AF7AC5',
    '#85C1E9', '#F9E79F', '#82E0AA', '#F1948A', '#7FB3D3'
];

const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const nameInput = document.getElementById('nameInput');
const loadBtn = document.getElementById('loadNames');
const clearBtn = document.getElementById('clearNames');
const spinBtn = document.getElementById('spinBtn');
const nameCount = document.getElementById('nameCount');
const winnerDisplay = document.getElementById('winnerDisplay');
const participantsList = document.getElementById('participantsList');

let isSpinning = false;
let currentRotation = 0;

// Set canvas size
function setCanvasSize() {
    const container = canvas.parentElement;
    const size = Math.min(container.offsetWidth, 400);
    canvas.width = size;
    canvas.height = size;
}

// Initialize canvas
setCanvasSize();
window.addEventListener('resize', setCanvasSize);

// Load names from textarea
loadBtn.addEventListener('click', () => {
    const text = nameInput.value.trim();
    if (!text) {
        alert('Silakan masukkan nama peserta terlebih dahulu!');
        return;
    }
    
    participants = text
        .split('\n')
        .map(name => name.trim())
        .filter(name => name.length > 0);
    
    if (participants.length === 0) {
        alert('Tidak ada nama yang valid!');
        return;
    }
    
    updateNameCount();
    updateParticipantsList();
    drawWheel();
    spinBtn.disabled = false;
});

// Clear all names
clearBtn.addEventListener('click', () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua nama?')) {
        nameInput.value = '';
        participants = [];
        updateNameCount();
        updateParticipantsList();
        drawWheel();
        spinBtn.disabled = true;
        winnerDisplay.classList.remove('show');
        winnerDisplay.textContent = '';
    }
});

// Update name count display
function updateNameCount() {
    nameCount.textContent = `${participants.length} nama dimuat`;
}

// Update participants list display
function updateParticipantsList() {
    participantsList.innerHTML = '';
    participants.forEach((name, index) => {
        const tag = document.createElement('span');
        tag.className = 'participant-tag';
        tag.textContent = name;
        tag.dataset.index = index;
        participantsList.appendChild(tag);
    });
}

// Draw the wheel
function drawWheel() {
    if (participants.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;
    
    const anglePerSlice = (2 * Math.PI) / participants.length;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw slices
    participants.forEach((name, index) => {
        const startAngle = index * anglePerSlice + currentRotation;
        const endAngle = (index + 1) * anglePerSlice + currentRotation;
        
        // Draw slice
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + anglePerSlice / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${Math.max(12, Math.min(16, radius / participants.length))}px Arial`;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        
        // Truncate long names
        const maxWidth = radius * 0.7;
        let displayName = name;
        const metrics = ctx.measureText(name);
        if (metrics.width > maxWidth) {
            displayName = name.substring(0, Math.floor(name.length * maxWidth / metrics.width) - 3) + '...';
        }
        
        ctx.fillText(displayName, radius * 0.3, 0);
        ctx.restore();
    });
}

// Spin the wheel
spinBtn.addEventListener('click', () => {
    if (isSpinning || participants.length === 0) return;
    
    isSpinning = true;
    spinBtn.disabled = true;
    winnerDisplay.classList.remove('show');
    
    // Random rotation (multiple full rotations + random angle)
    const spins = 5 + Math.random() * 5; // 5-10 full spins
    const randomAngle = Math.random() * 2 * Math.PI;
    const totalRotation = spins * 2 * Math.PI + randomAngle;
    
    // Calculate final angle
    const finalAngle = (currentRotation + totalRotation) % (2 * Math.PI);
    const normalizedAngle = (2 * Math.PI - finalAngle) % (2 * Math.PI);
    
    // Determine winner
    const anglePerSlice = (2 * Math.PI) / participants.length;
    const winnerIndex = Math.floor(normalizedAngle / anglePerSlice);
    const winner = participants[winnerIndex];
    
    // Animate rotation
    const startRotation = currentRotation;
    const endRotation = currentRotation + totalRotation;
    const startTime = Date.now();
    const duration = 4000; // 4 seconds
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentRotation = startRotation + (endRotation - startRotation) * easeOut;
        
        drawWheel();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Animation complete
            currentRotation = endRotation;
            drawWheel();
            
            // Show winner
            setTimeout(() => {
                winnerDisplay.textContent = `🎉 Pemenang: ${winner} 🎉`;
                winnerDisplay.classList.add('show');
                
                // Highlight winner in participants list
                const winnerTag = participantsList.querySelector(`[data-index="${winnerIndex}"]`);
                if (winnerTag) {
                    winnerTag.classList.add('winner');
                }
                
                isSpinning = false;
                spinBtn.disabled = false;
            }, 500);
        }
    }
    
    animate();
});

// Initial draw
drawWheel();

// Allow Enter key to load names (Ctrl+Enter)
nameInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        loadBtn.click();
    }
});

