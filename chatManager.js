// chatManager.js
export function canUserSeeMessage(msgObj, myUser) {
    const mode = msgObj.mode;
    if (mode === "village") return true;
    if (mode === "wolf") {
        return myUser.role === "Ma Sói" || myUser.role === "Sói đầu đàn" || myUser.role === "Sói con" || myUser.isAdmin;
    }
    if (mode === "ai") {
        if (msgObj.uid === "ai-bot" && msgObj.targetUid === myUser.uid) return true;
        if (msgObj.uid === myUser.uid) return true;
    }
    if (mode === "private") {
        return msgObj.uid === myUser.uid || msgObj.targetUid === myUser.uid;
    }
    return false;
}

export function generateActionTickButton(player, myUser, isNight) {
    if (player.isDead || myUser.isDead) return ""; 
    if (!isNight) {
        return `<button class="action-tick-btn" data-action="day_vote" data-target="${player.uid}">🗳️ Vote Treo</button>`;
    }
    if (isNight) {
        if (myUser.role && myUser.role.includes("Sói") && (!player.role || !player.role.includes("Sói"))) {
            return `<button class="action-tick-btn" data-action="wolf_bite" data-target="${player.uid}">🩸 Cắn</button>`;
        }
        if (myUser.role === "Tiên tri") {
            return `<button class="action-tick-btn" data-action="seer_soi" data-target="${player.uid}">👁️ Soi</button>`;
        }
        if (myUser.role === "Bảo vệ") {
            return `<button class="action-tick-btn" data-action="guard_protect" data-target="${player.uid}">🛡️ Hộ Vệ</button>`;
        }
    }
    return "";
}