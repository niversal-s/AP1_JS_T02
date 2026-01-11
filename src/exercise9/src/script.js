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
    const row = y; // строка y
    const col = x; // столбец x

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
    return this._board.placeShip(ship, x, y);
  }
  // возвращает объект с координатами атаки корабля оппонента и сам экземпляр оппонента
  async takeTurn(opponent) {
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

class HumanPlayer extends Player {
  constructor(name, boardSize) {
    super(name, boardSize);
  }
  placeShips(shipName, length, vertical, startPosition) {
    console.log(`${this._name} размещает корабль "${shipName}"`);
    return super.placeShips(shipName, length, vertical, startPosition);
  }
  async takeTurn(opponent) {
    return await super.takeTurn(opponent);
  }
}

class AIPlayer extends Player {
  constructor(name, boardSize) {
    super(name || "AIPlayer", boardSize);
    this._attackedCells = new Set();
  }
  placeShips(shipName, length, vertical, startPosition) {
    let attempts = 0;
    let maxAttempts = 100;

    while (attempts < maxAttempts) {
      const randomX = Math.floor(Math.random() * this._boardSize);
      const randomY = Math.floor(Math.random() * this._boardSize);
      const randomvertical = Math.random() * 0.5;

      const ship = new Ship(shipName, length, randomvertical);
      const success = this._board.placeShip(ship, randomX, randomY);

      if (success) {
        console.log(`${this._name} разместил "${shipName}"`);
        return true;
      }
      attempts++;
    }
    console.error(`${this._name} не смог разместить "${shipName}"`);
    return false;
  }
  async takeTurn(opponent) {
    const allCells = [];
    for (let y = 0; y < opponent.boardSize; y++) {
      for (let x = 0; x < opponent.boardSize; x++) {
        allCells.push({ x, y });
      }
    }
    const AvailableCells = allCells.filter((cell) => {
      const cellKey = `${cell.x},${cell.y}`;
      return !this._attackedCells.has(cellKey);
    });

    const randomIndex = Math.floor(Math.random() * AvailableCells.length);
    const x = AvailableCells[randomIndex].x;
    const y = AvailableCells[randomIndex].y;

    const cell = `${x},${y}`;
    this._attackedCells.add(cell);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log(`${this._name} атакует (${x}, ${y})`);
    return { x, y };
  }
}

class App {
  constructor(boardSize, shipCount, maxShipLength) {
    this._boardSize = boardSize;
    this._shipCount = shipCount;
    this._maxShipLength = maxShipLength;
    this._firstPlayer = null;
    this._secondPlayer = null;
  }
  get boardSize() {
    return this._boardSize;
  }
  set boardSize(size) {
    this._boardSize = size;
  }
  get maxShipLength() {
    return this._maxShipLength;
  }
  set maxShipLength(len) {
    this._maxShipLength = len;
  }
  get shipCount() {
    return this._shipCount;
  }
  set shipCount(count) {
    this._shipCount = count;
  }
  get firstPlayer() {
    return this._firstPlayer;
  }
  set firstPlayer(player) {
    this._firstPlayer = player;
  }
  get secondPlayer() {
    return this._secondPlayer;
  }
  set secondPlayer(player) {
    this._secondPlayer = player;
  }

  shipArrangement(player, shipCount, maxShipLength) {
    for (let i = 0; i < shipCount; i++) {
      console.log(`\nРасстановка корабля ${i + 1} из ${shipCount}`);

      let shipPlaced = false;

      while (!shipPlaced) {
        let shipName = prompt("Введите имя корабля:");
        if (shipName === null) return false;
        if (!shipName.trim()) {
          alert("Имя корабля не может быть пустым");
          continue;
        }

        let length;
        let validLength = false;
        while (!validLength) {
          let lengthInput = prompt("Введите длину корабля:");
          if (lengthInput === null) return false;

          length = +lengthInput;
          if (length >= 1 && length <= maxShipLength && !isNaN(length)) {
            validLength = true;
          } else {
            alert(`Длина должна быть от 1 до ${maxShipLength}`);
          }
        }

        let vertical;
        let validOrientation = false;
        while (!validOrientation) {
          let verticalInput = prompt(
            "Введите расположение (0 - горизонтальное, 1 - вертикальное):"
          );
          if (verticalInput === null) return false;

          if (verticalInput === "0" || verticalInput === "1") {
            vertical = verticalInput === "1";
            validOrientation = true;
          } else {
            alert("Введите 0 (горизонтально) или 1 (вертикально)");
          }
        }

        let x, y;
        let validCoords = false;
        while (!validCoords) {
          let xInput = prompt("Координата X для расстановки:");
          if (xInput === null) return false;
          x = +xInput;

          let yInput = prompt("Координата Y для расстановки:");
          if (yInput === null) return false;
          y = +yInput;

          if (
            isNaN(x) ||
            isNaN(y) ||
            x < 0 ||
            y < 0 ||
            x >= player.boardSize ||
            y >= player.boardSize
          ) {
            alert(`Координаты должны быть от 0 до ${player.boardSize - 1}`);
            continue;
          }
          validCoords = true;
        }

        let ship = new Ship(shipName, length, vertical);
        const placed = player.board.placeShip(ship, x, y);

        if (!placed) {
          alert("Не удалось разместить корабль. Попробуйте другие параметры.");
        } else {
          shipPlaced = true;
          console.log(`Корабль "${shipName}" успешно размещен!`);
        }
      }
    }
    return true;
  }
  // метод для автоматического расположения кораблей для AI
  aiShipArrangement(player, shipCount, maxShipLength) {
    console.log(`AI автоматически расставлет корабли`);
    for (let i = 0; i < shipCount; i++) {
      let attempts = 0;
      let maxAttempts = 100;
      let shipPlaced = false;

      const shipName = `Корабль ${i + 1}`;
      while (!shipPlaced && attempts < maxAttempts) {
        const length = Math.floor(Math.random() * maxShipLength) + 1;
        const x = Math.floor(Math.random() * this._boardSize);
        const y = Math.floor(Math.random() * this._boardSize);
        const vertical = Math.random() * 0.5;

        const ship = new Ship(shipName, length, vertical);
        const placed = player.board.placeShip(ship, x, y);
        if (placed) {
          shipPlaced = true;
          console.log(`AI разместил "${shipName}" длиной ${length}`);
        }
        attempts++;
      }
      if (!shipPlaced) {
        console.error(`AI не смог разместить корабль ${i + 1}`);
        return false;
      }
    }
    return true;
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async run() {
    console.log("НАЧАЛО ИГРЫ");

    let player1Name = prompt("Введите имя первого игрока:");
    if (!player1Name || player1Name.trim() === "") player1Name = "Игрок 1";
    let player1Type;
    while (true) {
      const typeInput = prompt(
        "Тип первого игрока (1 — человек, 0 — компьютер):"
      );
      if (typeInput === null) return;

      if (typeInput === "1" || typeInput === "0") {
        player1Type = typeInput === "1";
        break;
      } else {
        alert("Введите 1 (человек) или 0 (компьютер)");
      }
    }

    let player2Name = prompt("Введите имя второго игрока:");
    if (!player2Name || player2Name.trim() === "") player2Name = "AIPlayer";
    let player2Type;
    while (true) {
      const typeInput = prompt(
        "Тип второго игрока (1 — человек, 0 — компьютер):"
      );
      if (typeInput === null) return;

      if (typeInput === "1" || typeInput === "0") {
        player2Type = typeInput === "1";
        break;
      } else {
        alert("Введите 1 (человек) или 0 (компьютер)");
      }
    }

    if (player1Type) {
      this._firstPlayer = new HumanPlayer(player1Name, this._boardSize);
    } else {
      this._firstPlayer = new AIPlayer(player1Name, this._boardSize);
    }

    if (player2Type) {
      this._secondPlayer = new HumanPlayer(player2Name, this._boardSize);
    } else {
      this._secondPlayer = new AIPlayer(player2Name, this._boardSize);
    }

    console.log(
      `\nПервый игрок: ${this._firstPlayer.name} (${
        player1Type ? "человек" : "компьютер"
      })`
    );
    console.log(
      `Второй игрок: ${this._secondPlayer.name} (${
        player2Type ? "человек" : "компьютер"
      })`
    );

    // Расстановка кораблей первого игрока
    if (player1Type) {
      console.log(`\n${this._firstPlayer.name} расставляет корабли`);
      //console.log(`Начальное состояние доски ${this._firstPlayer.name}:`);
      //this._firstPlayer.board.display();

      if (
        !this.shipArrangement(
          this._firstPlayer,
          this._shipCount,
          this._maxShipLength
        )
      ) {
        console.log("Расстановка кораблей прервана");
        return;
      }
    } else {
      if (
        !this.aiShipArrangement(
          this._firstPlayer,
          this._shipCount,
          this._maxShipLength
        )
      ) {
        console.log("Расстановка кораблей прервана");
        return;
      }
    }

    console.log(
      `\nИтоговое состояние доски ${this._firstPlayer.name} после расстановки:`
    );
    this._firstPlayer.board.display();

    // Расстановка кораблей второго игрока
    if (player2Type) {
      // Человек расставляет вручную
      console.log(`\n${this._secondPlayer.name} расставляет корабли`);
      //console.log(`Начальное состояние доски ${this._secondPlayer.name}:`);
      //this._secondPlayer.board.display();

      if (
        !this.shipArrangement(
          this._secondPlayer,
          this._shipCount,
          this._maxShipLength
        )
      ) {
        console.log("Расстановка кораблей прервана");
        return;
      }
    } else {
      // AI расставляет автоматически
      if (
        !this.aiShipArrangement(
          this._secondPlayer,
          this._shipCount,
          this._maxShipLength
        )
      ) {
        console.log("Расстановка кораблей прервана");
        return;
      }
    }

    console.log(
      `\nИтоговое состояние доски ${this._secondPlayer.name} после расстановки:`
    );
    this._secondPlayer.board.display();

    // Вывод информации о кораблях
    console.log("\nИНФОРМАЦИЯ О КОРАБЛЯХ");

    const player1Ships = this._firstPlayer.board.ships;
    const player2Ships = this._secondPlayer.board.ships;

    for (let ship of player1Ships) {
      const orientation = ship.vertical ? "1" : "0";
      const info = `"${this._firstPlayer.name} ${player1Ships.length} ${ship.length} ${ship.startPosition.x},${ship.startPosition.y} ${orientation}"`;
      console.log(info);
    }

    for (let ship of player2Ships) {
      const orientation = ship.vertical ? "1" : "0";
      const info = `"${this._secondPlayer.name} ${player2Ships.length} ${ship.length} ${ship.startPosition.x},${ship.startPosition.y} ${orientation}"`;
      console.log(info);
    }

    console.log("\nНАЧАЛО БОЯ");

    /*
    console.log(`\nНачальное состояние доски ${this._firstPlayer.name}:`);
    this._firstPlayer.board.display();
    console.log(`\nНачальное состояние доски ${this._secondPlayer.name}:`);
    this._secondPlayer.board.display();
    */

    let currentPlayer = this._firstPlayer;
    let opponent = this._secondPlayer;
    let turnNumber = 1;
    let winner = null;

    const saveMove = [];

    while (true) {
      console.log(`ХОД ${turnNumber}`);
      console.log(`Ход игрока: ${currentPlayer.name}`);

      console.log("Задержка 1 секунда!");
      await this.sleep(1000);

      const turnResult = await currentPlayer.takeTurn(opponent);
      if (!turnResult) {
        console.log("Некорректный ввод координат");
        continue;
      }

      const x = turnResult.x;
      const y = turnResult.y;

      const moveInfo = `"${currentPlayer.name} (${x},${y})"`;
      saveMove.push(moveInfo);

      const hit = opponent.board.receiveAttack(x, y);
      if (hit) {
        console.log(`${currentPlayer.name} попал в (${x},${y})!`);
        const ship = opponent.board.grid[y][x];
        if (ship && ship.isSunk()) {
          console.log(`Корабль "${ship.name}" потоплен!`);
        }
        console.log(`\nОбновленное состояние доски ${opponent.name}:`);
        opponent.board.display();

        let allShipsSunk = true;
        for (let ship of opponent.board.ships) {
          if (!ship.isSunk()) {
            allShipsSunk = false;
            break;
          }
        }

        if (allShipsSunk) {
          winner = currentPlayer;
          console.log(`\n${currentPlayer.name} ВЫИГРАЛ!`);

          console.log("\nВЫВОД ХОДОВ");
          for (let move of saveMove) {
            console.log(move);
          }

          console.log(`\n"${winner.name}"`);

          console.log(`\nФинальное состояние доски ${this._firstPlayer.name}:`);
          this._firstPlayer.board.display();
          console.log(
            `\nФинальное состояние доски ${this._secondPlayer.name}:`
          );
          this._secondPlayer.board.display();
          return;
        }
      } else {
        console.log(`${currentPlayer.name} промахнулся по (${x},${y})!`);
      }
      [currentPlayer, opponent] = [opponent, currentPlayer];
      turnNumber++;
    }
  }
}

let app = new App(5, 1, 3);
//debugger;
app.run();
