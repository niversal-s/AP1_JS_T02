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

let shipName = prompt("Введите имя корабля:");
let length = +prompt("Введите длинну корабля:");
let vertical = +prompt(
  "Введите расположение (0 - горизонтальное,  1 - вертикальное):"
);

let ShipTest = new Ship(shipName, length, vertical);

ShipTest.hit(0);
ShipTest.hit(1);

console.log(
  `"${ShipTest.name}", ${ShipTest.length}, ${
    ShipTest.vertical
  }. ${ShipTest.isSunk()}`
);
