// Bản dịch tiếng Việt, nhóm "catalog": tên bộ icon, nhãn mức điểm, tên màu cờ (theo id trong shared/*.json).
export default {
  iconSets: {
    sprout: { name: 'Mầm → hoa nở', levels: { '1': 'Hạt', '2': 'Mầm', '3': 'Nụ', '4': 'Hé nở', '5': 'Nở rộ' } },
    face: { name: 'Gương mặt cảm xúc', levels: { '1': 'Tệ', '2': 'Hơi buồn', '3': 'Bình thường', '4': 'Vui', '5': 'Tuyệt vời' } },
    moon: { name: 'Pha mặt trăng', levels: { '1': 'Trăng non', '2': 'Lưỡi liềm', '3': 'Bán nguyệt', '4': 'Gần tròn', '5': 'Trăng tròn' } },
    sakura: { name: 'Hoa anh đào', levels: { '1': 'Rụng', '2': 'Héo', '3': 'Chớm nở', '4': 'Nở', '5': 'Rực rỡ' } },
    sun: { name: 'Ông mặt trời', levels: { '1': 'Mưa dông', '2': 'Nhiều mây', '3': 'Ít mây', '4': 'Nắng đẹp', '5': 'Rạng rỡ' } },
    bean: { name: 'Hạt đậu', levels: { '1': 'Khóc', '2': 'Buồn', '3': 'Bình thường', '4': 'Vui', '5': 'Hớn hở' } },
    candle: { name: 'Ngọn nến', levels: { '1': 'Khói tàn', '2': 'Đốm lửa', '3': 'Cháy nhỏ', '4': 'Cháy đều', '5': 'Sáng rực' } },
    cat: { name: 'Mèo con', levels: { '1': 'Cuộn tròn', '2': 'Nằm dài', '3': 'Ngồi yên', '4': 'Vui vẻ', '5': 'Nhảy lên' } },
    kite: { name: 'Cánh diều', levels: { '1': 'Nằm nghỉ', '2': 'Chưa lên', '3': 'Cất cánh', '4': 'Đang bay', '5': 'Bay cao' } },
    tea: { name: 'Tách trà', levels: { '1': 'Tách úp', '2': 'Một ít', '3': 'Nửa tách', '4': 'Ấm nóng', '5': 'Đầy ắp' } },
    boat: { name: 'Con thuyền', levels: { '1': 'Sóng lớn', '2': 'Chòng chành', '3': 'Neo lặng', '4': 'Căng buồm', '5': 'Lướt sóng' } },
    firefly: { name: 'Đom đóm', levels: { '1': 'Tắt đèn', '2': 'Le lói', '3': 'Sáng lên', '4': 'Sáng rõ', '5': 'Cả đàn' } },
  },
  flags: {
    blush: 'Hồng phấn',
    peach: 'Đào',
    butter: 'Vàng bơ',
    sage: 'Sage',
    mint: 'Bạc hà',
    sky: 'Xanh trời',
    periwinkle: 'Dừa cạn',
    lavender: 'Oải hương',
  },
  customFlag: 'Màu riêng',
} as const
