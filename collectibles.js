class Collectible {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 30;
        this.height = 30;
        this.collected = false;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.bobSpeed = 0.05;
    }

    update(time) {
        this.bobOffset += this.bobSpeed;
    }

    checkCollision(vehicle) {
        if (this.collected) return false;

        const vehiclePos = vehicle.getPosition();
        const dx = this.x - vehiclePos.x;
        const dy = this.y - vehiclePos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 40) {
            this.collected = true;
            return true;
        }
        return false;
    }

    draw(ctx, cameraX) {
        if (this.collected) return;

        ctx.save();
        ctx.translate(-cameraX, 0);

        const bobY = this.y + Math.sin(this.bobOffset) * 5;

        if (this.type === 'coin') {
            this.drawCoin(ctx, this.x, bobY);
        } else if (this.type === 'fuel') {
            this.drawFuel(ctx, this.x, bobY);
        }

        ctx.restore();
    }

    drawCoin(ctx, x, y) {
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFA500';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', x, y);
    }

    drawFuel(ctx, x, y) {
        ctx.fillStyle = '#FF6B6B';
        ctx.strokeStyle = '#CC0000';
        ctx.lineWidth = 2;
        
        ctx.fillRect(x - 12, y - 15, 24, 30);
        ctx.strokeRect(x - 12, y - 15, 24, 30);

        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x - 8, y - 10, 16, 5);

        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('F', x, y + 5);
    }
}

class CollectibleManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.collectibles = [];
        this.lastSpawnX = 0;
        this.spawnInterval = 200;
        this.coinValue = 10;
        this.fuelValue = 20;
    }

    update(cameraX, vehicle, time) {
        if (cameraX > this.lastSpawnX + this.spawnInterval) {
            this.spawnCollectibles(cameraX);
            this.lastSpawnX = cameraX;
        }

        this.collectibles.forEach(collectible => {
            collectible.update(time);
        });

        this.collectibles = this.collectibles.filter(c => {
            return !c.collected && c.x > cameraX - 200;
        });
    }

    spawnCollectibles(cameraX) {
        const spawnX = cameraX + this.canvas.width + Math.random() * 100;
        const spawnY = 200 + Math.random() * 200;

        if (Math.random() < 0.7) {
            this.collectibles.push(new Collectible(spawnX, spawnY, 'coin'));
        }

        if (Math.random() < 0.3) {
            this.collectibles.push(new Collectible(spawnX + 50, spawnY - 30, 'fuel'));
        }
    }

    checkCollisions(vehicle) {
        let coinsCollected = 0;
        let fuelCollected = 0;

        this.collectibles.forEach(collectible => {
            if (collectible.checkCollision(vehicle)) {
                if (collectible.type === 'coin') {
                    coinsCollected += this.coinValue;
                } else if (collectible.type === 'fuel') {
                    fuelCollected += this.fuelValue;
                }
            }
        });

        return { coins: coinsCollected, fuel: fuelCollected };
    }

    draw(ctx, cameraX) {
        this.collectibles.forEach(collectible => {
            collectible.draw(ctx, cameraX);
        });
    }

    reset() {
        this.collectibles = [];
        this.lastSpawnX = 0;
    }
}
