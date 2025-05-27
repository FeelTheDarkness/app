// Binary Space Partitioning for dungeon generation
export class BSPNode {
  constructor(x, y, width, height, depth = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.depth = depth;
    this.leftChild = null;
    this.rightChild = null;
    this.room = null;
    this.corridors = [];
  }

  // Check if this is a leaf node
  isLeaf() {
    return this.leftChild === null && this.rightChild === null;
  }

  // Split the node
  split(minRoomSize = 6) {
    if (!this.isLeaf()) return false;

    // Stop splitting if too small
    if (this.width < minRoomSize * 2 || this.height < minRoomSize * 2) {
      return false;
    }

    // Determine split direction
    const splitHorizontal = Math.random() > 0.5;
    
    if (splitHorizontal) {
      // Split horizontally
      const splitY = Math.floor(this.height * (0.3 + Math.random() * 0.4));
      this.leftChild = new BSPNode(this.x, this.y, this.width, splitY, this.depth + 1);
      this.rightChild = new BSPNode(this.x, this.y + splitY, this.width, this.height - splitY, this.depth + 1);
    } else {
      // Split vertically
      const splitX = Math.floor(this.width * (0.3 + Math.random() * 0.4));
      this.leftChild = new BSPNode(this.x, this.y, splitX, this.height, this.depth + 1);
      this.rightChild = new BSPNode(this.x + splitX, this.y, this.width - splitX, this.height, this.depth + 1);
    }

    return true;
  }

  // Create room in this node
  createRoom(marginMin = 1, marginMax = 3) {
    if (this.isLeaf()) {
      const margin = marginMin + Math.floor(Math.random() * (marginMax - marginMin));
      const roomWidth = this.width - margin * 2;
      const roomHeight = this.height - margin * 2;
      
      if (roomWidth > 3 && roomHeight > 3) {
        this.room = {
          x: this.x + margin,
          y: this.y + margin,
          width: roomWidth,
          height: roomHeight
        };
      }
    }
  }

  // Get all rooms in this subtree
  getRooms() {
    const rooms = [];
    if (this.isLeaf()) {
      if (this.room) rooms.push(this.room);
    } else {
      if (this.leftChild) rooms.push(...this.leftChild.getRooms());
      if (this.rightChild) rooms.push(...this.rightChild.getRooms());
    }
    return rooms;
  }

  // Get center point of the node
  getCenter() {
    return {
      x: this.x + Math.floor(this.width / 2),
      y: this.y + Math.floor(this.height / 2)
    };
  }
}

export class BSPDungeon {
  constructor(width, height, maxDepth = 4, minRoomSize = 6) {
    this.width = width;
    this.height = height;
    this.maxDepth = maxDepth;
    this.minRoomSize = minRoomSize;
    this.root = new BSPNode(0, 0, width, height);
    this.grid = Array(height).fill().map(() => Array(width).fill(0));
  }

  // Generate the dungeon
  generate() {
    this.splitRecursively(this.root, 0);
    this.createRooms(this.root);
    this.createCorridors(this.root);
    this.fillGrid();
    return this.grid;
  }

  // Recursively split nodes
  splitRecursively(node, depth) {
    if (depth >= this.maxDepth) return;
    
    if (node.split(this.minRoomSize)) {
      this.splitRecursively(node.leftChild, depth + 1);
      this.splitRecursively(node.rightChild, depth + 1);
    }
  }

  // Create rooms in all leaf nodes
  createRooms(node) {
    if (node.isLeaf()) {
      node.createRoom();
    } else {
      if (node.leftChild) this.createRooms(node.leftChild);
      if (node.rightChild) this.createRooms(node.rightChild);
    }
  }

  // Create corridors between rooms
  createCorridors(node) {
    if (node.isLeaf()) return;

    const leftRooms = node.leftChild.getRooms();
    const rightRooms = node.rightChild.getRooms();

    if (leftRooms.length > 0 && rightRooms.length > 0) {
      const leftRoom = leftRooms[Math.floor(Math.random() * leftRooms.length)];
      const rightRoom = rightRooms[Math.floor(Math.random() * rightRooms.length)];
      
      this.createCorridor(leftRoom, rightRoom);
    }

    this.createCorridors(node.leftChild);
    this.createCorridors(node.rightChild);
  }

  // Create a corridor between two rooms
  createCorridor(room1, room2) {
    const start = {
      x: room1.x + Math.floor(room1.width / 2),
      y: room1.y + Math.floor(room1.height / 2)
    };
    const end = {
      x: room2.x + Math.floor(room2.width / 2),
      y: room2.y + Math.floor(room2.height / 2)
    };

    // L-shaped corridor
    const corner = Math.random() > 0.5 ? 
      { x: start.x, y: end.y } : 
      { x: end.x, y: start.y };

    this.createHorizontalTunnel(start.x, corner.x, start.y);
    this.createVerticalTunnel(start.y, corner.y, corner.x);
    this.createHorizontalTunnel(corner.x, end.x, end.y);
    this.createVerticalTunnel(corner.y, end.y, end.x);
  }

  // Create horizontal tunnel
  createHorizontalTunnel(x1, x2, y) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    for (let x = minX; x <= maxX; x++) {
      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        this.grid[y][x] = 2; // Corridor
      }
    }
  }

  // Create vertical tunnel
  createVerticalTunnel(y1, y2, x) {
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    for (let y = minY; y <= maxY; y++) {
      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        this.grid[y][x] = 2; // Corridor
      }
    }
  }

  // Fill the grid with rooms and corridors
  fillGrid() {
    const rooms = this.root.getRooms();
    
    // Fill rooms
    rooms.forEach(room => {
      for (let y = room.y; y < room.y + room.height; y++) {
        for (let x = room.x; x < room.x + room.width; x++) {
          if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.grid[y][x] = 1; // Room floor
          }
        }
      }
    });
  }
}