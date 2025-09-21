class StickFighter {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.keys = {};
        
        // Game state
        this.gravity = 0.8;
        this.groundY = this.canvas.height - 50;
        
        // Initialize players
        this.player1 = new Player(200, this.groundY, 'red', 1);
        this.player2 = new Player(800, this.groundY, 'blue', 2);
        
        this.bindEvents();
        this.gameLoop();
    }
    
    bindEvents() {
        // Start/Reset buttons
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        
        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
    }
    
    startGame() {
        this.gameRunning = true;
        document.getElementById('gameStatus').textContent = 'FIGHT!';
        document.getElementById('startBtn').style.display = 'none';
    }
    
    resetGame() {
        this.gameRunning = false;
        this.player1.reset(200, this.groundY);
        this.player2.reset(800, this.groundY);
        document.getElementById('gameStatus').textContent = 'Press START to begin!';
        document.getElementById('startBtn').style.display = 'inline-block';
        this.updateHealthBars();
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update players
        this.player1.update(this.keys, this.groundY);
        this.player2.update(this.keys, this.groundY);
        
        // Check collisions
        this.checkCombat();
        
        // Check win conditions
        this.checkWinCondition();
        
        // Update health bars
        this.updateHealthBars();
    }
    
    checkCombat() {
        // Player 1 attacking Player 2
        if (this.player1.isAttacking && this.isInRange(this.player1, this.player2)) {
            if (!this.player2.isBlocking && !this.player1.hasHit) {
                this.player2.takeDamage(20);
                this.player1.hasHit = true;
            }
        }
        
        // Player 2 attacking Player 1
        if (this.player2.isAttacking && this.isInRange(this.player2, this.player1)) {
            if (!this.player1.isBlocking && !this.player2.hasHit) {
                this.player1.takeDamage(20);
                this.player2.hasHit = true;
            }
        }
    }
    
    isInRange(attacker, defender) {
        const distance = Math.abs(attacker.x - defender.x);
        return distance < 80; // Sword range
    }
    
    checkWinCondition() {
        if (this.player1.health <= 0 && !this.player1.isDead) {
            this.gameRunning = false;
            this.player1.isDead = true;
            this.player2.isWinner = true;
            document.getElementById('gameStatus').textContent = 'Player 2 Wins!';
        } else if (this.player2.health <= 0 && !this.player2.isDead) {
            this.gameRunning = false;
            this.player2.isDead = true;
            this.player1.isWinner = true;
            document.getElementById('gameStatus').textContent = 'Player 1 Wins!';
        }
    }
    
    updateHealthBars() {
        const p1Health = document.getElementById('player1Health');
        const p2Health = document.getElementById('player2Health');
        
        p1Health.style.width = `${(this.player1.health / this.player1.maxHealth) * 100}%`;
        p2Health.style.width = `${(this.player2.health / this.player2.maxHealth) * 100}%`;
        
        // Change color based on health
        if (this.player1.health < 30) p1Health.style.background = 'linear-gradient(90deg, #f44336, #ff5722)';
        else if (this.player1.health < 60) p1Health.style.background = 'linear-gradient(90deg, #ff9800, #ffc107)';
        
        if (this.player2.health < 30) p2Health.style.background = 'linear-gradient(90deg, #f44336, #ff5722)';
        else if (this.player2.health < 60) p2Health.style.background = 'linear-gradient(90deg, #ff9800, #ffc107)';
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw ground
        this.ctx.fillStyle = '#8fbc8f';
        this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
        
        // Draw players
        this.player1.draw(this.ctx);
        this.player2.draw(this.ctx);
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

class Player {
    constructor(x, y, color, playerNum) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.color = color;
        this.playerNum = playerNum;
        
        // Stats
        this.health = 100;
        this.maxHealth = 100;
        this.isDead = false;
        this.isWinner = false;
        
        // Physics
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpPower = 15;
        this.onGround = true;
        
        // Combat
        this.isAttacking = false;
        this.isBlocking = false;
        this.attackCooldown = 0;
        this.hasHit = false;
        
        // Animation
        this.animationFrame = 0;
        this.facing = playerNum === 1 ? 1 : -1; // 1 = right, -1 = left
    }
    
    update(keys, groundY) {
        // Don't update if dead
        if (this.isDead) {
            return;
        }
        
        // Handle input based on player number
        if (this.playerNum === 1) {
            this.handlePlayer1Input(keys);
        } else {
            this.handlePlayer2Input(keys);
        }
        
        // Apply physics
        this.velocityY += 0.8; // gravity
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Ground collision
        if (this.y >= groundY) {
            this.y = groundY;
            this.velocityY = 0;
            this.onGround = true;
        } else {
            this.onGround = false;
        }
        
        // Boundary collision
        if (this.x < 50) this.x = 50;
        if (this.x > 950) this.x = 950;
        
        // Apply friction
        this.velocityX *= 0.8;
        
        // Update attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
            if (this.attackCooldown === 0) {
                this.isAttacking = false;
                this.hasHit = false;
            }
        }
        
        // Update animation
        this.animationFrame++;
    }
    
    handlePlayer1Input(keys) {
        // Movement - A/D
        if (keys['a']) {
            this.velocityX = -this.speed;
            this.facing = -1;
        }
        if (keys['d']) {
            this.velocityX = this.speed;
            this.facing = 1;
        }
        
        // Jump - W
        if (keys['w'] && this.onGround) {
            this.velocityY = -this.jumpPower;
            this.onGround = false;
        }
        
        // Attack - S
        if (keys['s'] && this.attackCooldown === 0) {
            this.attack();
        }
        
        // Block - Q
        this.isBlocking = keys['q'];
    }
    
    handlePlayer2Input(keys) {
        // Movement - Arrow keys
        if (keys['ArrowLeft']) {
            this.velocityX = -this.speed;
            this.facing = -1;
        }
        if (keys['ArrowRight']) {
            this.velocityX = this.speed;
            this.facing = 1;
        }
        
        // Jump - Up arrow
        if (keys['ArrowUp'] && this.onGround) {
            this.velocityY = -this.jumpPower;
            this.onGround = false;
        }
        
        // Attack - Down arrow
        if (keys['ArrowDown'] && this.attackCooldown === 0) {
            this.attack();
        }
        
        // Block - Shift
        this.isBlocking = keys['ShiftLeft'] || keys['ShiftRight'];
    }
    
    attack() {
        this.isAttacking = true;
        this.attackCooldown = 20; // frames
        this.hasHit = false;
    }
    
    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) this.health = 0;
    }
    
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.health = this.maxHealth;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isAttacking = false;
        this.isBlocking = false;
        this.attackCooldown = 0;
        this.facing = this.playerNum === 1 ? 1 : -1;
        this.isDead = false;
        this.isWinner = false;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Draw stick figure
        const headRadius = 15;
        const bodyHeight = 40;
        const limbLength = 25;
        
        // Set color
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineWidth = 3;
        
        // If dead, draw fallen down
        if (this.isDead) {
            ctx.rotate(Math.PI / 2); // Rotate 90 degrees to lay down
            
            // Head
            ctx.beginPath();
            ctx.arc(0, -bodyHeight - headRadius, headRadius, 0, Math.PI * 2);
            ctx.stroke();
            
            // Body (horizontal)
            ctx.beginPath();
            ctx.moveTo(0, -bodyHeight);
            ctx.lineTo(0, 0);
            ctx.stroke();
            
            // Arms (spread out)
            ctx.beginPath();
            ctx.moveTo(0, -bodyHeight + 15);
            ctx.lineTo(-limbLength, -bodyHeight + 15);
            ctx.moveTo(0, -bodyHeight + 15);
            ctx.lineTo(limbLength, -bodyHeight + 15);
            ctx.stroke();
            
            // Legs (spread out)
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-15, limbLength);
            ctx.moveTo(0, 0);
            ctx.lineTo(15, limbLength);
            ctx.stroke();
            
            ctx.restore();
            return;
        }
        
        // Head
        ctx.beginPath();
        ctx.arc(0, -bodyHeight - headRadius, headRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Body
        ctx.beginPath();
        ctx.moveTo(0, -bodyHeight);
        ctx.lineTo(0, 0);
        ctx.stroke();
        
        // Arms
        const armY = -bodyHeight + 15;
        let leftArmX = -limbLength;
        let rightArmX = limbLength;
        let leftArmY = armY;
        let rightArmY = armY;
        
        // Victory pose - raise sword up
        if (this.isWinner) {
            if (this.facing === 1) {
                rightArmX = 0;
                rightArmY = armY - 30;
            } else {
                leftArmX = 0;
                leftArmY = armY - 30;
            }
        }
        // Modify arm positions for attacking
        else if (this.isAttacking) {
            if (this.facing === 1) {
                rightArmX = limbLength + 10;
                rightArmY = armY - 5;
            } else {
                leftArmX = -limbLength - 10;
                leftArmY = armY - 5;
            }
        }
        // Modify arm positions for blocking
        else if (this.isBlocking) {
            leftArmX = -15;
            rightArmX = 15;
            leftArmY = armY - 10;
            rightArmY = armY - 10;
        }
        
        // Draw arms
        ctx.beginPath();
        ctx.moveTo(0, armY);
        ctx.lineTo(leftArmX, leftArmY);
        ctx.moveTo(0, armY);
        ctx.lineTo(rightArmX, rightArmY);
        ctx.stroke();
        
        // Legs
        const legY = 0;
        const walkOffset = this.onGround ? Math.sin(this.animationFrame * 0.3) * 3 : 0;
        
        ctx.beginPath();
        ctx.moveTo(0, legY);
        ctx.lineTo(-15 + walkOffset, limbLength);
        ctx.moveTo(0, legY);
        ctx.lineTo(15 - walkOffset, limbLength);
        ctx.stroke();
        
        // Draw sword
        this.drawSword(ctx, armY);
        
        // Draw blocking shield effect
        if (this.isBlocking) {
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.facing * 20, armY, 25, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    drawSword(ctx, armY) {
        ctx.save();
        
        let swordX = this.facing * 30;
        let swordY = armY;
        let swordAngle = 0;
        
        // Victory pose - sword raised up
        if (this.isWinner) {
            swordAngle = -Math.PI / 2; // Point straight up
            swordX = 0;
            swordY = armY - 30;
        }
        // Modify sword position for attacking
        else if (this.isAttacking) {
            swordAngle = this.facing * Math.PI / 4;
            swordX = this.facing * 40;
            swordY = armY - 10;
        }
        // Modify sword position for blocking
        else if (this.isBlocking) {
            swordAngle = this.facing * -Math.PI / 6;
            swordX = this.facing * 25;
            swordY = armY - 15;
        }
        
        ctx.translate(swordX, swordY);
        ctx.rotate(swordAngle);
        
        // Draw detailed sword (ThunderCats style)
        
        // Blade - main silver part
        ctx.fillStyle = '#e6e6e6';
        ctx.strokeStyle = '#b3b3b3';
        ctx.lineWidth = 1;
        
        // Blade shape (tapered) - adjust for victory pose
        ctx.beginPath();
        if (this.isWinner) {
            // For victory pose, draw blade pointing up
            ctx.moveTo(-3, 0);
            ctx.lineTo(-1, -45);
            ctx.lineTo(1, -45);
            ctx.lineTo(3, 0);
        } else {
            // Normal horizontal blade
            ctx.moveTo(0, -3);
            ctx.lineTo(this.facing * 45, -1);
            ctx.lineTo(this.facing * 45, 1);
            ctx.lineTo(0, 3);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Blade center ridge
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (this.isWinner) {
            // For victory pose, draw ridge vertically
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -43);
        } else {
            // Normal horizontal ridge
            ctx.moveTo(0, 0);
            ctx.lineTo(this.facing * 43, 0);
        }
        ctx.stroke();
        
        // Crossguard
        ctx.fillStyle = '#8b4513';
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(-3, -8, 6, 16);
        ctx.fill();
        ctx.stroke();
        
        // Crossguard decorative ends
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, -8, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 8, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Hilt (handle)
        ctx.fillStyle = '#8b4513';
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(-2, 0, 4, -20);
        ctx.fill();
        ctx.stroke();
        
        // Hilt wrapping details
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        for (let i = -18; i <= -2; i += 3) {
            ctx.beginPath();
            ctx.moveTo(-2, i);
            ctx.lineTo(2, i);
            ctx.stroke();
        }
        
        // Pommel (end of hilt)
        ctx.fillStyle = '#ffd700';
        ctx.strokeStyle = '#daa520';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, -22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Pommel gem
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(0, -22, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    new StickFighter();
});
