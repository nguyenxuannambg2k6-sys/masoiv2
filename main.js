// main.js
import { db } from './firebaseConfig.js';
import { getSavedAccount, createNewAccount } from './accountManager.js';
import { allocateRoles, processNightResults, processDayVoteResults, checkGameOver, initRoomTimestamp } from './gameLogic.js';
import { canUserSeeMessage, generateActionTickButton } from './chatManager.js';
import { getCommandResponse } from './gameRules.js';

const screenLobby = document.getElementById('screen-lobby');
const screenBrowser = document.getElementById('screen-browser');
const screenGame = document.getElementById('screen-game');
const overlay = document.getElementById('overlay');
const sidebar = document.getElementById('sidebar');

const btnConfirmName = document.getElementById('btnConfirmName');
const btnCreateRoom = document.getElementById('btnCreateRoom');
const btnVoteReset = document.getElementById('btnVoteReset');
const menuToggleBtn = document.getElementById('menu-toggle-btn');
const btnSend = document.getElementById('btnSend');
const btnLeaveRoom = document.getElementById('btnLeaveRoom');

const helloUser = document.getElementById('hello-user');
const chatTitle = document.getElementById('chat-title');
const userInfoEl = document.getElementById('user-info');
const phaseBadge = document.getElementById('phase-badge');
const msgList = document.getElementById('msg-list');
const chatInput = document.getElementById('chat-input');
const resetVoteCountLabel = document.getElementById('reset-vote-count');

let myUser = null; let currentRoomCode = ""; let currentMode = "village"; let isNight = false; let privateTargetUid = null;

window.addEventListener('DOMContentLoaded', () => {
    myUser = getSavedAccount();
    if (myUser) {
        helloUser.textContent = myUser.fullTag;
        screenLobby.classList.add('hidden');
        screenBrowser.classList.remove('hidden');
        const savedRoom = localStorage.getItem("wolf_current_room");
        if (savedRoom) vàoPhòngTrậnĐấu(savedRoom);
    }
    quétDanhSáchPhòngRealtime();
});

btnConfirmName.addEventListener('click', () => {
    const nameInput = document.getElementById('userName').value.trim();
    if (!nameInput) return alert("Vui lòng nhập tên tài khoản!");
    myUser = createNewAccount(nameInput);
    helloUser.textContent = myUser.fullTag;
    screenLobby.classList.add('hidden');
    screenBrowser.classList.remove('hidden');
});

document.getElementById('btnChangeName').addEventListener('click', () => {
    localStorage.clear(); location.reload();
});

function quétDanhSáchPhòngRealtime() {
    db.ref('rooms').on('value', snapshot => {
        const activeRoomsList = document.getElementById('active-rooms-list');
        activeRoomsList.innerHTML = "";
        const allRooms = snapshot.val();
        if (!allRooms) {
            activeRoomsList.innerHTML = `<div class="no-room-text">Chưa có phòng nào hoạt động. Hãy tạo phòng mới!</div>`;
            return;
        }
        Object.entries(allRooms).forEach(([roomCode, roomData]) => {
            // TỰ ĐỘNG HỦY PHÒNG QUÁ 2 TIẾNG
            if (roomData.gameState && roomData.gameState.createdAt) {
                if (Date.now() - roomData.gameState.createdAt > 2 * 60 * 60 * 1000) {
                    db.ref(`rooms/${roomCode}`).remove(); return;
                }
            }
            const playersCount = roomData.players ? Object.keys(roomData.players).length : 0;
            const isStarted = roomData.gameState?.started ? "Đang chiến đấu ⚔️" : "Đang đợi người chơi ⏳";
            const row = document.createElement('div');
            row.className = 'room-row-item';
            row.innerHTML = `
                <div class="room-info-meta"><b>🚪 Phòng: ${roomCode}</b><div>Thành viên: ${playersCount} | ${isStarted}</div></div>
                <button class="btn-join-fast" data-room="${roomCode}">VÀO PHÒNG</button>
            `;
            activeRoomsList.appendChild(row);
        });
        document.querySelectorAll('.btn-join-fast').forEach(btn => {
            btn.addEventListener('click', (e) => vàoPhòngTrậnĐấu(e.target.getAttribute('data-room')));
        });
    });
}

