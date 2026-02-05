// Maincraft-X - Minecraft Clone
// Core Game Engine

class MaincraftGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.world = null;
        this.player = null;
        this.controls = null;
        this.blocks = [];
        this.chunkSize = 16;
        this.worldSize = 8; // 8x8 chunks initially
        
        // Game state
        this.selectedBlockType = 0;
        this.fps = 0;
        this.lastFpsUpdate = 0;
        this.frameCount = 0;
        
        // Initialize the game
        this.init();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 10, 0);
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gameCanvas') });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        
        // Add lighting
        const ambientLight = new THREE.AmbientLight(0x606060, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(100, 100, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;
        this.scene.add(directionalLight);
        
        // Initialize world
        this.world = new World(this.scene, this.chunkSize, this.worldSize);
        
        // Initialize player
        this.player = new Player(this.camera, this.world);
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Start game loop
        this.gameLoop();
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    setupEventListeners() {
        // Block selection via hotbar
        document.querySelectorAll('.hotbar-slot').forEach((slot, index) => {
            slot.addEventListener('click', () => {
                document.querySelectorAll('.hotbar-slot').forEach(s => s.classList.remove('selected'));
                slot.classList.add('selected');
                this.selectedBlockType = index;
            });
        });

        // Mouse events for block placement/destruction
        document.addEventListener('mousedown', (event) => {
            if (event.button === 0) { // Left click - destroy block
                this.player.destroyBlock();
            } else if (event.button === 2) { // Right click - place block
                this.player.placeBlock(this.selectedBlockType);
            }
        });

        // Prevent context menu on right click
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    update(deltaTime) {
        // Update player
        this.player.update(deltaTime);
        
        // Update UI
        this.updateUI();
        
        // Update FPS counter
        this.frameCount++;
        const now = performance.now();
        if (now >= this.lastFpsUpdate + 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsUpdate));
            this.frameCount = 0;
            this.lastFpsUpdate = now;
        }
    }

    updateUI() {
        document.getElementById('fpsCounter').textContent = this.fps;
        document.getElementById('positionDisplay').textContent = 
            `${Math.floor(this.player.position.x)}, ${Math.floor(this.player.position.y)}, ${Math.floor(this.player.position.z)}`;
        
        const chunkX = Math.floor(this.player.position.x / this.chunkSize);
        const chunkZ = Math.floor(this.player.position.z / this.chunkSize);
        document.getElementById('chunkDisplay').textContent = `${chunkX}, ${chunkZ}`;
    }

    render() {
        this.renderer.render(this.scene, this.camera);
    }

    gameLoop() {
        const currentTime = performance.now();
        const deltaTime = currentTime - (this.lastTime || currentTime);
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(() => this.gameLoop());
    }
}

// World class for managing chunks and blocks
class World {
    constructor(scene, chunkSize, worldSize) {
        this.scene = scene;
        this.chunkSize = chunkSize;
        this.worldSize = worldSize;
        this.chunks = {};
        this.geometryCache = new Map();
        
        // Generate initial world
        this.generateWorld();
    }

    generateWorld() {
        // Simple terrain generation with Perlin-like noise
        for (let x = -this.worldSize/2; x < this.worldSize/2; x++) {
            for (let z = -this.worldSize/2; z < this.worldSize/2; z++) {
                this.generateChunk(x, z);
            }
        }
    }

    generateChunk(chunkX, chunkZ) {
        const chunkId = `${chunkX},${chunkZ}`;
        if (this.chunks[chunkId]) return;

        const chunk = new Chunk(chunkX, chunkZ, this.chunkSize);
        chunk.generateTerrain();
        this.chunks[chunkId] = chunk;
        
        // Add chunk to scene
        this.scene.add(chunk.group);
    }

