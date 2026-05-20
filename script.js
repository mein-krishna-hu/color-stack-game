"use strict";
//Game constants and state
const BAR_COUNT = 4;
const CAPACITY = 4;
let selectedBarIndex = null;
let moveCount = 0;
const COLORS = ["red", "blue", "green"];
function copyBars(source) {
  return source.map((bar) => [...bar]);
}
function getSolvedState() {
  return [
    Array(CAPACITY).fill("red"),
    Array(CAPACITY).fill("blue"),
    Array(CAPACITY).fill("green"),
    [],
  ];
}
function scrambleState(state, steps = 45) {
  let newState = copyBars(state);
  for (let step = 0; step < steps; step++) {
    const nonEmpty = [];
    const nonFull = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      if (newState[i].length > 0) nonEmpty.push(i);
      if (newState[i].length < CAPACITY) nonFull.push(i);
    }
    if (nonEmpty.length === 0 || nonFull.length === 0) break;

    const from = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
    let to;
    do {
      to = nonFull[Math.floor(Math.random() * nonFull.length)];
    } while (to === from && nonFull.length > 1);

    const block = newState[from].pop();
    newState[to].push(block);
  }
  return newState;
}
function resetGame() {
  const solved = getSolvedState();
  bars = scrambleState(solved, 45);
  selectedBarIndex = null;
  moveCount = 0;
  render();
  const statusDiv = document.getElementById("gameStatus");
  statusDiv.textContent = `Moves: 0 | Click a bar, then another bar to move top block.`;
  statusDiv.style.background = "#0f172a";
  statusDiv.style.color = "#facc15";
}
function render() {
  //get all the bar divs from html

  const barElements = document.querySelectorAll(".bar");
  if (checkWin()) {
    const statusDiv = document.getElementById("gameStatus");
    statusDiv.textContent = `🥳You Win!🥳 (${moveCount} moves) `;
    statusDiv.style.background = "#22c55e";
    statusDiv.style.color = "white";
  }
  //loop through each bar (0 to 3)
  for (let i = 0; i < BAR_COUNT; i++) {
    
    const barDiv = barElements[i];
    const blocks = bars[i]; // array of colors for this bar
    //clear everything inside this bar ( so we can redraw)
    console.log("render() called, bars =", bars);
    console.log(`Bar ${i}: blocks =`, blocks);
    barDiv.innerHTML = "";
    //add the blocks as <div> elements
    for (let color of blocks) {
      const blockDiv = document.createElement("div");
      blockDiv.className = `block ${color}`;
      barDiv.appendChild(blockDiv);
    }

    //Add empty placeholders to fill up to capacity (4)
    const emptySlots = CAPACITY - blocks.length;
    for (let e = 0; e < emptySlots; e++) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-slot";
      barDiv.appendChild(emptyDiv);
    }
    //win check & message

    //apply selecterd calss if this bar is selected
    if (selectedBarIndex === i) {
      barDiv.classList.add("selected");
    } else {
      barDiv.classList.remove("selected");
    }
  }
}

//this is the game board : an array of 4 bars , each bar is an array of colors( bottom to top)
let bars = [
  ["red", "red", "red", "red"], //bar 0
  ["blue", "blue", "blue", "blue"], //bar 1
  ["green", "green", "green", "green"], //bar2
  [], //bar 3 empty
];
function isLegalMove(fromIdx, toIdx) {
  const fromBar = bars[fromIdx];
  const toBar = bars[toIdx];

  //source bar must have at least on block
  if (fromBar.length === 0) return false;

  //target bar must have space
  if (toBar.length === CAPACITY) return false;

  const movingColor = fromBar[fromBar.length - 1];
  //top block color
  //if target is emepy , any color is allowed
  if (toBar.length === 0) return true;

  //Otherwise , moving color must match target's top color
  const targetTopColor = toBar[toBar.length - 1];
  return movingColor === targetTopColor;
}
function executeMove(fromIdx, toIdx) {
  //remove the top block from source bar
  const block = bars[fromIdx].pop();
  //add it to the target bar
  bars[toIdx].push(block);
  moveCount++;
}
let messageTimeout;
function checkWin() {
  let fullUniform = 0;
  let empty = 0;
  for (let i = 0; i < BAR_COUNT; i++) {
    const bar = bars[i];
    if (bar.length === 0) {
      empty++;
    } else if (bar.length === CAPACITY) {
      const firstColor = bar[0];
      if (bar.every((color) => color === firstColor)) {
        fullUniform++;
      }
    }
  }
  return fullUniform === 3 && empty === 1;
}

function showMessage(msg, type = "normal") {
  const statusDiv = document.getElementById("gameStatus");
  statusDiv.textContent = msg;
  if (type === "error") {
    statusDiv.style.background = "#dc2626";
    statusDiv.style.color = "white";
    clearTimeout(messageTimeout);
    messageTimeout = setTimeout(() => {
      if (typeof checkWin === "undefined" || !checkWin()) {
        statusDiv.textContent = `Moves: ${moveCount || 0} | Click a bar, then another bar to move top block.`;
        statusDiv.style.background = "#0f172a";
        statusDiv.style.color = "#facc15";
      }
    }, 1500);
  }
}

//handle clicks on bars
function onBarClick(event) {
  //Find the acutal bar element ( even if clicked on a block)
  const barDiv = event.target.closest(".bar");
  if (!barDiv) return;
  if (checkWin()) return; // No moves allowed after winning

  //get the bar index from the data-index attribute
  const index = parseInt(barDiv.getAttribute("data-index"));

  //If no bar is selected , select this one
  if (selectedBarIndex === null) {
    //only select if bar has at least one block
    if (bars[index].length > 0) {
      selectedBarIndex = index;
      render(); //re-draw to show selected highlight
    } else {
      showMessage("⚠️Cannot select empty bar", "error");
    }
    return;
  }
  //case 2: A bar is already selected
  const fromIdx = selectedBarIndex;
  const toIdx = index;
  //check if trying to move the same bar -> just deselect
  if (fromIdx === toIdx) {
    selectedBarIndex = null;
    render();
    return;
  }
  //attempt the move
  if (isLegalMove(fromIdx, toIdx)) {
    executeMove(fromIdx, toIdx);
    selectedBarIndex = null;
    render();
  } else {
    showMessage(
      "❌Invalid move! Colors must match or target must be empty ",
      "error",
    );

    //we already have a selected bar - next step we'll add move logic
    //for now just deselect
    selectedBarIndex = null;
    render();
  }
}
//attach click listener to the container

document.addEventListener("DOMContentLoaded", () => {
  const barsContainer = document.getElementById("barsContainer");
  const resetBtn = document.getElementById("resetBtn");

  if (barsContainer) {
    barsContainer.addEventListener("click", onBarClick);
  } else {
    console.error("Element with id 'barsContainer' not found!");
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetGame);
  } else {
    console.error("Element with id 'resetBtn' not found!");
  }

  resetGame();
});
