"use strict";
// Yulia Ch | BCIT COMP 2132
const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const MAX_WRONG = 6;
// Grab the page elements once, each with its specific DOM type
const stageImage = document.getElementById("stage-image");
const hintEl = document.getElementById("hint");
const wrongCountEl = document.getElementById("wrong-count");
const maxWrongEl = document.getElementById("max-wrong");
const wordEl = document.getElementById("word");
const keyboardEl = document.getElementById("keyboard");
const gameoverEl = document.getElementById("gameover");
const resultImage = document.getElementById("result-image");
const resultMsgEl = document.getElementById("result-message");
const resultWordEl = document.getElementById("result-word");
const playAgainBtn = document.getElementById("play-again");
// Return a random word/hint entry from the list
function pickRandom(list) {
    const index = Math.floor(Math.random() * list.length);
    return list[index];
}
// Holds all state and behaviour for a round of Hangman
class HangmanGame {
    #words;
    #word;
    #hint;
    #wrong;
    #correct;
    #maxWrong;
    #over;
    constructor(words, maxWrong = MAX_WRONG) {
        this.#words = words;
        this.#maxWrong = maxWrong;
        this.#word = "";
        this.#hint = "";
        this.#wrong = 0;
        this.#correct = [];
        this.#over = false;
    }
    // Pick a fresh word and reset the board, counter, image and keyboard
    newGame() {
        const entry = pickRandom(this.#words);
        this.#word = entry.word.toLowerCase();
        this.#hint = entry.hint;
        this.#wrong = 0;
        this.#correct = [];
        this.#over = false;
        hintEl.textContent = this.#hint;
        wrongCountEl.textContent = "0";
        maxWrongEl.textContent = String(this.#maxWrong);
        stageImage.src = "images/squidward-0.png";
        stageImage.alt = "Squidward, calm and composed";
        gameoverEl.classList.add("is-hidden");
        this.#buildWord();
        this.#buildKeyboard();
    }
    // Create one blank slot per letter of the current word
    #buildWord() {
        wordEl.innerHTML = "";
        for (const letter of this.#word) {
            const slot = document.createElement("span");
            slot.className = "letter-slot";
            slot.dataset.letter = letter;
            slot.textContent = "";
            wordEl.appendChild(slot);
        }
    }
    // Build the clickable A-Z keyboard
    #buildKeyboard() {
        keyboardEl.innerHTML = "";
        for (const letter of ALPHABET) {
            const key = document.createElement("button");
            key.className = "key";
            key.type = "button";
            key.textContent = letter;
            key.addEventListener("click", () => this.guess(letter, key));
            keyboardEl.appendChild(key);
        }
    }
    // Handle a guessed letter: reveal it, or count it wrong and update the image
    guess(letter, button) {
        if (this.#over || button.disabled) {
            return;
        }
        button.disabled = true; // a letter can only be guessed once
        if (this.#word.indexOf(letter) >= 0) {
            this.#correct.push(letter);
            button.classList.add("correct");
            this.#revealLetter(letter);
            if (this.#isWon()) {
                this.#endGame(true);
            }
        }
        else {
            this.#wrong++;
            button.classList.add("wrong");
            wrongCountEl.textContent = String(this.#wrong);
            this.#updateStageImage();
            if (this.#wrong >= this.#maxWrong) {
                this.#endGame(false);
            }
        }
    }
    // Fill in a correctly guessed letter everywhere it appears in the word
    #revealLetter(letter) {
        const slots = wordEl.querySelectorAll(".letter-slot");
        slots.forEach(function (slot) {
            const el = slot;
            if (el.dataset.letter === letter) {
                el.textContent = letter;
                el.classList.add("filled");
            }
        });
    }
    // Swap Squidward's image to match the number of wrong guesses
    #updateStageImage() {
        stageImage.src = `images/squidward-${this.#wrong}.png`;
        stageImage.alt = `Squidward after ${this.#wrong} wrong guesses`;
        const stage = stageImage.parentElement;
        stage.classList.remove("is-wrong");
        void stage.offsetWidth; // force reflow so the shake replays
        stage.classList.add("is-wrong");
    }
    // The word is won once every letter has been guessed
    #isWon() {
        for (const letter of this.#word) {
            if (this.#correct.indexOf(letter) < 0) {
                return false;
            }
        }
        return true;
    }
    // Show the win/lose popup and lock the keyboard
    #endGame(won) {
        this.#over = true;
        const keys = keyboardEl.querySelectorAll(".key");
        keys.forEach(function (k) {
            k.disabled = true;
        });
        resultWordEl.textContent = this.#word;
        resultMsgEl.classList.remove("win", "lose");
        if (won) {
            resultMsgEl.textContent = "You won! Squidward approves.";
            resultMsgEl.classList.add("win");
            resultImage.src = "images/squidward-win.png";
            resultImage.alt = "Squidward pleased";
        }
        else {
            resultMsgEl.textContent = "You lost!";
            resultMsgEl.classList.add("lose");
            resultImage.src = "images/squidward-lose.png";
            resultImage.alt = "Squidward in despair";
            stageImage.src = "images/squidward-6.png";
        }
        gameoverEl.classList.remove("is-hidden");
    }
}
// Load the words over HTTP, then start the first game
let game;
fetch("json/words.json")
    .then(function (response) {
    if (response.ok) {
        return response.json();
    }
    else {
        console.log("Network error: could not load words.json");
    }
})
    .then(function (data) {
    if (data && data.words) {
        game = new HangmanGame(data.words, MAX_WRONG);
        game.newGame();
    }
})
    .catch(function (error) {
    wordEl.innerHTML = `<p>${String(error)}. Please run this over a local HTTP server and try again.</p>`;
});
// "Play Again" starts a brand-new round
playAgainBtn.addEventListener("click", function () {
    if (game) {
        game.newGame();
    }
});
