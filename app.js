const generateBtn = document.getElementById("generateBtn");
const saveBtn = document.getElementById("saveBtn");
const paletteContainer = document.getElementById("paletteContainer");
const savedContainer = document.getElementById("savedPalettes");
const paletteSizeSelect = document.getElementById("paletteSize");
const formatSelect = document.getElementById("colorFormat");

const imageUpload = document.getElementById("imageUpload");
const canvas = document.getElementById("imageCanvas");
const ctx = canvas.getContext("2d");

let currentPalette = [];


generateBtn.addEventListener("click", generatePalette);
saveBtn.addEventListener("click", savePalette);
imageUpload.addEventListener("change", handleImage);
window.addEventListener("DOMContentLoaded", loadSavedPalettes);



function generatePalette() {

  const size = parseInt(paletteSizeSelect.value);
  const format = formatSelect.value;

  paletteContainer.innerHTML = "";

  if (currentPalette.length > size) {
    currentPalette = currentPalette.slice(0, size);
  }

  while (currentPalette.length < size) {
    currentPalette.push({
      value: generateColor(format),
      locked: false
    });
  }

  for (let i = 0; i < size; i++) {

    if (!currentPalette[i].locked) {
      currentPalette[i].value = generateColor(format);
    }

    const colorCard = document.createElement("div");
    colorCard.classList.add("color-card");
    colorCard.style.background = currentPalette[i].value;

    // Seleccionar color
    colorCard.addEventListener("click", () => {
      colorCard.classList.toggle("selected");
    });

    const colorText = document.createElement("span");
    colorText.textContent = currentPalette[i].value;

    const lockBtn = document.createElement("button");
    lockBtn.classList.add("lock-btn");
    lockBtn.textContent = currentPalette[i].locked ? "🔒" : "🔓";

    lockBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      currentPalette[i].locked = !currentPalette[i].locked;
      generatePalette();
    });

    colorCard.appendChild(lockBtn);
    colorCard.appendChild(colorText);
    paletteContainer.appendChild(colorCard);
  }

  showMessage("Se generó paleta");
}



function generateColor(format) {

  if (format === "hex") {
    return "#" + Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0");
  }

  if (format === "hsl") {
    return `hsl(${Math.floor(Math.random() * 360)}, 
                ${Math.floor(Math.random() * 100)}%, 
                ${Math.floor(Math.random() * 100)}%)`;
  }

  if (format === "rgba") {
    return `rgba(${Math.floor(Math.random() * 255)}, 
                 ${Math.floor(Math.random() * 255)}, 
                 ${Math.floor(Math.random() * 255)}, 
                 ${Math.random().toFixed(2)})`;
  }
}



function savePalette() {

  const selectedCards = document.querySelectorAll(".color-card.selected");

  if (selectedCards.length === 0) {
    showMessage("Selecciona al menos un color");
    return;
  }

  const paletteValues = [];

  selectedCards.forEach(card => {
    paletteValues.push(card.style.background);
  });

  let saved = JSON.parse(localStorage.getItem("palettes")) || [];

  saved.push(paletteValues);

  localStorage.setItem("palettes", JSON.stringify(saved));

  loadSavedPalettes();

  showMessage("Se guardó paleta");
}



function loadSavedPalettes() {

  savedContainer.innerHTML = "";

  let saved = JSON.parse(localStorage.getItem("palettes")) || [];

  saved.forEach((palette, index) => {

    const wrapper = document.createElement("div");
    wrapper.classList.add("saved-palette");

    palette.forEach(color => {
      const box = document.createElement("div");
      box.classList.add("saved-color");
      box.style.background = color;
      wrapper.appendChild(box);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "X";

    deleteBtn.addEventListener("click", () => {
      saved.splice(index, 1);
      localStorage.setItem("palettes", JSON.stringify(saved));
      loadSavedPalettes();
      showMessage("Se eliminó paleta");
    });

    wrapper.appendChild(deleteBtn);
    savedContainer.appendChild(wrapper);
  });
}



function handleImage(event) {

  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {

    const img = new Image();

    img.onload = function() {

      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const colors = extractColors(imageData.data);

      generatePaletteFromImage(colors);
    };

    img.src = e.target.result;
  };

  reader.readAsDataURL(file);
}

function extractColors(data) {

  const colorMap = {};

  for (let i = 0; i < data.length; i += 16) { 

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const rgb = `rgb(${r},${g},${b})`;

    if (!colorMap[rgb]) {
      colorMap[rgb] = 0;
    }

    colorMap[rgb]++;
  }

  return Object.entries(colorMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(color => color[0]);
}

function generatePaletteFromImage(colors) {

  paletteContainer.innerHTML = "";

  colors.forEach(color => {

    const colorCard = document.createElement("div");
    colorCard.classList.add("color-card");
    colorCard.style.background = color;

    colorCard.addEventListener("click", () => {
      colorCard.classList.toggle("selected");
    });

    const colorText = document.createElement("span");
    colorText.textContent = color;

    colorCard.appendChild(colorText);
    paletteContainer.appendChild(colorCard);
  });

  showMessage("Paleta generada desde imagen");
}


function showMessage(text) {

  const message = document.createElement("div");
  message.classList.add("toast-message");
  message.textContent = text;

  document.body.appendChild(message);

  setTimeout(() => {
    message.remove();
  }, 2000);
}