btnCreateRoom.addEventListener('click', () => {
    const roomCodeInput = document.getElementById('newRoomCode').value.trim().toUpperCase();
    if (!roomCodeInput) return alert("Vui lòng nhập mã phòng!");
    vàoPhòngTrậnĐấu(roomCodeInput);
});

function vàoPhòngTrậnĐấu(roomCode) {
    currentRoomCode = roomCode;
    localStorage.setItem("wolf_current_room", roomCode);
    db.ref(`rooms/${roomCode}`).once('value', snapshot => {
        const data = snapshot.val();
        if (data && data.players && data.players[myUser.uid]) {
            myUser = data.players[myUser.uid];
        } else {
            myUser.isAdmin = (!data || !data.players);
            myUser.role = "Dân thường"; myUser.team = "Dân Làng"; myUser.isDead = false;
        }
        myUser.isOnline = true;
        db.ref(`rooms/${roomCode}/players/${myUser.uid}`).set(myUser);
        initRoomTimestamp(roomCode);
        db.ref(`rooms/${roomCode}/players/${myUser.uid}/isOnline`).onDisconnect().set(false);
        screenBrowser.classList.add('hidden'); screenGame.classList.remove('hidden');
        khởiĐộngHệThốngLắngNgheRealtime();
    });
}

