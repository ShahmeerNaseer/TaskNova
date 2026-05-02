import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  onSnapshot,
  query
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD_BR4OYTdpkBAu3hNOmqRr95rpoI2VSiM",
  authDomain: "routine-planner-ce457.firebaseapp.com",
  projectId: "routine-planner-ce457",
  storageBucket: "routine-planner-ce457.firebasestorage.app",
  messagingSenderId: "296866177297",
  appId: "1:296866177297:web:745331d26ba30ce1d9acb0",
  measurementId: "G-4HW28ELYLV"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const loadingScreen = $('#loading-screen');
const loginScreen = $('#login-screen');
const dashScreen = $('#dashboard-screen');
const googleLoginBtn = $('#google-login-btn');
const loginForm = $('#login-form');
const usernameInput = $('#username-input');
const userBadge = $('#user-badge');
const userAvatar = $('#user-avatar');
const logoutBtn = $('#logout-btn');
const greeting = $('#greeting');
const dateDisplay = $('#date-display');
const addTaskForm = $('#add-task-form');
const taskNameInput = $('#task-name-input');
const taskTimeInput = $('#task-time-input');
const taskListEl = $('#task-list');
const emptyState = $('#empty-state');
const clearAllBtn = $('#clear-all-btn');
const statTotal = $('#stat-total .stat-val');
const statDone = $('#stat-done .stat-val');
const statPending = $('#stat-pending .stat-val');
const streakVal = $('#streak-val');
const bestStreakVal = $('#best-streak-val');
const reminderModal = $('#reminder-modal');
const reminderText = $('#reminder-text');
const dismissReminder = $('#dismiss-reminder-btn');
const navTabs = $$('.nav-tab');
const tabContents = $$('.tab-content');
const toastEl = $('#toast');
const gameModeCard = $('#game-mode-card');
const joinRoomCard = $('#join-room-card');
const waitingCard = $('#waiting-card');
const gameCard = $('#game-card');
const modeAiBtn = $('#mode-ai-btn');
const modeCreateBtn = $('#mode-create-btn');
const modeJoinBtn = $('#mode-join-btn');
const joinRoomForm = $('#join-room-form');
const roomCodeInput = $('#room-code-input');
const joinBackBtn = $('#join-back-btn');
const joinError = $('#join-error');
const roomCodeDisplay = $('#room-code-display');
const copyCodeBtn = $('#copy-code-btn');
const cancelRoomBtn = $('#cancel-room-btn');
const tttCells = $$('.ttt-cell');
const gameStatus = $('#game-status');
const resetGameBtn = $('#reset-game-btn');
const backToModesBtn = $('#back-to-modes-btn');
const scoreX = $('#score-x');
const scoreDraw = $('#score-draw');
const scoreO = $('#score-o');
const scoreXLabel = $('#score-x-label');
const scoreOLabel = $('#score-o-label');
const playerXName = $('#player-x-name');
const playerOName = $('#player-o-name');
const playerXTag = $('#player-x-tag');
const playerOTag = $('#player-o-tag');
const gamePlayers = $('#game-players');

let currentUser = null;
let tasks = [];
let reminderIntervalId = null;
let remindedTasks = new Set();
let gameMode = null;
let board = Array(9).fill(null);
let gameActive = true;
let scores = { x: 0, o: 0, draw: 0 };
let mySymbol = 'x';
let currentRoomCode = null;
let unsubscribeRoom = null;

const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

let audioCtx = null;
function playBeep() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  } catch (_) { }
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 3000);
}

