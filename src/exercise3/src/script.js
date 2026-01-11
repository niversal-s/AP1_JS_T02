"use strict";

class Ship {
  constructor(name, length, vertical) {
    this._name = name;
    this._length = length;
    this._vertical = vertical;
    this._hits = new Array(length).fill(false);
    this._startPosition = {
      x: null,
      y: null,
    };
  }
  set name(name) {
    this._name = name;
  }
  get name() {
    return this._name;
  }
  get hits() {
    return this._hits;
  }
  get length() {
    return this._length;
  }
  set vertical(vertical) {
    this._vertical = vertical;
  }
  get vertical() {
    return this._vertical;
  }
  set startPosition(position) {
    this._startPosition = position;
  }
  get startPosition() {
    return this._startPosition;
  }
  set x(x) {
    this._startPosition.x = x;
  }
  get x() {
    return this._startPosition.x;
  }
  set y(y) {
    this._startPosition.y = y;
  }
  get y() {
    return this._startPosition.y;
  }
  // попадание в корабль
  hit(position) {
    if (position >= 0 && position < this._length) {
      this._hits[position] = true;
      return true;
    }
    return false;
  }
  // утонул ли корабль
  isSunk() {
    for (let i = 0; i < this._hits.length; i++) {
      if (this._hits[i] === false) return false;
    }
    return true;
  }
}

class Board {
  constructor(size) {
    this._size = size;
    this._ships = [];
    this._grid = [];

    for (let i = 0; i < size; i++) {
      this._grid[i] = [];
      for (let j = 0; j < size; j++) {
        this._grid[i][j] = null;
      }
    }
  }
  set size(size) {
    this._size = size;
  }
  get size() {
    return this._size;
  }
  get ships() {
    return this._ships;
  }
  get grid() {
    return this._grid;
  }
  // размещение корабля на поле
  placeShip(ship, x, y) {
    const row = y;
    const col = x;

    if (row < 0 || row >= this._size || col < 0 || col >= this._size) {
      console.error("Координаты вне поля");
      return false;
    }

    if (ship.vertical) {
      // Вертикальный корабль - увеличиваем Y
      if (row + ship.length > this._size) {
        console.error("Корабль выходит за границы поля");
        return false;
      }
      for (let i = 0; i < ship.length; i++) {
        if (this._grid[row + i][col] !== null) {
          console.error("Корабль пересекается с другим кораблем");
          return false;
        }
      }
    } else {
      // Горизонтальный корабль - увеличиваем X
      if (col + ship.length > this._size) {
        console.error("Корабль выходит за границы поля");
        return false;
      }
      for (let i = 0; i < ship.length; i++) {
        if (this._grid[row][col + i] !== null) {
          console.error("Корабль пересекается с другим кораблем");
          return false;
        }
      }
    }

    ship.startPosition.x = x;
    ship.startPosition.y = y;

    if (ship.vertical) {
      // Вертикальный: увеличиваем строку Y
      for (let i = 0; i < ship.length; i++) {
        this._grid[row + i][col] = ship;
      }
    } else {
      // Горизонтальный: увеличиваем столбец X
      for (let i = 0; i < ship.length; i++) {
        this._grid[row][col + i] = ship;
      }
    }

    this.ships.push(ship);
    return true;
  }
  // поиск свободных ячеек
  findAvailableCells() {
    const AvailableCells = [];
    for (let y = 0; y < this._size; y++) {
      for (let x = 0; x < this._size; x++) {
        if (this._grid[y][x] === null) {
          AvailableCells.push({ x: x, y: y });
        }
      }
    }
    return AvailableCells;
  }
  // атака корабля
  receiveAttack(x, y) {
    if (x < 0 || x >= this._size || y < 0 || y >= this._size) {
      return false;
    }

    const ship = this._grid[y][x];
    if (ship instanceof Ship) {
      let damage;
      if (ship.vertical) {
        // Для вертикального корабля повреждение = разница по Y
        damage = y - ship.y;
      } else {
        // Для горизонтального корабля повреждение = разница по X
        damage = x - ship.x;
      }

      if (damage >= 0 && damage < ship.length) {
        ship.hit(damage);
        return true;
      }
    }
    return false;
  }
  // текущее состояние доски
  display() {
    // Вывод нумерации доски
    const charCode = "A".charCodeAt(0);

    let rowNumeration = "%c  ";

    for (let i = charCode; i < charCode + this.size; i++) {
      rowNumeration += String.fromCharCode(i) + " ";
    }

    console.log(rowNumeration, "font-weight: bold");

    for (let y = 0; y < this.size; y++) {
      let rowString = (y + 1).toString().padStart(2) + "|";
      for (let x = 0; x < this.size; x++) {
        const cell = this._grid[y][x];
        if (cell instanceof Ship) {
          let isHit = false;

          if (cell.vertical) {
            // Для вертикального корабля
            if (x === cell.x && y >= cell.y && y < cell.y + cell.length) {
              const deckIndex = y - cell.y;
              isHit = cell.hits[deckIndex];
            }
          } else {
            // Для горизонтального корабля
            if (y === cell.y && x >= cell.x && x < cell.x + cell.length) {
              const deckIndex = x - cell.x;
              isHit = cell.hits[deckIndex];
            }
          }

          if (isHit) {
            rowString += "X ";
          } else {
            rowString += "S ";
          }
        } else {
          rowString += "O ";
        }
      }
      console.log(rowString);
    }
  }
}
class Player {
  constructor(name, boardSize) {
    this._name = name;
    this._board = new Board(boardSize);
    this._boardSize = boardSize;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get board() {
    return this._board;
  }
  get boardSize() {
    return this._boardSize;
  }
  set boardSize(size) {
    this._boardSize = size;
  }
  // создает экземпляр корабля и вызывает метод из экземпляра доски
  placeShips(shipName, length, vertical, startPosition) {
    let ship = new Ship(shipName, length, vertical);
    let x = startPosition.x;
    let y = startPosition.y;
    return this._board.placeShips(ship, x, y);
  }
  // возвращает объект с координатами атаки корабля оппонента и сам экземпляр оппонента
  takeTurn(opponent) {
    let xInput = prompt("Координата Х:");
    if (xInput === null) return null;

    let x = +xInput;
    if (isNaN(x) || !Number.isInteger(x)) {
      alert("Координата X должна быть целым числом");
      return null;
    }

    let yInput = prompt("Координата Y:");
    if (yInput === null) return null;

    let y = +yInput;
    if (isNaN(y) || !Number.isInteger(y)) {
      alert("Координата Y должна быть целым числом");
      return null;
    }
    if (x < 0 || x >= opponent.boardSize) {
      alert(`Координата X должна быть от 0 до ${opponent.boardSize - 1}`);
      return null;
    }
    if (y < 0 || y >= opponent.boardSize) {
      alert(`Координата Y должна быть от 0 до ${opponent.boardSize - 1}`);
      return null;
    }
    return { x: x, y: y };
  }
}

let input = prompt("Введите имя игрока и длину доски через пробел:");
if (input) {
  let part = input.split(" ");
  if (part.length >= 2) {
    let name = part[0];
    let size = Number(part[1]);
    if (!isNaN(size)) {
      let player = new Player(name, size);
      console.log(`"${player.name}", ${player.boardSize}`);
    } else {
      console.log("Размер должен быть числом");
    }
  } else {
    console.log("Нужно ввести имя и размер");
  }
} else {
  console.log("Ввод отменен");
}
