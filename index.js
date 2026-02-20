class Pet {
    constructor({ name, animalType }) {
      this.name = name;
      this.animalType = animalType;
      this.energy = 50;
      this.fullness = 50;
      this.happiness = 50;
    }
  
    clampStats() {
      this.energy = Pet.#clamp0to100(this.energy);
      this.fullness = Pet.#clamp0to100(this.fullness);
      this.happiness = Pet.#clamp0to100(this.happiness);
    }
  
    nap() {
      this.energy += 40;
      this.happiness -= 10;
      this.fullness -= 10;
      this.clampStats();
      return `You took a nap with ${this.name}.`;
    }
  
    play() {
      this.happiness += 30;
      this.fullness -= 10;
      this.energy -= 10;
      this.clampStats();
      return `You played with ${this.name}!`;
    }
  
    eat() {
      this.fullness += 30;
      this.happiness += 5;
      this.energy -= 15;
      this.clampStats();
      return `You ate with ${this.name}.`;
    }
  
    static #clamp0to100(value) {
      return Math.max(0, Math.min(100, value));
    }
  }
  
  const ANIMALS = {
    cat: { label: "Katt", emoji: "🐱", imgSrc: "./pics/12627-small.png" },
    dog: { label: "Hund", emoji: "🐶", imgSrc: "./pics/446603-small.png" },
    rabbit: { label: "Kanin", emoji: "🐰", imgSrc: "./pics/4570927-small.png" },
    fox: { label: "Räv", emoji: "🦊", imgSrc: "./pics/47891.jpg" },
  };
  
  const els = {
    createPetForm: document.getElementById("createPetForm"),
    petNameInput: document.getElementById("petNameInput"),
    randomNameBtn: document.getElementById("randomNameBtn"),
    animalTypeSelect: document.getElementById("animalTypeSelect"),
    apiStatus: document.getElementById("apiStatus"),
  
    petBadge: document.getElementById("petBadge"),
    petView: document.getElementById("petView"),
    petImage: document.getElementById("petImage"),
    petImageFallback: document.getElementById("petImageFallback"),
    petName: document.getElementById("petName"),
    petType: document.getElementById("petType"),
  
    energyValue: document.getElementById("energyValue"),
    fullnessValue: document.getElementById("fullnessValue"),
    happinessValue: document.getElementById("happinessValue"),
    energyBar: document.getElementById("energyBar"),
    fullnessBar: document.getElementById("fullnessBar"),
    happinessBar: document.getElementById("happinessBar"),
  
    napBtn: document.getElementById("napBtn"),
    playBtn: document.getElementById("playBtn"),
    eatBtn: document.getElementById("eatBtn"),
  
    historyBox: document.getElementById("historyBox"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  };
  
  let currentPet = null;
  
  function setStatus(message, { isError = false } = {}) {
    els.apiStatus.textContent = message;
    els.apiStatus.style.color = isError ? "rgba(255, 77, 109, 0.95)" : "rgba(255, 255, 255, 0.7)";
  }
  
  function formatTime(d = new Date()) {
    return d.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }
  
  function appendHistory(line) {
    const entry = `[${formatTime()}] ${line}`;
    els.historyBox.value = els.historyBox.value ? `${els.historyBox.value}\n${entry}` : entry;
    els.historyBox.scrollTop = els.historyBox.scrollHeight;
  }
  
  function statFillClass(value) {
    return value <= 20 ? "fill is-low" : "fill";
  }
  
  function renderPet() {
    const hasPet = Boolean(currentPet);
  
    els.napBtn.disabled = !hasPet;
    els.playBtn.disabled = !hasPet;
    els.eatBtn.disabled = !hasPet;
  
    if (!hasPet) {
      els.petView.classList.add("is-empty");
      els.petBadge.textContent = "Ingen adopterad ännu";
      els.petImage.removeAttribute("src");
      els.petImage.closest(".pet-image")?.classList.remove("has-img");
      els.petImageFallback.textContent = "?";
      els.petName.textContent = "-";
      els.petType.textContent = "-";
      els.energyValue.textContent = "50";
      els.fullnessValue.textContent = "50";
      els.happinessValue.textContent = "50";
      els.energyBar.style.width = "50%";
      els.fullnessBar.style.width = "50%";
      els.happinessBar.style.width = "50%";
      return;
    }
  
    const animal = ANIMALS[currentPet.animalType];
    els.petView.classList.remove("is-empty");
    els.petBadge.textContent = `${animal.label} adopterad`;
    els.petImageFallback.textContent = animal.emoji;
    els.petImage.src = animal.imgSrc;
    els.petImage.closest(".pet-image")?.classList.add("has-img");
    els.petName.textContent = currentPet.name;
    els.petType.textContent = animal.label;
  
    els.energyValue.textContent = String(currentPet.energy);
    els.fullnessValue.textContent = String(currentPet.fullness);
    els.happinessValue.textContent = String(currentPet.happiness);
  
    els.energyBar.className = statFillClass(currentPet.energy);
    els.fullnessBar.className = statFillClass(currentPet.fullness);
    els.happinessBar.className = statFillClass(currentPet.happiness);
  
    els.energyBar.style.width = `${currentPet.energy}%`;
    els.fullnessBar.style.width = `${currentPet.fullness}%`;
    els.happinessBar.style.width = `${currentPet.happiness}%`;
  }
  
  els.petImage.addEventListener("error", () => {
    els.petImage.removeAttribute("src");
    els.petImage.closest(".pet-image")?.classList.remove("has-img");
  });
  
  async function fetchRandomName() {
    setStatus("Hämtar slumpnamn…");
    els.randomNameBtn.disabled = true;
  
    try {
      const res = await fetch("https://randomuser.me/api");
      if (!res.ok) throw new Error(`API svarade med status ${res.status}`);
      const data = await res.json();
      const first = data?.results?.[0]?.name?.first;
      if (!first) throw new Error("Kunde inte tolka namn från API-svaret.");
      setStatus("Slumpnamn hämtat.");
      return first;
    } catch (err) {
      setStatus("Kunde inte hämta namn. Försök igen.", { isError: true });
      appendHistory(`API-fel: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    } finally {
      els.randomNameBtn.disabled = false;
      window.setTimeout(() => setStatus(""), 1200);
    }
  }
  
  function normalizeName(name) {
    const trimmed = String(name ?? "").trim();
    if (!trimmed) return "";
    return trimmed.slice(0, 24);
  }
  
  function doActivity(activityName) {
    if (!currentPet) return;
  
    let message = "";
    if (activityName === "nap") message = currentPet.nap();
    if (activityName === "play") message = currentPet.play();
    if (activityName === "eat") message = currentPet.eat();
  
    appendHistory(message);
    renderPet();
  }
  
  els.randomNameBtn.addEventListener("click", async () => {
    const name = await fetchRandomName();
    if (name) els.petNameInput.value = name;
  });
  
  els.createPetForm.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    let name = normalizeName(els.petNameInput.value);
    const animalType = els.animalTypeSelect.value;
  
    if (!name) {
      const fetched = await fetchRandomName();
      if (!fetched) return;
      name = normalizeName(fetched);
    }
  
    currentPet = new Pet({ name, animalType });
    appendHistory(`Du adopterade ${name} (${ANIMALS[animalType].label}).`);
    renderPet();
  });
  
  els.napBtn.addEventListener("click", () => doActivity("nap"));
  els.playBtn.addEventListener("click", () => doActivity("play"));
  els.eatBtn.addEventListener("click", () => doActivity("eat"));
  
  els.clearHistoryBtn.addEventListener("click", () => {
    els.historyBox.value = "";
    appendHistory("Historiken rensades.");
  });
  
  renderPet();
  
  