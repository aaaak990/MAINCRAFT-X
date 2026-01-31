# Maincraft-X - Minecraft Clone

Maincraft-X is a browser-based Minecraft-inspired game built with Three.js. It features procedural world generation, block building, and exploration in a 3D environment.

## Features

### 1. World Generation
- Procedural terrain generation with hills, valleys, and biomes
- Tree generation scattered throughout the world
- Infinite world expansion (conceptual implementation)

### 2. Block Interaction
- Place and destroy blocks with mouse controls
- Multiple block types (wood, stone, dirt, grass, etc.)
- Inventory system with hotbar for quick access

### 3. Player Movement
- First-person movement with WASD controls
- Jumping with spacebar
- Look around with mouse movement
- Collision detection with terrain

### 4. Graphics & Textures
- Basic textured blocks using color materials
- Dynamic lighting and shadows
- Performance optimized rendering

### 5. Additional Systems
- Day/night cycle (basic implementation)
- FPS counter and position tracking
- Chunk-based world management

## How to Play

1. **Movement**: Use `WASD` keys to move around
2. **Look Around**: Move mouse to look in different directions
3. **Jump**: Press `Spacebar` to jump
4. **Destroy Blocks**: Left-click to remove blocks
5. **Place Blocks**: Right-click to place selected block
6. **Select Block Type**: Click on items in the hotbar at the bottom of the screen

## Controls Summary

| Action | Key/Button |
|--------|------------|
| Move Forward | W |
| Move Backward | S |
| Strafe Left | A |
| Strafe Right | D |
| Jump | Space |
| Destroy Block | Left Mouse Button |
| Place Block | Right Mouse Button |
| Select Block | Hotbar (1-9) |

## Technical Implementation

This implementation demonstrates several core concepts of a Minecraft-style game:

- **Chunk System**: World divided into 16x16x256 sections for efficient rendering
- **Procedural Generation**: Terrain generated algorithmically using mathematical functions
- **Raycasting**: Used for block selection and placement
- **Collision Detection**: Player collision with terrain blocks
- **Performance Optimization**: Only visible blocks are rendered

## Running the Game

To run Maincraft-X locally:

1. Make sure you have a web server running
2. Open `index.html` in a modern web browser
3. Click on the game screen to enable mouse look
4. Start exploring and building!

Note: For security reasons, browsers may restrict certain features when loading HTML files directly (file:// protocol). Use a local web server for best experience.

## Project Structure

```
Maincraft-X/
├── index.html          # Main game page
├── css/
│   └── style.css       # Game styling
└── js/
    └── main.js         # Core game logic
```

## Browser Compatibility

Maincraft-X requires a modern browser with WebGL support:
- Chrome 9 or later
- Firefox 4 or later
- Safari 5.1 or later
- Edge 12 or later

## Future Enhancements

Potential improvements for future versions:
- More complex biome generation
- Weather systems
- Mob AI and interactions
- Advanced crafting system
- Multiplayer support
- Sound effects
- Better texture mapping
- Water physics
- Cave generation

## License

This project is created for educational purposes and demonstration of game development concepts.