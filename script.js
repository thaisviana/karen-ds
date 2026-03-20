const drawButton = document.getElementById("draw-button");
const drawnImage = document.getElementById("drawn-image");
const statusText = document.getElementById("status");
const imageName = document.getElementById("image-name");
const diceFace = document.getElementById("dice-face");

let imageList = [];
let isRolling = false;
const DICE_ICONS = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

function getRandomImageName() {
  const randomIndex = Math.floor(Math.random() * imageList.length);
  return imageList[randomIndex];
}

function showDice(face, rolling = false) {
  diceFace.textContent = DICE_ICONS[face - 1];
  diceFace.classList.remove("hidden");
  diceFace.classList.toggle("is-rolling", rolling);
}

function showImage(selectedImage) {
  drawnImage.src = `images/${selectedImage}`;
  drawnImage.alt = `Imagem sorteada: ${selectedImage}`;
  drawnImage.classList.remove("hidden");
  drawnImage.classList.remove("is-rolling");

  diceFace.classList.add("hidden");
  diceFace.classList.remove("is-rolling");

  imageName.textContent = `Sorteada: ${selectedImage}`;
  imageName.classList.remove("hidden");
}

async function loadManifest() {
  try {
    const response = await fetch("images/manifest.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("manifest not found");
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("manifest must be an array");
    }

    imageList = data.filter((item) => typeof item === "string" && item.trim() !== "");

    if (imageList.length === 0) {
      statusText.textContent = "Nenhuma imagem listada no manifest.json.";
      drawButton.disabled = true;
      return;
    }

    statusText.textContent = "Tudo pronto! Clique em SORTEAR.";
  } catch (error) {
    statusText.textContent =
      "Nao foi possivel carregar images/manifest.json. Verifique o arquivo.";
    drawButton.disabled = true;
  }
}

async function pickRandomImage() {
  if (imageList.length === 0 || isRolling) {
    return;
  }

  isRolling = true;
  drawButton.disabled = true;
  drawButton.textContent = "ROLANDO...";
  statusText.textContent = "Dado rolando...";
  drawnImage.classList.add("hidden");

  const totalDuration = 1400;
  const intervalMs = 120;
  const animationSteps = Math.floor(totalDuration / intervalMs);

  for (let step = 0; step < animationSteps; step += 1) {
    const face = 1 + Math.floor(Math.random() * 6);
    showDice(face, true);
    await new Promise((resolve) => {
      setTimeout(resolve, intervalMs);
    });
  }

  const selected = getRandomImageName();
  showDice(1 + Math.floor(Math.random() * 6), false);
  showImage(selected);

  statusText.textContent = "Imagem revelada! Pode sortear novamente.";
  drawButton.disabled = false;
  drawButton.textContent = "SORTEAR";
  isRolling = false;
}

drawButton.addEventListener("click", pickRandomImage);

loadManifest();
