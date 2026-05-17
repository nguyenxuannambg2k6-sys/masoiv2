// gameRules.js
export const gameRules = {
    general: { title: "Luật Vận Hành WolfMessenger Ultimate", minPlayers: 6 },
    phases: {
        night: "🌙 ĐÊM XUỐNG: Hãy chọn mục [Quản Trò AI] và sử dụng các nút Tick chức năng mật!",
        day: "☀️ NGÀY LÊN: Thảo luận tại [Làng Ma Sói]. Tick nút bên danh sách thành viên để bầu treo cổ!"
    }
};

export function getCommandResponse(command) {
    const cleanCmd = command.trim().toLowerCase();
    if (cleanCmd === "/chucnang") return "🤖 Quản trò AI: Chức năng hành động đã đổi thành nút Tick tự động. Hãy xem vai trò hiện tại của bạn ở dòng trạng thái nhỏ dưới thanh Header.";
    if (cleanCmd === "/luat") return "🤖 Hướng dẫn: Đêm Sói cắn -> Tiên tri soi -> Bảo vệ -> Phù thủy. Vote ban ngày tính theo số lượng phiếu áp đảo quá bán. Nút Reset trận nằm ở chân Sidebar trái.";
    if (cleanCmd === "/status") return "🤖 Trạng thái phòng: Câu lệnh mật hiển thị tổng sỹ số còn sống của phe Dân và phe Sói.";
    return null;
}