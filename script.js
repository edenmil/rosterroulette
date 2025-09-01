// Roster Roulette Game Script
class RosterRoulette {
    constructor() {
        this.players = [];
        this.maxPlayers = 7;
        this.minPlayers = 2;
        this.maxFileSize = 5 * 1024 * 1024; // 5MB
        this.acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateSaveButton();
    }

    bindEvents() {
        const uploadBtn = document.getElementById('uploadBtn');
        const modal = document.getElementById('uploadModal');
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const saveBtn = document.getElementById('saveBtn');
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        uploadBtn.addEventListener('click', () => this.openModal());
        closeModal.addEventListener('click', () => this.closeModal());
        cancelBtn.addEventListener('click', () => this.closeModal());
        saveBtn.addEventListener('click', () => this.savePlayers());
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });

        // File input handling
        uploadArea.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e.target.files));
        
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
    }

    openModal() {
        document.getElementById('uploadModal').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        document.getElementById('uploadModal').style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFileSelect(files) {
        this.processFiles(Array.from(files));
    }

    processFiles(files) {
        const imageFiles = files.filter(file => 
            this.acceptedTypes.includes(file.type) && 
            file.size <= this.maxFileSize
        );

        if (imageFiles.length === 0) {
            alert('Please select valid image files (JPG, PNG) under 5MB each.');
            return;
        }

        if (this.players.length + imageFiles.length > this.maxPlayers) {
            alert(`You can only upload up to ${this.maxPlayers} players total.`);
            return;
        }

        imageFiles.forEach(file => this.addPlayer(file));
    }

    addPlayer(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const player = {
                id: Date.now() + Math.random(),
                name: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
                photo: e.target.result,
                file: file
            };
            
            this.players.push(player);
            this.renderPlayerItem(player);
            this.updateSaveButton();
        };
        reader.readAsDataURL(file);
    }

    renderPlayerItem(player) {
        const playersList = document.getElementById('playersList');
        const playerItem = document.createElement('div');
        playerItem.className = 'player-item';
        playerItem.dataset.playerId = player.id;

        playerItem.innerHTML = `
            <img src="${player.photo}" alt="Player" class="player-photo-preview">
            <div class="player-info">
                <input type="text" class="player-name-input" value="${player.name}" 
                       placeholder="Enter player name" maxlength="20">
            </div>
            <button class="player-remove" onclick="rouletteGame.removePlayer('${player.id}')">&times;</button>
        `;

        // Add event listener for name input
        const nameInput = playerItem.querySelector('.player-name-input');
        nameInput.addEventListener('input', (e) => {
            player.name = e.target.value;
        });

        playersList.appendChild(playerItem);
    }

    removePlayer(playerId) {
        this.players = this.players.filter(p => p.id !== playerId);
        const playerItem = document.querySelector(`[data-player-id="${playerId}"]`);
        if (playerItem) {
            playerItem.remove();
        }
        this.updateSaveButton();
    }

    updateSaveButton() {
        const saveBtn = document.getElementById('saveBtn');
        const isValid = this.players.length >= this.minPlayers && this.players.length <= this.maxPlayers;
        
        saveBtn.disabled = !isValid;
        saveBtn.style.opacity = isValid ? '1' : '0.5';
        saveBtn.style.cursor = isValid ? 'pointer' : 'not-allowed';
    }

    savePlayers() {
        if (this.players.length < this.minPlayers) {
            alert(`Please upload at least ${this.minPlayers} players.`);
            return;
        }

        if (this.players.length > this.maxPlayers) {
            alert(`Maximum ${this.maxPlayers} players allowed.`);
            return;
        }

        // Update player names from inputs
        this.players.forEach(player => {
            const input = document.querySelector(`[data-player-id="${player.id}"] .player-name-input`);
            if (input) {
                player.name = input.value.trim() || player.name;
            }
        });

        this.renderWheel();
        this.closeModal();
    }

    renderWheel() {
        const container = document.getElementById('playerPhotosContainer');
        container.innerHTML = '';

        if (this.players.length === 0) return;

        const segmentAngle = 360 / this.players.length;
        console.log(`Creating ${this.players.length} segments, each ${segmentAngle}° wide`);
        
        this.players.forEach((player, index) => {
            // Calculate position and rotation
            const segmentAngle = 360 / this.players.length;
            let angle;
            
            if (this.players.length === 4) {
                // Manual segment positions for 4 players
                const fourPlayerAngles = [0, 45, 90, 135];
                angle = fourPlayerAngles[index];
            } else if (this.players.length === 2) {
                // Manual segment positions for 2 players
                const twoPlayerAngles = [0, 180];
                angle = twoPlayerAngles[index];
            } else if (this.players.length === 6) {
                // Manual segment positions for 6 players
                const sixPlayerAngles = [0, 30, 60, 90, 120,150];
                angle = sixPlayerAngles[index];
            } else {
                // Normal calculation for other player counts
                angle = index * segmentAngle;
            }
            
            const rotation = angle + (segmentAngle / 2);
            
            console.log(`Segment ${index}: angle=${angle}°, rotation=${rotation}°`);
            
            // Create segments with proper positioning
            const startAngle = angle;
            const endAngle = angle + segmentAngle;
            const clipPath = this.createSegmentClipPath(startAngle, endAngle);
            
            const photoElement = document.createElement('div');
            photoElement.className = 'player-photo';
            
            photoElement.style.cssText = `
                background-image: url('${player.photo}');
                background-size: 60%;
                background-position: center;
                transform: rotate(${rotation}deg);
                clip-path: ${clipPath};
            `;
            
            container.appendChild(photoElement);
        });
    }

    createSegmentClipPath(startAngle, endAngle) {
        // Convert angles to radians
        const startRad = (startAngle - 90) * Math.PI / 180;
        const endRad = (endAngle - 90) * Math.PI / 180;
        
        // Calculate points for the segment
        const centerX = 50;
        const centerY = 50;
        const radius = 50;
        
        const startX = centerX + radius * Math.cos(startRad);
        const startY = centerY + radius * Math.sin(startRad);
        const endX = centerX + radius * Math.cos(endRad);
        const endY = centerY + radius * Math.sin(endRad);
        
        // Create proper pie-slice segments using polygon with more precise calculations
        const numPoints = 8; // Fewer points for more precise segments
        let points = `${centerX}% ${centerY}%, ${startX}% ${startY}%`;
        
        // Add intermediate points along the arc for smoother segments
        for (let i = 1; i <= numPoints; i++) {
            const t = i / numPoints;
            const angle = startAngle + t * (endAngle - startAngle);
            const rad = (angle - 90) * Math.PI / 180;
            const x = centerX + radius * Math.cos(rad);
            const y = centerY + radius * Math.sin(rad);
            points += `, ${x}% ${y}%`;
        }
        
        points += `, ${endX}% ${endY}%`;
        
        console.log(`Clip path for ${startAngle}° to ${endAngle}°: ${points}`);
        return `polygon(${points})`;
    }
}

// Initialize the game when DOM is loaded
let rouletteGame;
document.addEventListener('DOMContentLoaded', function() {
    rouletteGame = new RosterRoulette();
    
    // Add some basic animations for the upload button
    const uploadBtn = document.getElementById('uploadBtn');
    
    uploadBtn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
    });
    
    uploadBtn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
    
    // Add touch feedback for mobile
    uploadBtn.addEventListener('touchstart', function() {
        this.style.transform = 'scale(0.95)';
    });
    
    uploadBtn.addEventListener('touchend', function() {
        this.style.transform = 'scale(1)';
    });
});