    getBlock(x, y, z) {
        const chunkX = Math.floor(x / this.chunkSize);
        const chunkZ = Math.floor(z / this.chunkSize);
        const localX = ((x % this.chunkSize) + this.chunkSize) % this.chunkSize;
        const localZ = ((z % this.chunkSize) + this.chunkSize) % this.chunkSize;
        
        const chunkId = `${chunkX},${chunkZ}`;
        if (this.chunks[chunkId]) {
            return this.chunks[chunkId].getBlock(localX, y, localZ);
        }
        return null;
    }

    setBlock(x, y, z, type) {
        const chunkX = Math.floor(x / this.chunkSize);
        const chunkZ = Math.floor(z / this.chunkSize);
        const localX = ((x % this.chunkSize) + this.chunkSize) % this.chunkSize;
        const localZ = ((z % this.chunkSize) + this.chunkSize) % this.chunkSize;
        
        const chunkId = `${chunkX},${chunkZ}`;
        if (!this.chunks[chunkId]) {
            this.generateChunk(chunkX, chunkZ);
        }
        
        this.chunks[chunkId].setBlock(localX, y, localZ, type);
    }

    removeBlock(x, y, z) {
        const chunkX = Math.floor(x / this.chunkSize);
        const chunkZ = Math.floor(z / this.chunkSize);
        const localX = ((x % this.chunkSize) + this.chunkSize) % this.chunkSize;
        const localZ = ((z % this.chunkSize) + this.chunkSize) % this.chunkSize;
        
        const chunkId = `${chunkX},${chunkZ}`;
        if (this.chunks[chunkId]) {
            return this.chunks[chunkId].removeBlock(localX, y, localZ);
        }
    }
}

// Chunk class to manage blocks in sections
class Chunk {
    constructor(x, z, size) {
        this.x = x;
        this.z = z;
        this.size = size;
        this.blocks = {}; // Store blocks as { "x,y,z": type }
        this.group = new THREE.Group();
        this.group.position.set(x * size, 0, z * size);
    }

    generateTerrain() {
        // Simple terrain generation
        for (let x = 0; x < this.size; x++) {
            for (let z = 0; z < this.size; z++) {
                // Calculate base height using a simple noise function
                const worldX = this.x * this.size + x;
                const worldZ = this.z * this.size + z;
                
                // Simple height calculation (would normally use Perlin noise)
                const height = Math.floor(Math.sin(worldX * 0.1) * Math.cos(worldZ * 0.1) * 3 + 5);
                
                // Place grass block at surface
                this.setBlock(x, height, z, 3); // Grass
                
                // Place dirt below grass
                for (let y = height - 1; y > height - 3; y--) {
                    if (y >= 0) this.setBlock(x, y, z, 2); // Dirt
                }
                
                // Place stone below dirt
                for (let y = height - 3; y > height - 6; y--) {
                    if (y >= 0) this.setBlock(x, y, z, 1); // Stone
                }
                
                // Bedrock at bottom
                if (height - 6 >= 0) this.setBlock(x, height - 6, z, 4); // Bedrock
            }
        }
        
        // Add some trees randomly
        for (let i = 0; i < 3; i++) {
            const treeX = Math.floor(Math.random() * this.size);
            const treeZ = Math.floor(Math.random() * this.size);
            
            const worldX = this.x * this.size + treeX;
            const worldZ = this.z * this.size + treeZ;
            
            // Calculate height at this position
            let surfaceY = -1;
            for (let y = 20; y >= 0; y--) {
                if (this.getBlock(treeX, y, treeZ) !== null) {
                    surfaceY = y;
                    break;
                }
            }
            
            if (surfaceY !== -1 && Math.random() > 0.7) { // 30% chance to place a tree
                this.placeTree(treeX, surfaceY + 1, treeZ);
            }
        }
    }