function initParticles() {
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const COUNT = 55;
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);
  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.r = Math.random() * 1.8 + 0.5;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.alpha = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(167, 139, 250, ${this.alpha})`;
      ctx.fill();
    }
  }
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(167, 139, 250, ${1 - dist / 140})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animate);
  }
  animate();
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function formatTime12(t24) {
  const [h, m] = t24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function setGreeting() {
  const h = new Date().getHours();
  let g = 'Good evening';
  if (h < 12) g = 'Good morning';
  else if (h < 17) g = 'Good afternoon';
  const name = currentUser?.displayName || 'there';
  greeting.textContent = `${g}, ${name} 👋`;
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  statTotal.textContent = total;
  statDone.textContent = done;
  statPending.textContent = total - done;
}

function switchScreen(target) {
  [loadingScreen, loginScreen, dashScreen].forEach(s => s.classList.remove('active'));
  target.classList.add('active');
}

function switchTab(tabName) {
  navTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
  tabContents.forEach(tc => tc.classList.toggle('active', tc.id === `tab-${tabName}`));
}

async function googleSignIn() {
  try {
    googleLoginBtn.disabled = true;
    googleLoginBtn.querySelector('span').textContent = 'Signing in...';
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  } catch (err) {
    console.error('Google Sign-In Error:', err);
    showToast('Sign-in failed: ' + err.message);
  } finally {
    googleLoginBtn.disabled = false;
    googleLoginBtn.querySelector('span').textContent = 'Continue with Google';
  }
}

async function guestLogin(username) {
  try {
    const res = await signInAnonymously(auth);
    await setDoc(doc(db, "users", res.user.uid), { displayName: username }, { merge: true });
    currentUser = res.user;
    currentUser.displayName = username;
    enterDashboard();
  } catch (e) {
    showToast('Login failed');
  }
}

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    if (user.isAnonymous) {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) currentUser.displayName = userDoc.data().displayName;
    }
    enterDashboard();
  } else {
    switchScreen(loginScreen);
  }
});

async function enterDashboard() {
  userBadge.textContent = currentUser.displayName || 'Guest';
  if (currentUser.photoURL) {
    userAvatar.src = currentUser.photoURL;
    userAvatar.style.display = 'block';
  } else {
    userAvatar.style.display = 'none';
  }
  setGreeting();
  await loadTasks();
  await loadStreak();
  switchScreen(dashScreen);
  startReminderLoop();
  showGameModes();
}

async function logout() {
  stopReminderLoop();
  if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
  await signOut(auth);
  currentUser = null;
  tasks = [];
  remindedTasks.clear();
  switchScreen(loginScreen);
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

async function loadTasks() {
  try {
    const q = query(collection(db, `users/${currentUser.uid}/tasks`));
    const querySnapshot = await getDocs(q);
    tasks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderTasks();
  } catch (e) { }
}

async function addTask(name, time) {
  try {
    const taskId = generateId();
    const taskData = { name, time, done: false };
    await setDoc(doc(db, `users/${currentUser.uid}/tasks`, taskId), taskData);
    tasks.push({ id: taskId, ...taskData });
    renderTasks();
  } catch (e) {
    showToast('Error adding task');
  }
}

async function toggleTask(id) {
  try {
    const task = tasks.find(t => t.id == id);
    if (!task) return;
    const newDone = !task.done;
    await updateDoc(doc(db, `users/${currentUser.uid}/tasks`, id), { done: newDone });
    task.done = newDone;
    renderTasks();
    if (newDone) await updateStreak();
  } catch (e) { }
}

async function deleteTask(id) {
  remindedTasks.delete(id);
  try {
    await deleteDoc(doc(db, `users/${currentUser.uid}/tasks`, id));
    tasks = tasks.filter(t => t.id != id);
    renderTasks();
  } catch (e) { }
}

async function clearAllTasks() {
  if (tasks.length === 0) return;
  if (!confirm('Are you sure you want to delete all tasks?')) return;
  remindedTasks.clear();
  try {
    const batch = [];
    tasks.forEach(t => {
      batch.push(deleteDoc(doc(db, `users/${currentUser.uid}/tasks`, t.id)));
    });
    await Promise.all(batch);
    tasks = [];
    renderTasks();
  } catch (e) {
    showToast('Error clearing tasks');
  }
}

function renderTasks() {
  taskListEl.innerHTML = '';
  if (tasks.length === 0) {
    emptyState.style.display = 'flex';
    updateStats();
    return;
  }
  emptyState.style.display = 'none';
  const sorted = [...tasks].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  sorted.forEach((task, idx) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.style.animationDelay = `${idx * 0.05}s`;
    li.innerHTML = `
      <input type="checkbox" class="task-check" data-id="${task.id}" ${task.done ? 'checked' : ''} />
      <div class="task-info">
        <div class="task-name ${task.done ? 'done' : ''}">${escapeHtml(task.name)}</div>
        <span class="task-time-badge">🕐 ${formatTime12(task.time)}</span>
      </div>
      <button class="task-delete" data-id="${task.id}" title="Delete task">
        <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
      </button>
    `;
    taskListEl.appendChild(li);
  });
  updateStats();
}

async function loadStreak() {
  try {
    const streakDoc = await getDoc(doc(db, `users/${currentUser.uid}/stats`, 'main'));
    if (streakDoc.exists()) {
      const data = streakDoc.data();
      streakVal.textContent = data.current_streak || 0;
      bestStreakVal.textContent = data.longest_streak || 0;
      const card = $('#stat-streak');
      if (data.current_streak > 0) card.classList.add('streak-active');
      else card.classList.remove('streak-active');
    }
  } catch (e) { }
}

async function updateStreak() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const docRef = doc(db, `users/${currentUser.uid}/stats`, 'main');
    const streakDoc = await getDoc(docRef);
    let data = { current_streak: 1, longest_streak: 1, last_task_date: today };
    if (streakDoc.exists()) {
      data = streakDoc.data();
      if (data.last_task_date !== today) {
        const lastDate = new Date(data.last_task_date);
        const diffTime = Math.abs(new Date(today) - lastDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        if (diffDays === 1) {
          data.current_streak = (data.current_streak || 0) + 1;
        } else {
          data.current_streak = 1;
        }
        data.longest_streak = Math.max(data.current_streak, data.longest_streak || 0);
        data.last_task_date = today;
      }
    }
    await setDoc(docRef, data, { merge: true });
    loadStreak();
  } catch (e) {}
}

function checkReminders() {
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  const nowTime = `${hh}:${mm}`;
  tasks.forEach(task => {
    if (!task.done && task.time === nowTime && !remindedTasks.has(task.id)) {
      remindedTasks.add(task.id);
      showReminder(task.name);
    }
  });
}

function showReminder(taskName) {
  reminderText.textContent = taskName;
  reminderModal.classList.add('visible');
  playBeep();
}

function hideReminder() { reminderModal.classList.remove('visible'); }

function startReminderLoop() {
  if (reminderIntervalId) clearInterval(reminderIntervalId);
  reminderIntervalId = setInterval(checkReminders, 10000);
  checkReminders();
}

function stopReminderLoop() {
  if (reminderIntervalId) { clearInterval(reminderIntervalId); reminderIntervalId = null; }
}

function checkWinner(b) {
  b = b || board;
  for (const [a, bb, c] of WINS) {
    if (b[a] && b[a] === b[bb] && b[a] === b[c]) return { winner: b[a], line: [a, bb, c] };
  }
  if (b.every(c => c !== null)) return { winner: 'draw', line: [] };
  return null;
}

function renderBoard() {
  tttCells.forEach((cell, i) => {
    cell.textContent = board[i] ? board[i].toUpperCase() : '';
    cell.className = 'ttt-cell';
    if (board[i]) cell.classList.add(board[i]);
  });
  scoreX.textContent = scores.x;
  scoreO.textContent = scores.o;
  scoreDraw.textContent = scores.draw;
}

function disableBoard() { tttCells.forEach(c => c.disabled = true); }

function enableBoardForSymbol() {
  tttCells.forEach((c, i) => { c.disabled = !gameActive || board[i] !== null; });
}

function updateTurnIndicator(turn) {
  playerXTag.classList.toggle('active-turn', turn === 'x' && gameActive);
  playerOTag.classList.toggle('active-turn', turn === 'o' && gameActive);
}

function aiMove() {
  if (!gameActive || gameMode !== 'ai') return;
  const empty = board.map((v, i) => v === null ? i : -1).filter(i => i >= 0);
  if (empty.length === 0) return;
  for (const idx of empty) { board[idx] = 'o'; if (checkWinner()?.winner === 'o') { finishAiMove(); return; } board[idx] = null; }
  for (const idx of empty) { board[idx] = 'x'; if (checkWinner()?.winner === 'x') { board[idx] = 'o'; finishAiMove(); return; } board[idx] = null; }
  if (empty.includes(4)) { board[4] = 'o'; finishAiMove(); return; }
  const corners = [0, 2, 6, 8].filter(i => empty.includes(i));
  if (corners.length > 0) { board[corners[Math.floor(Math.random() * corners.length)]] = 'o'; finishAiMove(); return; }
  board[empty[Math.floor(Math.random() * empty.length)]] = 'o';
  finishAiMove();
}

function finishAiMove() {
  const result = checkWinner();
  if (result) {
    gameActive = false;
    if (result.winner === 'draw') { gameStatus.textContent = "It's a draw!"; scores.draw++; }
    else { gameStatus.textContent = result.winner === 'x' ? 'You win! 🎉' : 'AI wins!'; scores[result.winner]++; result.line.forEach(i => tttCells[i].classList.add('win')); }
    disableBoard();
  } else {
    gameStatus.textContent = "Your turn (X)";
    enableBoardForSymbol();
  }
  renderBoard();
  updateTurnIndicator('x');
}

function aiPlayerMove(idx) {
  if (!gameActive || board[idx] || gameMode !== 'ai') return;
  board[idx] = 'x';
  const result = checkWinner();
  if (result) {
    gameActive = false;
    if (result.winner === 'draw') { gameStatus.textContent = "It's a draw!"; scores.draw++; }
    else { gameStatus.textContent = 'You win! 🎉'; scores.x++; result.line.forEach(i => tttCells[i].classList.add('win')); }
    renderBoard(); disableBoard(); return;
  }
  gameStatus.textContent = "AI thinking...";
  disableBoard(); renderBoard(); updateTurnIndicator('o');
  setTimeout(aiMove, 350);
}

function showCard(card) {
  [gameModeCard, joinRoomCard, waitingCard, gameCard].forEach(c => c.classList.add('hidden'));
  card.classList.remove('hidden');
}

function showGameModes() {
  if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
  currentRoomCode = null;
  gameMode = null;
  showCard(gameModeCard);
}

function showWaitingRoom(code) {
  roomCodeDisplay.textContent = code;
  showCard(waitingCard);
}

function showJoinError(msg) {
  joinError.textContent = msg;
  joinError.classList.remove('hidden');
  setTimeout(() => joinError.classList.add('hidden'), 4000);
}

function startAiGame() {
  gameMode = 'ai';
  mySymbol = 'x';
  board = Array(9).fill(null);
  gameActive = true;
  scores = { x: 0, o: 0, draw: 0 };
  playerXName.textContent = currentUser?.displayName || 'You';
  playerOName.textContent = 'AI Bot';
  scoreXLabel.textContent = 'You';
  scoreOLabel.textContent = 'AI';
  gamePlayers.classList.remove('hidden');
  showCard(gameCard);
  gameStatus.textContent = "Your turn (X)";
  renderBoard();
  enableBoardForSymbol();
  updateTurnIndicator('x');
}

function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let res = '';
  for (let i = 0; i < 6; i++) res += chars.charAt(Math.floor(Math.random() * chars.length));
  return res;
}

async function createRoom() {
  try {
    const code = generateRoomCode();
    currentRoomCode = code;
    mySymbol = 'x';
    gameMode = 'multiplayer';
    
    await setDoc(doc(db, "rooms", code), {
      status: 'waiting',
      board: Array(9).fill(null),
      scores: { x: 0, o: 0, draw: 0 },
      turn: 'x',
      player_x_id: currentUser.uid,
      player_x_name: currentUser.displayName || 'Player 1',
      player_o_id: null,
      player_o_name: null,
      winner: null,
      win_line: []
    });
    
    showWaitingRoom(code);
    subscribeToRoom(code);
  } catch (e) {
    showToast('Error creating room');
  }
}

async function joinRoom(code) {
  try {
    const roomRef = doc(db, "rooms", code.toUpperCase());
    const roomSnap = await getDoc(roomRef);
    if (!roomSnap.exists()) {
      showJoinError('Room not found');
      return;
    }
    const room = roomSnap.data();
    if (room.status !== 'waiting') {
      showJoinError('Room is already full or playing');
      return;
    }
    
    await updateDoc(roomRef, {
      status: 'playing',
      player_o_id: currentUser.uid,
      player_o_name: currentUser.displayName || 'Player 2'
    });
    
    currentRoomCode = code.toUpperCase();
    mySymbol = 'o';
    gameMode = 'multiplayer';
    subscribeToRoom(currentRoomCode);
  } catch (e) {
    showJoinError('Error joining room');
  }
}

function subscribeToRoom(code) {
  if (unsubscribeRoom) unsubscribeRoom();
  unsubscribeRoom = onSnapshot(doc(db, "rooms", code), (docSnap) => {
    if (!docSnap.exists()) {
      showToast('Room closed');
      showGameModes();
      return;
    }
    const room = docSnap.data();
    if (room.status === 'playing' || room.status === 'finished') {
      board = room.board || Array(9).fill(null);
      scores = room.scores || { x: 0, o: 0, draw: 0 };
      gameActive = room.status === 'playing' && !room.winner;
      playerXName.textContent = room.player_x_name || 'Player X';
      playerOName.textContent = room.player_o_name || 'Player O';
      scoreXLabel.textContent = (room.player_x_name || 'X').substring(0, 8);
      scoreOLabel.textContent = (room.player_o_name || 'O').substring(0, 8);
      showCard(gameCard);
      gamePlayers.classList.remove('hidden');
      renderBoard();
      
      if (room.winner) {
        gameActive = false;
        if (room.winner === 'draw') { gameStatus.textContent = "It's a draw!"; }
        else {
          const winnerName = room.winner === 'x' ? room.player_x_name : room.player_o_name;
          const isMe = room.winner === mySymbol;
          gameStatus.textContent = isMe ? 'You win! 🎉' : `${winnerName} wins!`;
          (room.win_line || []).forEach(i => tttCells[i].classList.add('win'));
        }
        disableBoard();
      } else {
        const isMyTurn = room.turn === mySymbol;
        gameStatus.textContent = isMyTurn ? `Your turn (${mySymbol.toUpperCase()})` : 'Waiting for opponent...';
        if (isMyTurn) enableBoardForSymbol(); else disableBoard();
      }
      updateTurnIndicator(room.turn);
    }
  });
}

async function multiplayerMove(idx) {
  if (!gameActive || board[idx] || gameMode !== 'multiplayer' || !currentRoomCode) return;
  try {
    const roomRef = doc(db, "rooms", currentRoomCode);
    const roomSnap = await getDoc(roomRef);
    const room = roomSnap.data();
    if (room.turn !== mySymbol || room.board[idx] !== null) return;
    
    let newBoard = [...room.board];
    newBoard[idx] = mySymbol;
    
    const result = checkWinner(newBoard);
    let updateData = { board: newBoard, turn: mySymbol === 'x' ? 'o' : 'x' };
    
    if (result) {
      updateData.status = 'finished';
      updateData.winner = result.winner;
      updateData.win_line = result.line;
      if (result.winner === 'x') room.scores.x++;
      else if (result.winner === 'o') room.scores.o++;
      else room.scores.draw++;
      updateData.scores = room.scores;
    }
    
    await updateDoc(roomRef, updateData);
  } catch (e) {
    showToast('Error making move');
  }
}

async function resetMultiplayerGame() {
  if (!currentRoomCode) return;
  try {
    const roomRef = doc(db, "rooms", currentRoomCode);
    const roomSnap = await getDoc(roomRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data();
    if (room.status === 'finished') {
      await updateDoc(roomRef, {
        board: Array(9).fill(null),
        status: 'playing',
        winner: null,
        win_line: [],
        turn: room.winner === 'draw' ? 'x' : (room.winner === 'x' ? 'o' : 'x')
      });
    }
  } catch (e) {
    showToast('Error resetting game');
  }
}

async function cancelRoom() {
  if (currentRoomCode) {
    try { 
      await deleteDoc(doc(db, "rooms", currentRoomCode)); 
      if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
    } catch (e) { }
  }
  showGameModes();
}

googleLoginBtn.addEventListener('click', googleSignIn);

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const val = usernameInput.value.trim();
  if (val) guestLogin(val);
});

logoutBtn.addEventListener('click', logout);

addTaskForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = taskNameInput.value.trim();
  const time = taskTimeInput.value;
  if (name && time) { addTask(name, time); taskNameInput.value = ''; taskTimeInput.value = ''; taskNameInput.focus(); }
});

taskListEl.addEventListener('click', e => {
  const delBtn = e.target.closest('.task-delete');
  if (delBtn) { deleteTask(delBtn.dataset.id); return; }
});

taskListEl.addEventListener('change', e => {
  if (e.target.classList.contains('task-check')) toggleTask(e.target.dataset.id);
});

clearAllBtn.addEventListener('click', clearAllTasks);
dismissReminder.addEventListener('click', hideReminder);

navTabs.forEach(tab => { tab.addEventListener('click', () => switchTab(tab.dataset.tab)); });

tttCells.forEach(cell => {
  cell.addEventListener('click', () => {
    const idx = Number(cell.dataset.cell);
    if (gameMode === 'ai') aiPlayerMove(idx);
    else if (gameMode === 'multiplayer') multiplayerMove(idx);
  });
});

modeAiBtn.addEventListener('click', startAiGame);
modeCreateBtn.addEventListener('click', createRoom);

modeJoinBtn.addEventListener('click', () => {
  gameMode = 'multiplayer';
  joinError.classList.add('hidden');
  roomCodeInput.value = '';
  showCard(joinRoomCard);
});

joinBackBtn.addEventListener('click', showGameModes);

joinRoomForm.addEventListener('submit', e => {
  e.preventDefault();
  const code = roomCodeInput.value.trim();
  if (code) joinRoom(code);
});

copyCodeBtn.addEventListener('click', () => {
  const code = roomCodeDisplay.textContent;
  navigator.clipboard.writeText(code).then(() => { showToast('Room code copied! 📋'); }).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = code; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    showToast('Room code copied! 📋');
  });
});

cancelRoomBtn.addEventListener('click', cancelRoom);

resetGameBtn.addEventListener('click', () => {
  if (gameMode === 'ai') {
    board = Array(9).fill(null); gameActive = true;
    gameStatus.textContent = "Your turn (X)"; renderBoard(); enableBoardForSymbol(); updateTurnIndicator('x');
    tttCells.forEach(c => c.classList.remove('win'));
  } else if (gameMode === 'multiplayer') { resetMultiplayerGame(); }
});

backToModesBtn.addEventListener('click', async () => {
  if (gameMode === 'multiplayer' && currentRoomCode) {
    try { await deleteDoc(doc(db, "rooms", currentRoomCode)); } catch (e) { }
  }
  showGameModes();
});

initParticles();
