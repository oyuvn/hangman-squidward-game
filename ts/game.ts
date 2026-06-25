// Yulia Ch | BCIT COMP 2132

// One word/hint record read from the JSON file
interface WordEntry {
    word: string;
    hint: string;
}

// Shape of the whole JSON file (an object holding an array of entries)
interface WordsFile {
    words: WordEntry[];
}

const ALPHABET:  string = "abcdefghijklmnopqrstuvwxyz";
const MAX_WRONG: number = 6;

// Grab the page elements once, each with its specific DOM type
const stageImage:   HTMLImageElement  = document.getElementById("stage-image")    as HTMLImageElement;
const hintEl:       HTMLElement        = document.getElementById("hint")           as HTMLElement;
const wrongCountEl: HTMLElement        = document.getElementById("wrong-count")    as HTMLElement;
const maxWrongEl:   HTMLElement        = document.getElementById("max-wrong")      as HTMLElement;
const wordEl:       HTMLElement        = document.getElementById("word")           as HTMLElement;
const keyboardEl:   HTMLElement        = document.getElementById("keyboard")       as HTMLElement;
const gameoverEl:   HTMLElement        = document.getElementById("gameover")       as HTMLElement;
const resultImage:  HTMLImageElement  = document.getElementById("result-image")   as HTMLImageElement;
const resultMsgEl:  HTMLElement        = document.getElementById("result-message") as HTMLElement;
const resultWordEl: HTMLElement        = document.getElementById("result-word")    as HTMLElement;
const playAgainBtn: HTMLButtonElement = document.getElementById("play-again")     as HTMLButtonElement;

// Return a random word/hint entry from the list
function pickRandom(list: WordEntry[]): WordEntry {
    const index: number = Math.floor(Math.random() * list.length);
    return list[index];
}

// Holds all state and behaviour for a round of Hangman
class HangmanGame {
    #words:    WordEntry[];
    #word:     string;
    #hint:     string;
    #wrong:    number;
    #correct:  string[];
    #maxWrong: number;
    #over:     boolean;

    constructor(words: WordEntry[], maxWrong: number = MAX_WRONG) {
        this.#words    = words;
        this.#maxWrong = maxWrong;
        this.#word     = "";
        this.#hint     = "";
        this.#wrong    = 0;
        this.#correct  = [];
        this.#over     = false;
    }

    // Pick a fresh word and reset the board, counter, image and keyboard
    newGame(): void {
        const entry: WordEntry = pickRandom(this.#words);
        this.#word    = entry.word.toLowerCase();
        this.#hint    = entry.hint;
        this.#wrong   = 0;
        this.#correct = [];
        this.#over    = false;

        hintEl.textContent       = this.#hint;
        wrongCountEl.textContent = "0";
        maxWrongEl.textContent   = String(this.#maxWrong);
        stageImage.src           = "images/squidward-0.png";
        stageImage.alt           = "Squidward, calm and composed";
        gameoverEl.classList.add("is-hidden");

        this.#buildWord();
        this.#buildKeyboard();
    }

    // Create one blank slot per letter of the current word
    #buildWord(): void {
        wordEl.innerHTML = "";
        for (const letter of this.#word) {
            const slot: HTMLElement = document.createElement("span");
            slot.className      = "letter-slot";
            slot.dataset.letter = letter;
            slot.textContent    = "";
            wordEl.appendChild(slot);
        }
    }

    // Build the clickable A-Z keyboard
    #buildKeyboard(): void {
        keyboardEl.innerHTML = "";
        for (const letter of ALPHABET) {
            const key: HTMLButtonElement = document.createElement("button");
            key.className   = "key";
            key.type        = "button";
            key.textContent = letter;
            key.addEventListener("click", () => this.guess(letter, key));
            keyboardEl.appendChild(key);
        }
    }

    // Handle a guessed letter: reveal it, or count it wrong and update the image
    guess(letter: string, button: HTMLButtonElement): void {
        if (this.#over || button.disabled) {
            return;
        }
        button.disabled = true;   // a letter can only be guessed once

        if (this.#word.indexOf(letter) >= 0) {
            this.#correct.push(letter);
            button.classList.add("correct");
            this.#revealLetter(letter);
            if (this.#isWon()) {
                this.#endGame(true);
            }
        } else {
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
    #revealLetter(letter: string): void {
        const slots: NodeListOf<Element> = wordEl.querySelectorAll(".letter-slot");
        slots.forEach(function (slot: Element) {
            const el: HTMLElement = slot as HTMLElement;
            if (el.dataset.letter === letter) {
                el.textContent = letter;
                el.classList.add("filled");
            }
        });
    }

    // Swap Squidward's image to match the number of wrong guesses
    #updateStageImage(): void {
        stageImage.src = `images/squidward-${this.#wrong}.png`;
        stageImage.alt = `Squidward after ${this.#wrong} wrong guesses`;

        const stage: HTMLElement = stageImage.parentElement as HTMLElement;
        stage.classList.remove("is-wrong");
        void stage.offsetWidth;            // force reflow so the shake replays
        stage.classList.add("is-wrong");
    }

    // The word is won once every letter has been guessed
    #isWon(): boolean {
        for (const letter of this.#word) {
            if (this.#correct.indexOf(letter) < 0) {
                return false;
            }
        }
        return true;
    }

    // Show the win/lose popup and lock the keyboard
    #endGame(won: boolean): void {
        this.#over = true;

        const keys: NodeListOf<Element> = keyboardEl.querySelectorAll(".key");
        keys.forEach(function (k: Element) {
            (k as HTMLButtonElement).disabled = true;
        });

        resultWordEl.textContent = this.#word;
        resultMsgEl.classList.remove("win", "lose");

        if (won) {
            resultMsgEl.textContent = "You won! Squidward approves.";
            resultMsgEl.classList.add("win");
            resultImage.src = "images/squidward-win.png";
            resultImage.alt = "Squidward pleased";
        } else {
            resultMsgEl.textContent = "You lost!";
            resultMsgEl.classList.add("lose");
            resultImage.src = "images/squidward-lose.png";
            resultImage.alt = "Squidward in despair";
            stageImage.src  = "images/squidward-6.png";
        }

        gameoverEl.classList.remove("is-hidden");
    }
}

// Load the words over HTTP, then start the first game
let game: HangmanGame;

fetch("json/words.json")
    .then(function (response: Response) {
        if (response.ok) {
            return response.json();
        } else {
            console.log("Network error: could not load words.json");
        }
    })
    .then(function (data: WordsFile) {
        if (data && data.words) {
            game = new HangmanGame(data.words, MAX_WRONG);
            game.newGame();
        }
    })
    .catch(function (error: unknown) {
        wordEl.innerHTML = `<p>${String(error)}. Please run this over a local HTTP server and try again.</p>`;
    });

// "Play Again" starts a brand-new round
playAgainBtn.addEventListener("click", function () {
    if (game) {
        game.newGame();
    }
});