function khởiĐộngHệThốngLắngNgheRealtime() {
    const path = `rooms/${currentRoomCode}`;
    db.ref(`${path}/gameState/isNight`).on('value', s => {
        isNight = s.val() || false;
        phaseBadge.textContent = isNight ? "🌙 ĐÊM" : "☀️ NGÀY";
        phaseBadge.style.background = isNight ? "#4a148c" : "#facc15";
        phaseBadge.style.color = isNight ? "white" : "black";
    });

    db.ref(`${path}/players/${myUser.uid}`).on('value', s => {
        if (!s.exists()) return;
        const currentData = s.val();
        myUser.role = currentData.role || "Dân thường";
        myUser.team = currentData.team || "Dân Làng";
        myUser.isDead = currentData.isDead || false;
        userInfoEl.textContent = `ID: ${myUser.fullTag} | Vai: ${myUser.role} ${myUser.isDead ? '💀 (Chết)' : '❤️ (Sống)'}`;
        
        if (myUser.role && myUser.role.includes("Sói")) {
            document.getElementById('item-wolf').classList.remove('hidden');
        } else {
            document.getElementById('item-wolf').classList.add('hidden');
        }

        db.ref(`${path}/gameState/started`).on('value', startSnap => {
            if (myUser.isAdmin && !startSnap.val()) { document.getElementById('admin-panel').classList.remove('hidden'); } 
            else { document.getElementById('admin-panel').classList.add('hidden'); }
        });
    });

    db.ref(`${path}/players`).on('value', s => {
        const listPlayersContainer = document.getElementById('list-players');
        listPlayersContainer.innerHTML = "";
        const players = s.val(); if (!players) return;

        resetVoteCountLabel.textContent = `${Object.values(players).filter(p => p.resetVoted).length}/${Object.keys(players).length}`;

        const checkWin = checkGameOver(players);
        if (checkWin.over) { alert(`🎉 KẾT THÚC VÁN!\n${checkWin.winner}`); db.ref(`${path}/gameState/started`).set(false); }

        Object.values(players).forEach(p => {
            const row = document.createElement('div');
            row.className = `player-item-row ${p.isDead ? 'is-dead' : ''}`;
            const tickButtonHTML = generateActionTickButton(p, myUser, isNight);
            row.innerHTML = `
                <div class="player-item-left" data-uid="${p.uid}" data-name="${p.name}">
                    <div class="avatar">${p.name[0].toUpperCase()}<div class="status ${p.isOnline ? 'online' : 'offline'}"></div></div>
                    <div style="min-width: 0;"><b style="font-size:13px; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${p.name}</b><small style="color:var(--gold); font-size:10px">ID: ${p.tagId}</small></div>
                </div>
                <div class="player-item-right">${tickButtonHTML}</div>
            `;
            listPlayersContainer.appendChild(row);
        });

        document.querySelectorAll('.player-item-left').forEach(zone => {
            zone.addEventListener('click', () => {
                const targetUid = zone.getAttribute('data-uid');
                if (targetUid === myUser.uid) return;
                privateTargetUid = targetUid;
                document.getElementById('private-target-name').textContent = zone.getAttribute('data-name');
                document.getElementById('item-private').classList.remove('hidden');
                kíchHoạtChuyểnĐổiKênhChat('private');
            });
        });

        document.querySelectorAll('.action-tick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const actionType = btn.getAttribute('data-action');
                const targetUid = btn.getAttribute('data-target');
                document.querySelectorAll('.action-tick-btn').forEach(b => b.classList.remove('tick-active', 'tick-active-vote'));
                btn.classList.add(isNight ? 'tick-active' : 'tick-active-vote');

                if (actionType === "day_vote") { db.ref(`${path}/gameState/day_votes/${myUser.uid}`).set(targetUid); pushAiSystemMessage(`Bạn đã chọn Vote treo cổ người này.`); }
                else if (actionType === "wolf_bite") { db.ref(`${path}/gameState/night_actions/wolf_votes/${myUser.uid}`).set(targetUid); pushAiSystemMessage(`Hội đồng sói ghi nhận lượt cắn.`); }
                else if (actionType === "seer_soi") {
                    db.ref(`rooms/${currentRoomCode}/players/${targetUid}/role`).once('value', rSnap => { pushAiSystemMessage(`🔮 Kết quả soi đêm nay: Vai trò mục tiêu là [ ${rSnap.val() || "Dân thường"} ]!`); });
                }
                else if (actionType === "guard_protect") { db.ref(`${path}/gameState/night_actions/bodyguard_protect/${myUser.uid}`).set(targetUid); pushAiSystemMessage(`🛡️ Bạn chọn bảo hộ mục tiêu này đêm nay.`); }
            });
        });
    });

    db.ref(`${path}/messages`).on('child_added', snapshot => {
        const msgData = snapshot.val(); if (!msgData || !canUserSeeMessage(msgData, myUser)) return;
        if (msgData.mode === currentMode || msgData.mode === "ai") {
            const div = document.createElement('div');
            div.className = `msg ${msgData.uid === 'ai-bot' ? 'ai' : (msgData.uid === myUser.uid ? 'sent' : 'received')}`;
            div.innerHTML = `<b>${msgData.sender}:</b> ${msgData.text}`;
            msgList.appendChild(div); msgList.scrollTop = msgList.scrollHeight;
        }
    });
}

document.getElementById('btnStartGame').addEventListener('click', () => {
    db.ref(`rooms/${currentRoomCode}/players`).once('value', snapshot => {
        const playersObj = snapshot.val();
        if (!playersObj || Object.keys(playersObj).length < 6) return alert("Cần tối thiểu 6 người chơi!");
        allocateRoles(currentRoomCode, playersObj);
    });
});

