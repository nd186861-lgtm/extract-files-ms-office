class Vehicle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 30;
        this.wheelRadius = 12;
        this.wheelBase = 45;
        
        this.velocityX = 0;
        this.velocityY = 0;
        this.rotation = 0;
        this.rotationVelocity = 0;
        
        this.gravity = 0.5;
        this.acceleration = 0.3;
        this.maxSpeed = 8;
        this.friction = 0.98;
        this.airResistance = 0.99;
        this.rotationDamping = 0.95;
        
        this.frontWheel = { x: 0, y: 0, rotation: 0, grounded: false };
        this.rearWheel = { x: 0, y: 0, rotation: 0, grounded: false };
        
        this.isFlipped = false;
        this.frameCount = 0;
    }

    update(terrain, gasPressed, brakePressed) {
        this.frameCount++;
        
        if (gasPressed) {
            this.velocityX += this.acceleration;
        }
        if (brakePressed) {
            this.velocityX -= this.acceleration * 0.7;
        }

        this.velocityX = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.velocityX));

        this.velocityY += this.gravity;

        this.updateWheelPositions();

        const frontGroundY = terrain.getHeightAt(this.frontWheel.x);
        const rearGroundY = terrain.getHeightAt(this.rearWheel.x);

        this.frontWheel.grounded = this.frontWheel.y >= frontGroundY - this.wheelRadius;
        this.rearWheel.grounded = this.rearWheel.y >= rearGroundY - this.wheelRadius;

        if (this.frontWheel.grounded || this.rearWheel.grounded) {
            if (this.frontWheel.grounded) {
                this.frontWheel.y = frontGroundY - this.wheelRadius;
                if (this.velocityY > 0) {
                    this.velocityY *= -0.3;
                }
            }
            
            if (this.rearWheel.grounded) {
                this.rearWheel.y = rearGroundY - this.wheelRadius;
                if (this.velocityY > 0) {
                    this.velocityY *= -0.3;
                }
            }

            const targetRotation = Math.atan2(
                this.frontWheel.y - this.rearWheel.y,
                this.frontWheel.x - this.rearWheel.x
            );
            
            const rotationDiff = targetRotation - this.rotation;
            this.rotation += rotationDiff * 0.1;

            this.y = (this.frontWheel.y + this.rearWheel.y) / 2;

            this.velocityX *= this.friction;
            this.velocityY *= 0.8;
        } else {
            this.velocityX *= this.airResistance;
            this.rotationVelocity += (this.velocityX * 0.01);
            this.rotation += this.rotationVelocity;
            this.rotationVelocity *= this.rotationDamping;
        }

        this.x += this.velocityX;
        this.y += this.velocityY;

        this.frontWheel.rotation += this.velocityX * 0.1;
        this.rearWheel.rotation += this.velocityX * 0.1;

        if (this.frameCount > 60) {
            const normalizedRotation = ((this.rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            if (normalizedRotation > Math.PI / 2 && normalizedRotation < Math.PI * 1.5) {
                if ((this.frontWheel.grounded || this.rearWheel.grounded) && Math.abs(this.velocityX) < 1) {
                    this.isFlipped = true;
                }
            }
        }
    }

    updateWheelPositions() {
        const cos = Math.cos(this.rotation);
        const sin = Math.sin(this.rotation);
        
        this.frontWheel.x = this.x + cos * (this.wheelBase / 2);
        this.frontWheel.y = this.y + sin * (this.wheelBase / 2);
        
        this.rearWheel.x = this.x - cos * (this.wheelBase / 2);
        this.rearWheel.y = this.y - sin * (this.wheelBase / 2);
    }

    draw(ctx, cameraX) {
        ctx.save();
        ctx.translate(-cameraX, 0);

        this.drawWheel(ctx, this.rearWheel);
        this.drawWheel(ctx, this.frontWheel);

        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        ctx.fillStyle = '#FF4444';
        ctx.strokeStyle = '#CC0000';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-this.width / 2 + 5, -this.height / 2 + 5, 15, 15);

        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(this.width / 2 - 20, -this.height / 2 + 5, 15, 15);

        ctx.restore();
    }

    drawWheel(ctx, wheel) {
        ctx.save();
        ctx.translate(wheel.x, wheel.y);
        ctx.rotate(wheel.rotation);

        ctx.fillStyle = '#333';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.wheelRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 / 6) * i;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * this.wheelRadius * 0.7, Math.sin(angle) * this.wheelRadius * 0.7);
            ctx.stroke();
        }

        ctx.restore();
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    checkFlipped() {
        return this.isFlipped;
    }
}
