const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// الصور بالأسماء الجديدة
const imgNormal = new Image(); imgNormal.src = 'plane.png';
const imgLeg = new Image(); imgLeg.src = 'legendary_plane.png';
const imgRock = new Image(); imgRock.src = 'rock.png';

const laserSnd = new Audio('laser.wav');
const explSnd = new Audio('explosion.wav');
const music = new Audio('background_music.mp3'); music.loop = true;

let gameActive = false, score = 0, health = 100, maxHealth = 100;
let coins = parseInt(localStorage.getItem('coins')) || 0;
let isLegOwned = localStorage.getItem('legOwned') === 'true';
let currentPlane = 'default', bulletPower = 1, shakeTime = 0;
let p = { x: 0, y: 0, w: 70, h: 70 }, enemies = [], bullets = [], stars = [];

function init() {
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    p.x = canvas.width / 2 - 35; p.y = canvas.height - 130;
    document.getElementById('shop-coins').innerText = coins;
    if(isLegOwned) document.getElementById('leg-price').innerText = "OWNED";
    for (let i = 0; i < 40; i++) stars.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, s: Math.random() * 2 });
}

function startGame() {
    gameActive = true; health = maxHealth; score = 0; enemies = []; bullets = [];
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('game-ui').style.display = 'block';
    if(!music.muted) music.play();
    update();
}

function toggleShop() {
    const s = document.getElementById('shopBox');
    s.style.display = s.style.display === 'none' ? 'block' : 'none';
}

function buyLegendary() {
    if (isLegOwned) { selectPlane('legendary'); return; }
    if (coins >= 5000) {
        coins -= 5000; isLegOwned = true;
        localStorage.setItem('coins', coins); localStorage.setItem('legOwned', 'true');
        document.getElementById('leg-price').innerText = "OWNED";
        selectPlane('legendary');
    } else { alert("تحتاج 5000 عملة!"); }
}

function selectPlane(type) {
    currentPlane = type;
    if(type === 'legendary') { bulletPower = 2; maxHealth = 200; health = 200; }
    else { bulletPower = 1; maxHealth = 100; health = 100; }
    alert("تم التجهيز!");
}

function toggleSettings() {
    const s = document.getElementById('settingsBox');
    s.style.display = s.style.display === 'none' ? 'block' : 'none';
}

function update() {
    if (!gameActive) return;
    ctx.save();
    if (shakeTime > 0) { ctx.translate(Math.random()*8-4, Math.random()*8-4); shakeTime--; }
    ctx.clearRect(-10, -10, canvas.width+20, canvas.height+20);

    ctx.fillStyle = 'white';
    stars.forEach(s => { s.y += 1; if(s.y > canvas.height) s.y = 0; ctx.fillRect(s.x, s.y, s.s, s.s); });

    if (Math.random() < 0.04) {
        let isBoss = score > 0 && score % 300 === 0 && !enemies.some(e => e.isBoss);
        enemies.push({ x: Math.random()*(canvas.width-60), y: -100, size: isBoss?120:50, hp: isBoss?10:1, isBoss: isBoss });
    }

    bullets.forEach((b, i) => {
        b.y -= 12; ctx.fillStyle = bulletPower > 1 ? '#00ffff' : '#ffff00';
        ctx.fillRect(b.x-2, b.y, 6, 18);
        if(b.y < 0) bullets.splice(i, 1);
    });

    enemies.forEach((e, i) => {
        e.y += e.isBoss ? 1 : 4;
        ctx.drawImage(imgRock, e.x, e.y, e.size, e.size);
        bullets.forEach((b, bi) => {
            if (b.x > e.x && b.x < e.x + e.size && b.y > e.y && b.y < e.y + e.size) {
                e.hp -= bulletPower; bullets.splice(bi, 1);
                if(e.hp <= 0) {
                    enemies.splice(i, 1); score += e.isBoss ? 100 : 10;
                    coins += e.isBoss ? 50 : 2; shakeTime = 8;
                }
            }
        });
        if(p.x < e.x+e.size && p.x+p.w > e.x && p.y < e.y+e.size && p.y+p.h > e.y) {
            health -= e.isBoss ? 50 : 20; enemies.splice(i, 1); shakeTime = 15;
            if(health <= 0) { gameActive = false; document.getElementById('gameOver').style.display = 'flex'; }
        }
    });

    ctx.drawImage(currentPlane === 'legendary' ? imgLeg : imgNormal, p.x, p.y, p.w, p.h);
    document.getElementById('score-txt').innerText = "النقاط: " + score;
    document.getElementById('coins-txt').innerText = "💰: " + coins;
    document.getElementById('health-fill').style.width = (health/maxHealth)*100 + "%";
    localStorage.setItem('coins', coins);
    ctx.restore();
    requestAnimationFrame(update);
}

window.addEventListener('touchmove', e => { if (gameActive) p.x = e.touches[0].clientX - 35; });
window.addEventListener('touchstart', () => { if(gameActive) { laserSnd.currentTime=0; laserSnd.play(); bullets.push({x: p.x+35, y: p.y}); } });

init();