function kíchHoạtChuyểnĐổiKênhChat(mode) {
    currentMode = mode; document.querySelectorAll('.chat-item').forEach(e => e.classList.remove('active')); msgList.innerHTML = "";
    if (mode === 'village') { document.getElementById('item-village').classList.add('active'); chatTitle.textContent = "🏠 Làng Ma Sói (Công khai)"; } 
    else if (mode === 'wolf') { document.getElementById('item-wolf').classList.add('active'); chatTitle.textContent = "🐺 Hội Đồng Sói (Mật phe)"; } 
    else if (mode === 'ai') { document.getElementById('item-ai').classList.add('active'); chatTitle.textContent = "🤖 Quản Trò AI (Bảo mật)"; } 
    else if (mode === 'private') { document.getElementById('item-private').classList.add('active'); chatTitle.textContent = `✉️ Chat riêng tư 1:1`; }

    db.ref(`rooms/${currentRoomCode}/messages`).once('value', snapshot => {
        if (!snapshot.exists()) return;
        Object.values(snapshot.val()).forEach(msg => {
            if (canUserSeeMessage(msg, myUser) && msg.mode === currentMode) {
                const div = document.createElement('div');
                div.className = `msg ${msg.uid === 'ai-bot' ? 'ai' : (msg.uid === myUser.uid ? 'sent' : 'received')}`;
                div.innerHTML = `<b>${msg.sender}:</b> ${msg.text}`; msgList.appendChild(div);
            }
        });
        msgList.scrollTop = msgList.scrollHeight;
    });
}

document.getElementById('item-village').addEventListener('click', () => kíchHoạtChuyểnĐổiKênhChat('village'));
document.getElementById('item-wolf').addEventListener('click', () => kíchHoạtChuyểnĐổiKênhChat('wolf'));
document.getElementById('item-ai').addEventListener('click', () => kíchHoạtChuyểnĐổiKênhChat('ai'));
document.getElementById('item-private').addEventListener('click', () => kíchHoạtChuyểnĐổiKênhChat('private'));

btnVoteReset.addEventListener('click', () => {
    myUser.resetVoted = !myUser.resetVoted;
    db.ref(`rooms/${currentRoomCode}/players/${myUser.uid}/resetVoted`).set(myUser.resetVoted);
});

btnLeaveRoom.addEventListener('click', () => {
    if (confirm("Rời phòng đấu?")) {
        db.ref(`rooms/${currentRoomCode}/players/${myUser.uid}`).remove().then(() => {
            localStorage.removeItem("wolf_current_room"); location.reload();
        });
    }
});

function thựcHiệnGửiTinNhắn() {
    const text = chatInput.value.trim(); if (!text) return; chatInput.value = "";
    if (text === "/xoafirebase" && currentMode === "ai") {
        if (confirm("Xóa database phòng chơi này vĩnh viễn?")) { db.ref(`rooms/${currentRoomCode}`).remove().then(() => { localStorage.clear(); location.reload(); }); } return;
    }
    if (text.startsWith('/')) {
        if (currentMode !== "ai") return alert("Hãy gõ lệnh tra cứu tại tab [🤖 Quản Trò AI]!");
        db.ref(`rooms/${currentRoomCode}/messages`).push({ uid: myUser.uid, sender: myUser.name, text: text, mode: "ai" });
        const cmdReply = getCommandResponse(text); pushAiSystemMessage(cmdReply ? cmdReply : "🤖 Lệnh sai cú pháp!"); return;
    }
    const msgPayload = { uid: myUser.uid, sender: myUser.name, text: text, mode: currentMode };
    if (currentMode === "private") msgPayload.targetUid = privateTargetUid;
    db.ref(`rooms/${currentRoomCode}/messages`).push(msgPayload);
}

function pushAiSystemMessage(contentText) {
    db.ref(`rooms/${currentRoomCode}/messages`).push({ uid: 'ai-bot', targetUid: myUser.uid, sender: "🤖 Quản Trò AI", text: contentText, mode: "ai" });
}

btnSend.addEventListener('click', thựcHiệnGửiTinNhắn);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') thựcHiệnGửiTinNhắn(); });

menuToggleBtn.addEventListener('click', () => { sidebar.classList.add('active'); overlay.classList.remove('hidden'); });
overlay.addEventListener('click', () => { sidebar.classList.remove('active'); overlay.classList.add('hidden'); });