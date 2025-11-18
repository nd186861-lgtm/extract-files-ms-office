class Terrain {
    constructor(canvas) {
        this.canvas = canvas;
        this.segments = [];
        this.segmentWidth = 100;
        this.groundY = canvas.height * 0.7;
        this.seed = Math.random() * 1000;
        this.generateInitialTerrain();
    }

    generateInitialTerrain() {
        const numSegments = Math.ceil(this.canvas.width / this.segmentWidth) + 5;
        for (let i = 0; i < numSegments; i++) {
            this.segments.push(this.generateSegment(i));
        }
    }

    generateSegment(index) {
        const x = index * this.segmentWidth;
        const noise = this.noise(index * 0.1 + this.seed);
        const amplitude = 80 + Math.abs(noise) * 100;
        const y = this.groundY + Math.sin(index * 0.3) * amplitude;
        
        return {
            x: x,
            y: Math.max(200, Math.min(this.canvas.height - 50, y)),
            width: this.segmentWidth
        };
    }

    noise(x) {
        const X = Math.floor(x) & 255;
        x -= Math.floor(x);
        const u = this.fade(x);
        return this.lerp(u, this.grad(this.p[X], x), this.grad(this.p[X + 1], x - 1)) * 2 - 1;
    }

    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    lerp(t, a, b) {
        return a + t * (b - a);
    }

    grad(hash, x) {
        return (hash & 1) === 0 ? x : -x;
    }

    get p() {
        if (!this._p) {
            this._p = [];
            for (let i = 0; i < 256; i++) {
                this._p[i] = Math.floor(Math.random() * 256);
            }
            this._p = this._p.concat(this._p);
        }
        return this._p;
    }

    update(cameraX) {
        const firstSegment = this.segments[0];
        if (firstSegment.x + firstSegment.width < cameraX - this.segmentWidth) {
            this.segments.shift();
            const lastSegment = this.segments[this.segments.length - 1];
            const newIndex = Math.floor(lastSegment.x / this.segmentWidth) + 1;
            this.segments.push(this.generateSegment(newIndex));
        }
    }

    getHeightAt(x) {
        for (let i = 0; i < this.segments.length - 1; i++) {
            const seg1 = this.segments[i];
            const seg2 = this.segments[i + 1];
            
            if (x >= seg1.x && x <= seg2.x) {
                const t = (x - seg1.x) / (seg2.x - seg1.x);
                return seg1.y + (seg2.y - seg1.y) * t;
            }
        }
        return this.groundY;
    }

    getAngleAt(x) {
        const delta = 5;
        const y1 = this.getHeightAt(x - delta);
        const y2 = this.getHeightAt(x + delta);
        return Math.atan2(y2 - y1, delta * 2);
    }

    draw(ctx, cameraX) {
        ctx.save();
        ctx.translate(-cameraX, 0);

        ctx.fillStyle = '#8B4513';
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(this.segments[0].x, this.segments[0].y);

        for (let i = 0; i < this.segments.length - 1; i++) {
            const seg1 = this.segments[i];
            const seg2 = this.segments[i + 1];
            
            const cp1x = seg1.x + seg1.width * 0.5;
            const cp1y = seg1.y;
            const cp2x = seg1.x + seg1.width * 0.5;
            const cp2y = seg2.y;
            
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, seg2.x, seg2.y);
        }

        ctx.lineTo(this.segments[this.segments.length - 1].x, this.canvas.height);
        ctx.lineTo(this.segments[0].x, this.canvas.height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.moveTo(this.segments[0].x, this.segments[0].y);

        for (let i = 0; i < this.segments.length - 1; i++) {
            const seg1 = this.segments[i];
            const seg2 = this.segments[i + 1];
            
            const cp1x = seg1.x + seg1.width * 0.5;
            const cp1y = seg1.y;
            const cp2x = seg1.x + seg1.width * 0.5;
            const cp2y = seg2.y;
            
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, seg2.x, seg2.y);
        }

        ctx.lineTo(this.segments[this.segments.length - 1].x, this.segments[this.segments.length - 1].y - 15);
        
        for (let i = this.segments.length - 1; i >= 0; i--) {
            const seg = this.segments[i];
            ctx.lineTo(seg.x, seg.y - 15);
        }
        
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}
