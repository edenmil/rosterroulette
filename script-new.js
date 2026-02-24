// Roster Roulette Game Script - NEW APPROACH
class RosterRoulette {
    constructor() {
        this.players = [];
        this.maxPlayers = 7;
        this.minPlayers = 3;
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

        // Set initial button behavior to open modal
        uploadBtn.onclick = () => this.openModal();
        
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
                name: "", // Start with empty name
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
                <input type="text" class="player-name-input" 
                       placeholder="enter suitor name here" maxlength="20">
            </div>
            <button class="player-remove" onclick="rouletteGame.removePlayer('${player.id}')">&times;</button>
        `;

        // Add event listener for name input
        const nameInput = playerItem.querySelector('.player-name-input');
        nameInput.addEventListener('input', (e) => {
            player.name = e.target.value;
            // Add visual feedback for empty names
            if (e.target.value.trim() === '') {
                e.target.classList.add('empty');
            } else {
                e.target.classList.remove('empty');
            }
        });
        
        // Add focus event to remove placeholder styling when clicked
        nameInput.addEventListener('focus', (e) => {
            e.target.classList.remove('empty');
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

        // Update player names from inputs and validate
        let hasEmptyNames = false;
        this.players.forEach(player => {
            const input = document.querySelector(`[data-player-id="${player.id}"] .player-name-input`);
            if (input) {
                player.name = input.value.trim();
                if (!player.name) {
                    hasEmptyNames = true;
                }
            }
        });

        // Check if any players have empty names
        if (hasEmptyNames) {
            // Highlight all empty inputs
            this.players.forEach(player => {
                const input = document.querySelector(`[data-player-id="${player.id}"] .player-name-input`);
                if (input && !input.value.trim()) {
                    input.classList.add('empty');
                }
            });
            alert('⚠️ Please enter names for all players before saving.\n\nEmpty name fields are highlighted in red.');
            return;
        }

        this.renderWheel();
        this.closeModal();
        
        // Change button text to "Spin"
        const uploadBtn = document.getElementById('uploadBtn');
        uploadBtn.textContent = 'Spin';
        
        // Add click event for spinning
        uploadBtn.onclick = () => this.spinWheel();
    }

    renderWheel() {
        const container = document.getElementById('playerPhotosContainer');
        container.innerHTML = '';

        if (this.players.length === 0) return;

        const segmentAngle = 360 / this.players.length;
        console.log(`Creating ${this.players.length} segments, each ${segmentAngle}° wide`);
        
        this.players.forEach((player, index) => {
            // NEW APPROACH: Create segment mask first
            const segmentMask = document.createElement('div');
            segmentMask.className = 'segment-mask';
            
            // Calculate segment positioning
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
                const sixPlayerAngles = [0, 30, 60, 90, 120, 150];
                angle = sixPlayerAngles[index];
            } else {
                // Normal calculation for other player counts
                angle = index * segmentAngle;
            }
            
            // Create clip-path for segment mask
            const startAngle = angle;
            const endAngle = angle + segmentAngle;
            const clipPath = this.createSegmentClipPath(startAngle, endAngle);
            
            // Position the segment mask
            segmentMask.style.cssText = `
                clip-path: ${clipPath};
                transform: rotate(${angle}deg);
            `;
            
            // Create photo element INSIDE the segment mask
            const photoElement = document.createElement('div');
            photoElement.className = 'player-photo';
            
            // Set photo background and allow individual control
            photoElement.style.cssText = `
                background-image: url('${player.photo}');
                background-size: 27%;
                background-position: center 30%;
                transform: rotate(${this.getPhotoRotation(index, this.players.length)}deg);
            `;
            
            // Add photo to segment mask
            segmentMask.appendChild(photoElement);
            
            // Add segment mask to container
            container.appendChild(segmentMask);
            
            console.log(`Segment ${index}: angle=${angle}°, photoRotation=${this.getPhotoRotation(index, this.players.length)}°`);
        });
    }

    // NEW: Individual photo rotation control
    getPhotoRotation(index, totalPlayers) {
        if (totalPlayers === 4) {
            // 4 players: manual photo rotation angles
            const photoRotations = [45, 225, 135, 270];
            return photoRotations[index];
        } else if (totalPlayers === 2) {
            // 2 players: manual photo rotation angles
            const photoRotations = [0, 180];
            return photoRotations[index];
        } else if (totalPlayers === 6) {
            // 6 players: manual photo rotation angles
            const photoRotations = [0, 60, 120, 180, 240, 300];
            return photoRotations[index];
        } else {
            // Other counts: default rotation
            const segmentAngle = 360 / totalPlayers;
            const angle = index * segmentAngle;
            return angle + (segmentAngle / 2);
        }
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

    spinWheel() {
        console.log('Spin wheel function called!'); // Debug log
        
        const uploadBtn = document.getElementById('uploadBtn');
        uploadBtn.textContent = 'Spinning...';
        uploadBtn.disabled = true;
        
        // Get the roulette wheel container and middle element
        const rouletteWheel = document.querySelector('.roulette-wheel');
        const wheelMiddle = document.querySelector('.wheel-middle');
        const wheelOuter = document.querySelector('.wheel-outer');
        const wheelCenter = document.querySelector('.wheel-center');
        const playerPhotosContainer = document.querySelector('.player-photos-container');
        console.log('Roulette wheel element:', rouletteWheel); // Debug log
        
        // Pause all continuous animations during spin
        wheelOuter.style.animationPlayState = 'paused';
        wheelCenter.style.animationPlayState = 'paused';
        wheelMiddle.style.animationPlayState = 'paused';
        playerPhotosContainer.style.animationPlayState = 'paused';
        
        // Random number of full rotations (3-8) plus random final angle
        const fullRotations = Math.floor(Math.random() * 6) + 3;
        const finalAngle = Math.random() * 360;
        const totalRotation = (fullRotations * 360) + finalAngle;
        
        // Calculate counter-rotation for the middle (opposite direction) - make it spin faster
        const counterRotation = -(totalRotation * 1.5); // Spin 150% as fast in opposite direction
        
        console.log(`Spinning wheel: ${fullRotations} rotations + ${finalAngle}° = ${totalRotation}° total`); // Debug log
        console.log(`Counter-rotating middle: ${counterRotation}°`); // Debug log
        
        // Apply the spinning animation to the wheel container
        rouletteWheel.style.transition = 'transform 4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        rouletteWheel.style.transform = `rotate(${totalRotation}deg)`;
        
        // Apply counter-rotation to the middle element
        wheelMiddle.style.transition = 'transform 4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        wheelMiddle.style.transform = `translate(-50%, -50%) rotate(${counterRotation}deg)`;
        
        // After spinning completes, show winner and stop all wheel movement
        setTimeout(() => {
            // Stop all continuous animations permanently
            wheelOuter.style.animationPlayState = 'paused';
            wheelCenter.style.animationPlayState = 'paused';
            wheelMiddle.style.animationPlayState = 'paused';
            playerPhotosContainer.style.animationPlayState = 'paused';
            
            // Keep the wheel in its final spun position
            // No need to reset transforms - let them stay where they are
            
            // Show winner popup
            this.showWinner();
        }, 4000);
    }

    showWinner() {
        console.log('showWinner function called!'); // Debug log
        
        // For now, just pick a random winner until we implement proper calculation
        const winnerIndex = Math.floor(Math.random() * this.players.length);
        const winner = this.players[winnerIndex];
        
        console.log('Winner selected:', winner.name); // Debug log
        
        // Hide the spinning button
        const uploadBtn = document.getElementById('uploadBtn');
        uploadBtn.style.display = 'none';
        
        // Create winner popup
        const popup = document.createElement('div');
        popup.className = 'winner-popup';
        popup.innerHTML = `
            <div class="winner-card">
                <div class="winner-banner">
                    <img src="Winner-Graphic.png" alt="WINNER" class="winner-graphic">
                </div>
                <div class="winner-photo-container">
                    <img src="${winner.photo}" alt="Winner" class="winner-photo">
                </div>
                <div class="winner-card-overlay"></div>
                <div class="winner-banner">
                    <img src="Winner-Graphic.png" alt="WINNER" class="winner-graphic">
                </div>
                <div class="winner-stars">
                    <img src="Stars.png" alt="Stars" class="stars-image">
                </div>
                <div class="winner-text">
                    <p class="winner-announcement">THE WHEEL HAS SPOKEN</p>
                    <p class="winner-announcement">${winner.name} HAS BEEN CHOSEN</p>
                
        
                    <p class="winner-message"> <br>An automated text is ready to go<br>saying 'wyd tn' from your #</p>
                </div>
                <button class="fulfill-fate-btn" onclick="window.location.href='sms:&body=wyd tn'">fulfill your fate !!</button>
            </div>
        `;
        
        console.log('Popup HTML created, adding to body...'); // Debug log
        document.body.appendChild(popup);
        console.log('Popup added to body!'); // Debug log
        
        // No auto-remove - popup stays on screen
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
