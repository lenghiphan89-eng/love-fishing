import type { ItemDefinition } from './types'

export const ITEMS: ItemDefinition[] = [
  { kind:'goldfish', name:'Cá vàng tài lộc', category:'fish', shape:'fish', color:'#F5D58A', accent:'#F09B73', speed:25, depth:[.22,.58], difficulty:.52, rewardWeight:4, dialogue:['Người ta câu cá để ăn. Bạn câu cá để cải thiện tình hình tài chính.'] },
  { kind:'tycoon', name:'Cá đại gia', category:'fish', shape:'fish', color:'#E7A9B5', accent:'#F5D58A', speed:47, depth:[.28,.72], difficulty:.78, rewardWeight:8, dialogue:['Con cá này có vẻ giàu hơn chủ hồ.','Không có gì ngoài điều kiện.'] },
  { kind:'puffer', name:'Cá nóc đang quạu', category:'fish', shape:'puffer', color:'#F4C4A8', accent:'#927052', speed:22, depth:[.3,.7], difficulty:.62, rewardWeight:2, dialogue:['Đang ngủ cũng bị câu. Cầm tiền rồi thả tui xuống coi!'] },
  { kind:'slipper', name:'Chiếc dép thất lạc', category:'oddity', shape:'boot', color:'#E7A9B5', accent:'#927052', speed:4, depth:[.65,.88], difficulty:.2, rewardWeight:0, dialogue:['Bạn đã tìm được một nửa đôi dép. Nửa còn lại đang đi tìm định mệnh.'] },
  { kind:'boot', name:'Chiếc ủng bí ẩn', category:'oddity', shape:'boot', color:'#87AD8C', accent:'#354D4A', speed:3, depth:[.7,.9], difficulty:.2, rewardWeight:0, dialogue:['Chúc mừng bạn đã tham gia hoạt động bảo vệ môi trường.'] },
  { kind:'duck', name:'Vịt vàng đi lạc', category:'bonus', shape:'duck', color:'#F5D58A', accent:'#F09B73', speed:18, depth:[.08,.2], difficulty:.35, rewardWeight:0, bonusTurn:true, dialogue:['Tui là vịt, không phải cá. Thôi, cho bạn thêm lượt vì nhìn cũng có thiện cảm.'] },
  { kind:'bottle', name:'Chai thư bí mật', category:'letter', shape:'bottle', color:'#9DD6D2', accent:'#FFF5E4', speed:7, depth:[.45,.82], difficulty:.3, rewardWeight:0, dialogue:['Nếu hôm nay có gì không vui, mong bạn nhớ rằng vẫn có người mong bạn vui mỗi ngày.','Bạn không cần lúc nào cũng phải cố gắng. Hôm nay cứ vui thôi.'] },
  { kind:'chest', name:'Rương tài sản đáng ngờ', category:'treasure', shape:'chest', color:'#927052', accent:'#F5D58A', speed:2, depth:[.78,.9], difficulty:.55, rewardWeight:10, dialogue:['Nguồn gốc tài sản: một người có dấu hiệu mê bạn quá mức.'] },
  { kind:'heart', name:'Trái tim của ai đó', category:'letter', shape:'heart', color:'#E77D91', accent:'#FFF5E4', speed:13, depth:[.32,.72], difficulty:.45, rewardWeight:4, dialogue:['Cái này không bán được đâu. Có người tự nguyện giao cho bạn từ lâu rồi.'] },
  { kind:'accountant-crab', name:'Cua kế toán', category:'fish', shape:'crab', color:'#F09B73', accent:'#927052', speed:15, depth:[.76,.91], difficulty:.47, rewardWeight:3, dialogue:['Đã kiểm tra ngân sách. Chủ hồ đang chi tiêu bằng cảm xúc.'] },
  { kind:'invoice', name:'Hóa đơn nhà tài trợ', category:'treasure', shape:'bottle', color:'#FFF5E4', accent:'#70B7BE', speed:6, depth:[.5,.84], difficulty:.32, rewardWeight:5, dialogue:['Khoản chi này không được phòng tài chính phê duyệt. Nhưng được trái tim phê duyệt.'] },
  { kind:'gossip', name:'Cá nhiều chuyện', category:'clue', shape:'fish', color:'#C8A8D8', accent:'#FFF5E4', speed:27, depth:[.25,.62], difficulty:.5, rewardWeight:1, dialogue:['Nghe nói có người chuẩn bị cả cái hồ này chỉ để bạn vui đó.'] },
  { kind:'actor', name:'Cá giả chết', category:'fish', shape:'fish', color:'#9DD6D2', accent:'#354D4A', speed:39, depth:[.32,.7], difficulty:.72, rewardWeight:2, dialogue:['Ủa? Diễn sâu vậy mà vẫn bị bắt hả?'] },
  { kind:'spy', name:'Cá bảo vệ hồ', category:'clue', shape:'fish', color:'#344B70', accent:'#F5D58A', speed:31, depth:[.3,.66], difficulty:.64, rewardWeight:1, dialogue:['Thẻ ra vào đâu? Ủa khoan… sao tui mới là đứa bị đưa ra ngoài?'] },
  { kind:'wallet', name:'Ví chống nước', category:'treasure', shape:'wallet', color:'#927052', accent:'#F5D58A', speed:3, depth:[.66,.89], difficulty:.4, rewardWeight:7, dialogue:['Chủ hồ giấu kỹ lắm rồi mà vẫn bị bạn tìm thấy.'] },
  { kind:'soda', name:'Lon nước ngọt', category:'oddity', shape:'can', color:'#E7A9B5', accent:'#FFF5E4', speed:5, depth:[.58,.86], difficulty:.24, rewardWeight:1, dialogue:['Câu cá mệt rồi. Nghỉ giải lao một miếng không?'] },
  { kind:'overtime', name:'Cá tăng ca', category:'fish', shape:'fish', color:'#87AD8C', accent:'#FFF5E4', speed:28, depth:[.35,.74], difficulty:.52, rewardWeight:4, dialogue:['Tui vừa tan làm mà còn bị bắt đi phát tiền.'] },
  { kind:'sunken-star', name:'Ngôi sao chìm dưới hồ', category:'treasure', shape:'star', color:'#F5D58A', accent:'#FFF5E4', speed:10, depth:[.55,.85], difficulty:.65, rewardWeight:7, dialogue:['Ước gì hôm nay bạn vui hơn hôm qua một chút.'] },
]

export const itemByKind = (kind: string) => ITEMS.find(i => i.kind === kind) ?? ITEMS[0]