    placeTree(x, y, z) {
        // Simple tree: trunk and leaves
        // Trunk
        for (let i = 0; i < 4; i++) {
            this.setBlock(x, y + i, z, 0); // Wood
        }
        
        // Leaves
        for (let lx = -2; lx <= 2; lx++) {
            for (let lz = -2; lz <= 2; lz++) {
                for (let ly = 0; ly <= 2; ly++) {
                    // Skip corners to make it look more natural
                    if (Math.abs(lx) === 2 && Math.abs(lz) === 2) continue;
                    
                    const leafX = x + lx;
                    const leafY = y + 3 + ly;
                    const leafZ = z + lz;
                    
                    // Only place leaves if the spot is empty
                    if (leafX >= 0 && leafX < this.size && 
                        leafZ >= 0 && leafZ < this.size &&
                        this.getBlock(leafX, leafY, leafZ) === null) {
                        this.setBlock(leafX, leafY, leafZ, 5); // Leaves
                    }
                }
            }
        }
    }

    getBlock(x, y, z) {
        const key = `${x},${y},${z}`;
        return this.blocks[key] || null;
    }

    setBlock(x, y, z, type) {
        if (x < 0 || x >= this.size || z < 0 || z >= this.size || y < 0 || y > 255) return false;
        
        const key = `${x},${y},${z}`;
        this.blocks[key] = type;
        
        // Remove existing mesh if present
        this.removeMeshAt(x, y, z);
        
        // Create new mesh
        const geometry = this.getBlockGeometry(type);
        const material = this.getBlockMaterial(type);
        const blockMesh = new THREE.Mesh(geometry, material);
        
        blockMesh.position.set(x, y, z);
        blockMesh.castShadow = true;
        blockMesh.receiveShadow = true;
        
        this.group.add(blockMesh);
        
        return true;
    }

    removeBlock(x, y, z) {
        if (x < 0 || x >= this.size || z < 0 || z >= this.size || y < 0 || y > 255) return false;
        
        const key = `${x},${y},${z}`;
        delete this.blocks[key];
        
        this.removeMeshAt(x, y, z);
        
        return true;
    }

    removeMeshAt(x, y, z) {
        // Find and remove the mesh at the specific position
        for (let i = this.group.children.length - 1; i >= 0; i--) {
            const child = this.group.children[i];
            if (Math.floor(child.position.x) === x && 
                Math.floor(child.position.y) === y && 
                Math.floor(child.position.z) === z) {
                this.group.remove(child);
                child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(mat => mat.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            }
        }
    }

    getBlockGeometry(type) {
        return new THREE.BoxGeometry(1, 1, 1);
    }

    getBlockMaterial(type) {
        // Define materials for different block types
        const materials = [
            new THREE.MeshLambertMaterial({ color: 0x8B4513 }), // Wood: SaddleBrown
            new THREE.MeshLambertMaterial({ color: 0x808080 }), // Stone: Gray
            new THREE.MeshLambertMaterial({ color: 0x8B4513 }), // Dirt: SaddleBrown (darker)
            new THREE.MeshLambertMaterial({ color: 0x228B22 }), // Grass: ForestGreen
            new THREE.MeshLambertMaterial({ color: 0x000000 }), // Bedrock: Black
            new THREE.MeshLambertMaterial({ color: 0x2E8B57 }), // Leaves: SeaGreen
            new THREE.MeshLambertMaterial({ color: 0xFFFFFF }), // Sand: White
            new THREE.MeshLambertMaterial({ color: 0xD2B48C }), // Sandstone: Tan
            new THREE.MeshLambertMaterial({ color: 0xFF0000 }), // Redstone: Red
        ];
        
        return materials[type] || materials[0]; // Default to wood if type not found
    }
}

// Player class for handling player movement and actions
class Player {
    constructor(camera, world) {
        this.camera = camera;
        this.world = world;
        this.position = new THREE.Vector3(0, 10, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.rotation = new THREE.Vector2(0, 0); // x: yaw, y: pitch
        
        this.onGround = false;
        this.speed = 0.2;
        this.jumpStrength = 0.15;
        this.gravity = 0.01;
        
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        this.jump = false;
        
        this.setupControls();
    }

    setupControls() {
        document.addEventListener('keydown', (event) => {
            switch(event.code) {
                case 'KeyW': this.moveForward = true; break;
                case 'KeyS': this.moveBackward = true; break;
                case 'KeyA': this.moveLeft = true; break;
                case 'KeyD': this.moveRight = true; break;
                case 'Space': this.jump = true; break;
            }
        });

        document.addEventListener('keyup', (event) => {
            switch(event.code) {
                case 'KeyW': this.moveForward = false; break;
                case 'KeyS': this.moveBackward = false; break;
                case 'KeyA': this.moveLeft = false; break;
                case 'KeyD': this.moveRight = false; break;
                case 'Space': this.jump = false; break;
            }
        });

        // Mouse movement for looking around
        let isMouseDown = false;
        document.addEventListener('mousedown', () => {
            isMouseDown = true;
            document.body.requestPointerLock();
        });

        document.addEventListener('mouseup', () => {
            isMouseDown = false;
        });

        document.addEventListener('mousemove', (event) => {
            if (document.pointerLockElement === document.body) {
                this.rotation.x -= event.movementX * 0.002;
                this.rotation.y -= event.movementY * 0.002;
                
                // Clamp vertical rotation to prevent flipping
                this.rotation.y = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.rotation.y));
            }
        });
    }

