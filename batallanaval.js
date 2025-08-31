var view = {

    displayMessage: function(msg) {
        var messageArea = document.getElementById("messageArea");
        messageArea.innerHTML = msg;
    },

    displayHit: function(location) {
        var cell = document.getElementById(location);
        cell.setAttribute("class", "hit");
    },

    displaySea: function(location) {
        var cell = document.getElementById(location);
        cell.setAttribute("class", "sea");
    }
}

var model = {
    boardSize: 7,
    numShips: 3,
    shipLenght: 3,
    shipsSunk: 0,

    ships: [{ locations: [0, 0, 0], hits: ["", "", ""] }, 
            { locations: [0, 0, 0], hits: ["", "", ""] },
            { locations: [0, 0, 0], hits: ["", "", ""] } ],

    fire: function(guess) {

        for(var i = 0; i < this.numShips; i++) {
            var ship = this.ships[i];

            var index = ship.locations.indexOf(guess);
            
            if (index >= 0){
                
                ship.hits[index] = "hit";

                view.displayHit(guess);
                view.displayMessage("HIT!");        

                if (this.isSunk(ship)) {
                    view.displayMessage("Hundiste mi barco!");
                    this.shipsSunk++;
                }

                return true;
            }
        }

        view.displaySea(guess);
        view.displayMessage("Fallaste");

        return false;
    },

    isSunk: function(ship) {

        for (var i = 0; i < this.shipLenght; i++) {
            if (ship.hits[i] !== "hit") {
                return false;
            }
        }

        return true;
    },

    generateShipLocations: function() {
        var locations;

        for (var i = 0; i < this.numShips; i++) {
            
            do {
                locations = this.generateShip();
            } while (this.collision(locations));

            this.ships[i].locations = locations;
        }
    },

    generateShip: function() {
        var direction = Math.floor(Math.random() * 2);
        var row;
        var col;

        // 1 means horizontal
        if (direction === 1) {
            row = Math.floor(Math.random() * this.boardSize);
            col = Math.floor(Math.random() * (this.boardSize - 2));
        // 0 means vertical
        } else {
            row = Math.floor(Math.random() * (this.boardSize - 2));
            col = Math.floor(Math.random() * this.boardSize);
        }

        var newShipLocations = [];
        for (var i = 0; i < this.shipLenght; i++) {
            if (direction === 1) {
                newShipLocations.push(row + "" + (col + i));
            } else {
                newShipLocations.push((row + i) +  "" + col);
            }
        }

        return newShipLocations;
    },

    collision: function(locations) {

        for (var i = 0; i < this.numShips; i++) {
            var ship = this.ships[i];
            var collisionPlacesFromShip = this.generateCollisionPlaces(ship.locations);

            for(var j = 0; j < locations.length; j++) {
                if (collisionPlacesFromShip.indexOf(locations[j]) >= 0) {
                    return true;
                }
            }
        }

        return false;
    },

    generateCollisionPlaces: function(locations) {
        const collisionPlaces = new Set();

        for (var i = 0; i < locations.length; i++) {
            
            if (locations[i] === 0) {
                continue;
            }

            var row = locations[i].charAt(0);
            var col = locations[i].charAt(1);

            collisionPlaces.add(row + "" + col);

            collisionPlaces.add(row + "" + (col - 1));
            collisionPlaces.add(row + "" + (col + 1));

            collisionPlaces.add((row - 1) + "" +  col);
            collisionPlaces.add((row + 1) + "" +  col);
        }

        return Array.from(collisionPlaces);
    }
}

var controller = {
    guesses: 0,

    processGuess: function(guess) {

        var location = this.parseGuess(guess);

        if (location) {
            this.guesses++;
            var hit = model.fire(location);

            if (hit && model.shipsSunk === model.numShips) {
                view.displayMessage("Hundiste todos mis barcos de guerra, en " + this.guesses + " intentos");
            }
        }
    },

    parseGuess: function(guess) {
        
        var alphabet = ["A", "B", "C", "D", "E", "F", "G"];

        if (guess === null || guess.length !== 2) {
            alert("Oops, please ener a letter and a numbre on the board");
        } else {
            var firstChar = guess.charAt(0);
            var row = alphabet.indexOf(firstChar);
            var column = guess.charAt(1);

            if (isNaN(row) || isNaN(column)) {
                alert("Oops, that isn't on the board.");
            } else if (row < 0 || row >= model.boardSize ||
                 column < 0 || column >= model.boardSize) {
                    alert("Oops, that's off the board!");
            } else {
                return row + column;
            }
        }
        return null;
    }
}

function init() {
    
    var fireButton = document.getElementById("fireButton");
    fireButton.onclick = handleFireButton;

    var guessInput = document.getElementById("guessInput");
    guessInput.addEventListener("keydown", handleKeyPress);

    model.generateShipLocations();
}

function handleFireButton() {
    var guessInput = document.getElementById("guessInput");
    var guess = guessInput.value;
    controller.processGuess(guess);
    guessInput.value = "";
}

function handleKeyPress(event) {

    var fireButton = document.getElementById("fireButton");

    if (event.key === "Enter") {
        fireButton.click(); // Simula el click del botón
        event.preventDefault(); // Previene comportamiento por defecto
    }
}

window.onload = init;