export const functionErrorMessage=(code:string,requestId='')=>{
  const messages:Record<string,string>={
    ADMIN_NOT_SIGNED_IN:'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    ADMIN_FORBIDDEN:'Tài khoản không có quyền Admin.',
    VALIDATION_ERROR:'Dữ liệu gửi lên không hợp lệ. Vui lòng kiểm tra lại.',
    INTERNAL_ERROR:'Máy chủ không thể hoàn tất yêu cầu.',
    GIFT_NOT_FOUND:'Không tìm thấy hồ câu.',
    GIFT_REVOKED:'Hồ câu này đã bị thu hồi.',
    SESSION_NOT_FOUND:'Phiên chơi chưa sẵn sàng.',
    REQUEST_REPLAY:'Yêu cầu trùng lặp đã bị chặn.',
    INVALID_CATCH:'Lượt câu không hợp lệ.',
    CANNOT_FINALIZE:'Chưa thể hoàn tất phiên chơi.',
    RATE_LIMITED:'Có quá nhiều yêu cầu. Vui lòng chờ một phút rồi thử lại.',
  }
  return `${messages[code]??'Yêu cầu không thành công.'}${requestId?` Mã yêu cầu: ${requestId}.`:''}`
}
