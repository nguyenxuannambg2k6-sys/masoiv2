// accountManager.js
function generateFourDigitID() {
    return Math.floor(1000 + Math.random() * 9000);
}

export function createNewAccount(inputName) {
    const cleanName = inputName.trim();
    if (!cleanName) return null;

    const uniqueID = generateFourDigitID();
    const tagAccount = `${cleanName}#${uniqueID}`;
    const uniqueUID = "usr_" + Math.random().toString(36).substr(2, 9);

    const accountObj = {
        uid: uniqueUID,
        name: cleanName,
        tagId: uniqueID,
        fullTag: tagAccount,
        role: "Dân thường",
        team: "Dân Làng",
        isDead: false,
        resetVoted: false
    };

    localStorage.setItem("wolf_messenger_user", JSON.stringify(accountObj));
    return accountObj;
}

export function getSavedAccount() {
    const savedData = localStorage.getItem("wolf_messenger_user");
    if (savedData) {
        try {
            return JSON.parse(savedData);
        } catch (e) {
            localStorage.removeItem("wolf_messenger_user");
            return null;
        }
    }
    return null;
}