const pianoKeys = document.querySelectorAll(".piano-keys .key"),
      volumeSlider = document.querySelector(".volume-slider input"),
      keysCheckbox = document.querySelector(".keys-checkbox input"),
      freqInput = document.getElementById("freqInput"),
      applyFreqBtn = document.getElementById("applyFreq");

let allKeys = [];
let baseFreq = null;     // F0 del usuario
let audio = new Audio(`tunes/a.wav`);
let audioContext = null;
let volume = 0.5;

// Mapa de teclas → posiciones cromáticas (semitonos desde F0)
const keyToIndex = {
    "a": 0,   // C
    "w": 1,   // C#
    "s": 2,   // D
    "e": 3,   // D#
    "d": 4,   // E
    "f": 5,   // F
    "t": 6,   // F#
    "g": 7,   // G
    "y": 8,   // G#
    "h": 9,   // A
    "u": 10,  // A#
    "j": 11,  // B
    "k": 12,  // C (octava)
    "o": 13,
    "l": 14,
    "p": 15,
    ";": 16
};

// ===============================
// 🔥 GENERAR SENO SEGÚN FRECUENCIA
// ===============================
function playSine(freq) {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    // ---- WAVEFORM TIPO PIANO ----
    // Armónicos suaves: 1x, 2x, 3x, 4x
    const real = new Float32Array([0, 1, 0.6, 0.3, 0.15]);
    const imag = new Float32Array(real.length);
    const wave = audioContext.createPeriodicWave(real, imag);

    osc.setPeriodicWave(wave);
    osc.frequency.value = freq;

    // ---- ADSR ----
    const now = audioContext.currentTime;
    const attack = 0.005;   // súper rápido
    const decay = 0.4;      // suaviza
    const release = 0.2;    // se apaga suavemente

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
    gain.gain.setValueAtTime(0.0001, now + attack + decay);
    gain.gain.linearRampToValueAtTime(0, now + attack + decay + release);

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.start(now);
    osc.stop(now + attack + decay + release);
}


// ===============================
// 🔔 REPRODUCIR WAV
// ===============================
const playWav = (key) => {
    audio.src = `tunes/${key}.wav`;
    audio.volume = volume;
    audio.play();
};

// ===============================
// 🎹 FUNCIÓN CENTRAL: tocar tecla
// ===============================
function playTune(key) {
    const clickedKey = document.querySelector(`[data-key="${key}"]`);
    if (!clickedKey) return;

    clickedKey.classList.add("active");
    setTimeout(() => clickedKey.classList.remove("active"), 150);

    // Si hay F0 → usar seno
    if (baseFreq !== null) {
        const n = keyToIndex[key];
        const freq = baseFreq * Math.pow(2, n / 12);

        // Evitar salir del rango audible
        if (freq >= 20 && freq <= 20000) {
            playSine(freq);
        }
        return;
    }

    // Si no hay F0 → usar WAVs
    playWav(key);
}

// ===============================
// 🎛️ Cambiar volumen
// ===============================
const handleVolume = (e) => {
    volume = e.target.value;
    audio.volume = volume;
};

// ===============================
// 🎹 Mostrar/ocultar letras
// ===============================
const showHideKeys = () => {
    pianoKeys.forEach(key => key.classList.toggle("hide"));
};

// ===============================
// ⌨️ Keyboard → notas
// ===============================
const pressedKey = (e) => {
    if (allKeys.includes(e.key)) playTune(e.key);
};

// ===============================
// 🧮 Aplicar nueva F0
// ===============================
applyFreqBtn.addEventListener("click", () => {
    let val = parseFloat(freqInput.value);

    if (isNaN(val) || val < 20 || val > 20000) {
        alert("Ingresa un valor entre 20 y 20000 Hz");
        return;
    }

    // Guardar F0
    baseFreq = val;

    console.log("🔥 Nueva F0 aplicada:", baseFreq);
});

// ===============================
// 🎬 INICIALIZACIÓN
// ===============================
pianoKeys.forEach(key => {
    allKeys.push(key.dataset.key);
    key.addEventListener("click", () => playTune(key.dataset.key));
});

keysCheckbox.addEventListener("click", showHideKeys);
volumeSlider.addEventListener("input", handleVolume);
document.addEventListener("keydown", pressedKey);
