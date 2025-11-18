class Particle {
    constructor(x, y, vx, vy, color, size, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.gravity = 0.2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= 0.98;
        this.life--;
    }

    draw(ctx, cameraX) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.translate(-cameraX, 0);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    createDustParticles(x, y, count = 5) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI - Math.PI / 2;
            const speed = Math.random() * 2 + 1;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Math.random() * 3 + 2;
            const life = Math.random() * 20 + 20;
            const colors = ['#D2B48C', '#C4A57B', '#B8956A'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push(new Particle(x, y, vx, vy, color, size, life));
        }
    }

    createCollectParticles(x, y, type) {
        const count = 10;
        const color = type === 'coin' ? '#FFD700' : '#FF6B6B';
        
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Math.random() * 3 + 2;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 2;
            const size = Math.random() * 4 + 2;
            const life = Math.random() * 15 + 15;
            
            this.particles.push(new Particle(x, y, vx, vy, color, size, life));
        }
    }

    update() {
        this.particles.forEach(particle => particle.update());
        this.particles = this.particles.filter(particle => !particle.isDead());
    }

    draw(ctx, cameraX) {
        this.particles.forEach(particle => particle.draw(ctx, cameraX));
    }

    reset() {
        this.particles = [];
    }
}
