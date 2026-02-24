const API_URL = "https://script.google.com/macros/s/AKfycbzEjn46WGOFTZfHakZqIlIxQCjZDMhNbQmYCCDcndAl2GwODjrgrtMNqby_nqcbFQMo_Q/exec"; // Google'dan aldığın URL
const BULUSMA_TARIHI = "02.01.2026";

let currentScore = 0;
let highScore = localStorage.getItem("highScore") || 0;
let fallSpeed = 2;
let gameActive = false;

// 1. Giriş Kontrol
function checkPassword() {
const input = document.getElementById("passwordInput").value;
if (input === BULUSMA_TARIHI) {
document.getElementById("loginScreen").style.display = "none";
document.getElementById("mainContent").style.display = "block";
document.getElementById("myAudio").play();
startCounter();
loadOldMessages();
document.getElementById("high-score").innerText = "En Yüksek: " + highScore;
} else {
document.getElementById("error").innerText = "Yanlış Şifre Bitanem❤️!";
}
}

// 2. Aşk Sayacı
function startCounter() {
const startDate = new Date("2026-01-02T00:19:16");
setInterval(() => {
const now = new Date();
const diff = now - startDate;
const gun = Math.floor(diff / (1000 * 60 * 60 * 24));
const saat = Math.floor((diff / (1000 * 60 * 60)) % 24);
const dk = Math.floor((diff / 1000 / 60) % 60);
const sn = Math.floor((diff / 1000) % 60);
document.getElementById("counter").innerText = `${gun} Gün, ${saat} Saat, ${dk} Dakika, ${sn} Saniye`;
}, 1000);
}

// 3. Geçmiş Mesajları Yükle
function loadOldMessages() {
fetch(API_URL)
.then(res => res.json())
.then(data => {
const mDiv = document.getElementById("messages");
mDiv.innerHTML = "";
data.forEach(m => {
const bubble = document.createElement("div");
bubble.className = "msg-bubble";
bubble.innerHTML = `<b>${m.name}</b>${m.message}`;
mDiv.appendChild(bubble);
});
mDiv.scrollTop = mDiv.scrollHeight;
}).catch(err => console.log("Veri çekme hatası."));
}

// 4. Oyun Sistemi
function startGame() {
gameActive = true;
currentScore = 0;
fallSpeed = 2;
document.getElementById("score").innerText = "Skor: 0";
document.getElementById("start-btn").style.display = "none";
document.getElementById("myAudio").volume = 0.2;
createFallingHeart();
}

function createFallingHeart() {
if (!gameActive) return;
const heart = document.createElement("div");
heart.innerHTML = "❤️";
heart.className = "falling-heart";
heart.style.left = Math.random() * 80 + 10 + "%";
document.getElementById("game-area").appendChild(heart);

let pos = -60;
const interval = setInterval(() => {
if (!gameActive) { clearInterval(interval); heart.remove(); return; }
pos += fallSpeed;
heart.style.top = pos + "px";
if (pos > 350) { clearInterval(interval); heart.remove(); endGame(); }
}, 20);

heart.onclick = () => {
clearInterval(interval);
heart.remove();
currentScore++;
document.getElementById("score").innerText = "Skor: " + currentScore;
const pop = document.getElementById("popSound");
pop.currentTime = 0; pop.play();
fallSpeed += 0.22; // Her yakalamada hız artar
createFallingHeart();
};
}

function endGame() {
gameActive = false;
document.getElementById("myAudio").volume = 1.0;
alert("Eyvah! Kalbi düşürdün. Skorun: " + currentScore);
if (currentScore > highScore) {
highScore = currentScore;
localStorage.setItem("highScore", highScore);
document.getElementById("high-score").innerText = "En Yüksek: " + highScore;
sendMessageToSheet("Oyun Rekoru", "Yeni Skor: " + highScore);
}
document.getElementById("start-btn").style.display = "block";
}

// 5. Mesaj Gönderme
function sendMessage() {
const name = document.getElementById("userName").value;
const msg = document.getElementById("messageInput").value;
if (!name || !msg) return;

const mDiv = document.getElementById("messages");
const bubble = document.createElement("div");
bubble.className = "msg-bubble";
bubble.innerHTML = `<b>${name}</b>${msg}`;
mDiv.appendChild(bubble);
mDiv.scrollTop = mDiv.scrollHeight;

sendMessageToSheet(name, msg);
document.getElementById("messageInput").value = "";
}

function sendMessageToSheet(n, m) {
fetch(API_URL, { method: "POST", mode: "no-cors", body: JSON.stringify({ name: n, message: m }) });
}