class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        this.terrain = new Terrain(this.canvas);
        const startY = this.terrain.getHeightAt(200) - 50;
        this.vehicle = new Vehicle(200, startY);
        this.collectibleManager = new CollectibleManager(this.canvas);
        this.particleSystem = new ParticleSystem();
        
        this.cameraX = 0;
        this.cameraSmoothing = 0.1;
        
        this.keys = {
            gas: false,
            brake: false
        };
        
        this.fuel = 100;
        this.maxFuel = 100;
        this.fuelConsumption = 0.02;
        this.coins = 0;
        this.distance = 0;
        
        this.gameState = 'start';
        this.time = 0;
        this.lastDustTime = 0;
        this.gameStartTime = 0;
        
        this.setupControls();
        this.setupUI();
        
        this.gameLoop();
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        if (this.terrain) {
            this.terrain.canvas = this.canvas;
        }
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                this.keys.gas = true;
                e.preventDefault();
            }
            if (e.key === 'ArrowLeft') {
                this.keys.brake = true;
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowRight') {
                this.keys.gas = false;
            }
            if (e.key === 'ArrowLeft') {
                this.keys.brake = false;
            }
        });

        const gasBtn = document.getElementById('gasBtn');
        const brakeBtn = document.getElementById('brakeBtn');

        gasBtn.addEventListener('mousedown', () => this.keys.gas = true);
        gasBtn.addEventListener('mouseup', () => this.keys.gas = false);
        gasBtn.addEventListener('mouseleave', () => this.keys.gas = false);
        gasBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys.gas = true;
        });
        gasBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys.gas = false;
        });

        brakeBtn.addEventListener('mousedown', () => this.keys.brake = true);
        brakeBtn.addEventListener('mouseup', () => this.keys.brake = false);
        brakeBtn.addEventListener('mouseleave', () => this.keys.brake = false);
        brakeBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys.brake = true;
        });
        brakeBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys.brake = false;
        });
    }

    setupUI() {
        const startBtn = document.getElementById('startBtn');
        const restartBtn = document.getElementById('restartBtn');
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');

        startBtn.addEventListener('click', () => {
            startScreen.classList.add('hidden');
            this.gameState = 'playing';
            this.gameStartTime = this.time;
        });

        restartBtn.addEventListener('click', () => {
            gameOverScreen.classList.add('hidden');
            this.reset();
            this.gameState = 'playing';
        });
    }

    reset() {
        this.terrain = new Terrain(this.canvas);
        const startY = this.terrain.getHeightAt(200) - 50;
        this.vehicle = new Vehicle(200, startY);
        this.collectibleManager.reset();
        this.particleSystem.reset();
        this.cameraX = 0;
        this.fuel = 100;
        this.coins = 0;
        this.distance = 0;
        this.time = 0;
        this.gameStartTime = 0;
        this.keys.gas = false;
        this.keys.brake = false;
    }

    update() {
        if (this.gameState !== 'playing') return;

        this.time++;

        if (this.keys.gas || this.keys.brake) {
            this.fuel -= this.fuelConsumption;
            this.fuel = Math.max(0, this.fuel);
        }

        this.vehicle.update(this.terrain, this.keys.gas, this.keys.brake);

        const targetCameraX = this.vehicle.x - this.canvas.width / 3;
        this.cameraX += (targetCameraX - this.cameraX) * this.cameraSmoothing;

        this.terrain.update(this.cameraX);
        this.collectibleManager.update(this.cameraX, this.vehicle, this.time);

        const collected = this.collectibleManager.checkCollisions(this.vehicle);
        if (collected.coins > 0) {
            this.coins += collected.coins;
            const pos = this.vehicle.getPosition();
            this.particleSystem.createCollectParticles(pos.x, pos.y, 'coin');
        }
        if (collected.fuel > 0) {
            this.fuel = Math.min(this.maxFuel, this.fuel + collected.fuel);
            const pos = this.vehicle.getPosition();
            this.particleSystem.createCollectParticles(pos.x, pos.y, 'fuel');
        }

        this.particleSystem.update();

        if ((this.vehicle.frontWheel.grounded || this.vehicle.rearWheel.grounded) && 
            Math.abs(this.vehicle.velocityX) > 1 && 
            this.time - this.lastDustTime > 5) {
            const pos = this.vehicle.getPosition();
            this.particleSystem.createDustParticles(pos.x, pos.y + 20, 2);
            this.lastDustTime = this.time;
        }

        this.distance = Math.floor(this.vehicle.x / 10);

        if (this.time - this.gameStartTime > 60) {
            if (this.fuel <= 0 || this.vehicle.checkFlipped()) {
                this.gameOver();
            }
        }

        this.updateUI();
    }

    draw() {
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawClouds();
        this.drawSun();

        this.terrain.draw(this.ctx, this.cameraX);
        this.collectibleManager.draw(this.ctx, this.cameraX);
        this.particleSystem.draw(this.ctx, this.cameraX);
        this.vehicle.draw(this.ctx, this.cameraX);
    }

    drawSun() {
        const sunX = this.canvas.width - 100;
        const sunY = 80;
        const sunRadius = 40;

        const gradient = this.ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunRadius);
        gradient.addColorStop(0, '#FFF59D');
        gradient.addColorStop(0.5, '#FFD54F');
        gradient.addColorStop(1, '#FFA726');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawClouds() {
        const cloudOffset = (this.cameraX * 0.1) % 400;
        
        this.drawCloud(200 - cloudOffset, 100, 1);
        this.drawCloud(500 - cloudOffset, 150, 0.8);
        this.drawCloud(800 - cloudOffset, 120, 1.2);
        this.drawCloud(1100 - cloudOffset, 140, 0.9);
    }

    drawCloud(x, y, scale) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        
        this.ctx.beginPath();
        this.ctx.arc(x, y, 30 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 25 * scale, y, 35 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 50 * scale, y, 30 * scale, 0, Math.PI * 2);
        this.ctx.fill();
    }

    updateUI() {
        document.getElementById('distance').textContent = `${this.distance}m`;
        document.getElementById('coins').textContent = this.coins;
        
        const fuelPercentage = (this.fuel / this.maxFuel) * 100;
        document.getElementById('fuel-fill').style.width = `${fuelPercentage}%`;
    }

    gameOver() {
        this.gameState = 'gameOver';
        
        document.getElementById('finalDistance').textContent = `${this.distance}m`;
        document.getElementById('finalCoins').textContent = this.coins;
        
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

window.addEventListener('load', () => {
    new Game();
});