    update(deltaTime) {
        // Apply gravity
        this.velocity.y -= this.gravity;
        
        // Handle jumping
        if (this.jump && this.onGround) {
            this.velocity.y = this.jumpStrength;
            this.onGround = false;
        }
        
        // Calculate movement direction based on camera orientation
        const moveSpeed = this.speed * (deltaTime / 16); // Normalize to 60fps
        const direction = new THREE.Vector3();
        
        if (this.moveForward) direction.z -= 1;
        if (this.moveBackward) direction.z += 1;
        if (this.moveLeft) direction.x -= 1;
        if (this.moveRight) direction.x += 1;
        
        if (direction.length() > 0) {
            direction.normalize();
            
            // Rotate direction vector according to camera yaw
            const angle = this.rotation.x;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            
            const newX = direction.x * cos - direction.z * sin;
            const newZ = direction.x * sin + direction.z * cos;
            
            direction.x = newX;
            direction.z = newZ;
            
            // Apply movement
            this.position.x += direction.x * moveSpeed;
            this.position.z += direction.z * moveSpeed;
        }
        
        // Apply vertical velocity (gravity/jumping)
        this.position.y += this.velocity.y * moveSpeed * 5; // Multiply by 5 to compensate for normalization
        
        // Check collisions with ground
        this.checkCollisions();
        
        // Update camera position and rotation
        this.camera.position.copy(this.position);
        this.camera.rotation.set(this.rotation.y, this.rotation.x, 0, 'YXZ');
    }

    checkCollisions() {
        // Simple collision detection with ground
        const feetY = this.position.y - 1.8; // Approximate player height
        const headY = this.position.y;
        
        // Check if standing on a block
        const blockBelow = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(feetY),
            Math.floor(this.position.z)
        );
        
        if (blockBelow !== null) {
            // Position above the block
            this.position.y = Math.ceil(feetY) + 1.8;
            this.velocity.y = 0;
            this.onGround = true;
        } else {
            this.onGround = false;
        }
        
