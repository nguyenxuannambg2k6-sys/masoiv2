// characterData.js
export const characterData = {
    "Dân thường": { role: "Dân thường", team: "Dân Làng", icon: "🏠", description: "Không có kỹ năng ban đêm. Ban ngày thảo luận tìm Sói.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Tiên tri": { role: "Tiên tri", team: "Dân Làng", icon: "👁️", description: "Mỗi đêm thức giấc soi vai trò của 1 người chơi bí mật.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Bảo vệ": { role: "Bảo vệ", team: "Dân Làng", icon: "🛡️", description: "Mỗi đêm chọn bảo vệ 1 người khỏi bị Sói cắn.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Phù thủy": { role: "Phù thủy", team: "Dân Làng", icon: "🧪", description: "Sở hữu 1 bình cứu mạng và 1 bình độc sử dụng 1 lần.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Thợ săn": { role: "Thợ săn", team: "Dân Làng", icon: "🏹", description: "Khi chết được chọn kéo bắn theo 1 người chơi bất kỳ.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Trưởng làng": { role: "Trưởng làng", team: "Dân Làng", icon: "👑", description: "Lá phiếu biểu quyết vote treo cổ ban ngày tính gấp đôi.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Hoàng tử": { role: "Hoàng tử", team: "Dân Làng", icon: "🤴", description: "Nếu bị vote treo cổ ban ngày, tự lật bài lột mặt nạ để thoát chết.", victoryCondition: "Tiêu diệt hết toàn bộ Ma Sói." },
    "Ma Sói": { role: "Ma Sói", team: "Ma Sói", icon: "🐺", description: "Ban đêm thức giấc chọn cắn chết 1 dân thường.", victoryCondition: "Số lượng Sói bằng hoặc lớn hơn số dân còn sống." },
    "Sói đầu đàn": { role: "Sói đầu đàn", team: "Ma Sói", icon: "🐺⚡", description: "Thủ lĩnh bầy sói mạnh mẽ, miễn nhiễm khả năng soi đêm.", victoryCondition: "Số lượng Sói bằng hoặc lớn hơn số dân còn sống." }
};

export function getCharacterInfo(roleName) {
    return characterData[roleName] || { role: "Chưa rõ", team: "Chưa rõ", icon: "❓", description: "Không có mô tả.", victoryCondition: "Chưa rõ." };
}