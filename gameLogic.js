// gameLogic.js
import { db } from './firebaseConfig.js';

export function allocateRoles(roomCode, playersObj) {
    const playersKeys = Object.keys(playersObj);
    const count = playersKeys.length;

    let rolePool = [];
    if (count >= 9) {
        rolePool = ["Sói đầu đàn", "Ma Sói", "Ma Sói", "Tiên tri", "Phù thủy", "Bảo vệ"];
    } else if (count >= 6) {
        rolePool = ["Ma Sói", "Ma Sói", "Tiên tri", "Bảo vệ"];
    } else {
        rolePool = ["Ma Sói", "Tiên tri"]; 
    }

    while (rolePool.length < count) {
        rolePool.push("Dân thường");
    }

    for (let i = rolePool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
    }

    playersKeys.forEach((uid, index) => {
        const assignedRole = rolePool[index];
        let assignedTeam = "Dân Làng";
        if (assignedRole.includes("Sói")) {
            assignedTeam = "Ma Sói";
        }

        db.ref(`rooms/${roomCode}/players/${uid}`).update({
            role: assignedRole,
            team: assignedTeam,
            isDead: false,
            resetVoted: false
        });
    });

    db.ref(`rooms/${roomCode}/gameState`).update({
        started: true,
        isNight: false,
        phaseNumber: 1
    });
}

export function initRoomTimestamp(roomCode) {
    db.ref(`rooms/${roomCode}/gameState/createdAt`).once('value', s => {
        if (!s.exists()) {
            db.ref(`rooms/${roomCode}/gameState`).update({
                createdAt: firebase.database.ServerValue.TIMESTAMP
            });
        }
    });
}

export function processNightResults(roomCode, players, actions) {
    let killedUid = null; let protectedUid = null; let witchHeal = false; let witchKillUid = null;

    if (actions && actions.wolf_votes) {
        const votes = {};
        Object.values(actions.wolf_votes).forEach(targetUid => { votes[targetUid] = (votes[targetUid] || 0) + 1; });
        let maxVotes = 0;
        for (const [target, count] of Object.entries(votes)) { if (count > maxVotes) { maxVotes = count; killedUid = target; } }
    }
    if (actions && actions.bodyguard_protect) protectedUid = Object.values(actions.bodyguard_protect)[0];
    if (actions && actions.witch_action) {
        const witchData = Object.values(actions.witch_action)[0];
        if (witchData) { if (witchData.heal) witchHeal = true; if (witchData.kill) witchKillUid = witchData.kill; }
    }

    const deadList = [];
    if (killedUid && killedUid !== protectedUid && !witchHeal) deadList.push(killedUid);
    if (witchKillUid) deadList.push(witchKillUid);

    deadList.forEach(uid => { if (players[uid]) db.ref(`rooms/${roomCode}/players/${uid}`).update({ isDead: true }); });

    // ACTION CLEANER: Dọn sạch lượt Tick cũ chuẩn bị cho ngày/đêm mới
    db.ref(`rooms/${roomCode}/gameState/night_actions`).remove();
    db.ref(`rooms/${roomCode}/gameState/day_votes`).remove();

    let message = "☀️ Trời sáng rồi! Mọi người thức giấc. ";
    if (deadList.length === 0) { message += "Đêm qua bình yên, không ai bị hại!"; } 
    else { message += `Đêm qua hung thủ ra tay, người tử nạn là: 💀 ${deadList.map(uid => players[uid]?.name || "Ẩn danh").join(", ")}`; }
    return message;
}

export function processDayVoteResults(roomCode, players, dayVotes) {
    if (!dayVotes) return "⚖️ Không ai thực hiện quyền biểu quyết Vote treo cổ.";
    const voteCounts = {};
    Object.entries(dayVotes).forEach(([voterUid, targetUid]) => {
        const voteWeight = players[voterUid]?.role === "Trưởng làng" ? 2 : 1;
        voteCounts[targetUid] = (voteCounts[targetUid] || 0) + voteWeight;
    });

    let maxVotes = 0; let targetHangUid = null; let isTie = false;
    for (const [target, count] of Object.entries(voteCounts)) {
        if (count > maxVotes) { maxVotes = count; targetHangUid = target; isTie = false; } 
        else if (count === maxVotes) { isTie = true; }
    }

    if (targetHangUid && !isTie && maxVotes >= 1) {
        const victim = players[targetHangUid];
        if (victim?.role === "Hoàng tử") return `🤴 Hoàng tử ${victim.name} bị đưa lên giàn treo cổ, nhưng đã kịp lật bài chứng minh danh phận cao quý nên được tha bổng!`;
        db.ref(`rooms/${roomCode}/players/${targetHangUid}`).update({ isDead: true });
        return `⚖️ Biểu quyết kết thúc. Nghi phạm bị treo cổ hôm nay là: 💀 ${victim.name} (${victim.role})`;
    }
    return "⚖️ Số phiếu bằng nhau hoặc phân tán, không ai bị treo cổ hôm nay!";
}

export function checkGameOver(players) {
    const alivePlayers = Object.values(players).filter(p => !p.isDead);
    const wolfCount = alivePlayers.filter(p => p.role && p.role.includes("Sói")).length;
    const villagerCount = alivePlayers.filter(p => p.team === "Dân Làng" || p.role === "Dân thường" || p.role === "Tiên tri" || p.role === "Bảo vệ").length;

    if (wolfCount >= villagerCount) return { over: true, winner: "PHE MA SÓI THẮNG ĐẬM 🐺!" };
    if (wolfCount === 0) return { over: true, winner: "PHE DÂN LÀNG THẮNG LỚN 🏠!" };
    return { over: false, winner: null };
}