        // Check head collision (prevent going through blocks)
        const blockAbove = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(headY),
            Math.floor(this.position.z)
        );
        
        if (blockAbove !== null && this.velocity.y > 0) {
            this.velocity.y = 0;
        }
    }

    destroyBlock() {
        // Raycast to find block to destroy
        const rayDirection = new THREE.Vector3(0, 0, -1);
        rayDirection.applyQuaternion(this.camera.quaternion);
        
        const rayOrigin = this.camera.position.clone();
        const rayLength = 5; // Max distance to detect block
        
        for (let i = 0; i < rayLength; i += 0.1) {
            const testPos = rayOrigin.clone().add(rayDirection.clone().multiplyScalar(i));
            const blockX = Math.floor(testPos.x);
            const blockY = Math.floor(testPos.y);
            const blockZ = Math.floor(testPos.z);
            
            if (this.world.getBlock(blockX, blockY, blockZ) !== null) {
                this.world.removeBlock(blockX, blockY, blockZ);
                break;
            }
        }
    }

    placeBlock(type) {
        // Raycast to find where to place block
        const rayDirection = new THREE.Vector3(0, 0, -1);
        rayDirection.applyQuaternion(this.camera.quaternion);
        
        const rayOrigin = this.camera.position.clone();
        const rayLength = 5; // Max distance to place block
        
        let lastValidPos = null;
        
        for (let i = 0; i < rayLength; i += 0.1) {
            const testPos = rayOrigin.clone().add(rayDirection.clone().multiplyScalar(i));
            const blockX = Math.floor(testPos.x);
            const blockY = Math.floor(testPos.y);
            const blockZ = Math.floor(testPos.z);
            
            if (this.world.getBlock(blockX, blockY, blockZ) !== null) {
                // Found a block, try to place on adjacent face
                lastValidPos = {x: blockX, y: blockY, z: blockZ};
                break;
            }
        }
        
        if (lastValidPos) {
            // Determine which face to place the block on
            // For simplicity, we'll place it in front of the current block
            const placeDirection = rayDirection.clone().normalize();
            const placeX = Math.floor(lastValidPos.x + Math.round(placeDirection.x));
            const placeY = Math.floor(lastValidPos.y + Math.round(placeDirection.y));
            const placeZ = Math.floor(lastValidPos.z + Math.round(placeDirection.z));
            
            // Don't place block if there's already one there
            if (this.world.getBlock(placeX, placeY, placeZ) === null) {
                this.world.setBlock(placeX, placeY, placeZ, type);
            }
        }
    }
}

// Texture Generator - creates textures based on descriptions
class TextureGenerator {
    static generateTexture(description) {
        // Create a canvas element to draw the texture
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        // Fill with a base color based on description
        let baseColor = '#FFFFFF';
        
        if (description.includes('grass')) {
            baseColor = '#4CAF50'; // Green for grass
        } else if (description.includes('wood') || description.includes('tree')) {
            baseColor = '#8B4513'; // Brown for wood
        } else if (description.includes('stone')) {
            baseColor = '#808080'; // Gray for stone
        } else if (description.includes('dirt')) {
            baseColor = '#795548'; // Brown for dirt
        } else if (description.includes('sand')) {
            baseColor = '#FFD700'; // Yellow for sand
        } else if (description.includes('water')) {
            baseColor = '#2196F3'; // Blue for water
        } else if (description.includes('leaves')) {
            baseColor = '#388E3C'; // Dark green for leaves
        }
        
        // Draw base color
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 256, 256);
        
        // Add patterns based on description
        if (description.includes('dark spots') || description.includes('patches')) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            for (let i = 0; i < 20; i++) {
                const x = Math.random() * 256;
                const y = Math.random() * 256;
                const radius = 5 + Math.random() * 15;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        if (description.includes('lines') || description.includes('wood')) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 10; i++) {
                const y = i * 25.6;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(256, y);
                ctx.stroke();
            }
        }
        
        if (description.includes('cracks') || description.includes('rough')) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 15; i++) {
                const x1 = Math.random() * 256;
                const y1 = Math.random() * 256;
                const x2 = x1 + (Math.random() - 0.5) * 100;
                const y2 = y1 + (Math.random() - 0.5) * 100;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
        }
        
        return canvas.toDataURL();
    }
}

// Initialize the game when the page loads
window.addEventListener('load', () => {
    const game = new MaincraftGame();
});