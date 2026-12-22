// All user-facing text, Vietnamese and English. Medical content follows AHA 2020 and
// ERC 2021 guidance for lay rescuers. Lists are arrays; {name} placeholders are filled by t().

export const strings = {
  vi: {
    'app.title': 'CPR Coach',
    'app.call': 'Gọi 115',
    'app.callLabel': 'Gọi cấp cứu 115',
    'nav.cpr': 'Ép tim', 'nav.aed': 'Máy AED', 'nav.choking': 'Hóc dị vật', 'nav.recovery': 'Hồi phục', 'nav.more': 'Thêm',
    'patient.label': 'Nạn nhân',
    'patient.adult': 'Người lớn', 'patient.child': 'Trẻ em', 'patient.infant': 'Trẻ sơ sinh',
    'patient.adult.hint': 'Từ tuổi dậy thì', 'patient.child.hint': '1 tuổi đến dậy thì', 'patient.infant.hint': 'Dưới 1 tuổi',
    'ratio.label': 'Cách làm',
    'ratio.0': 'Chỉ ép tim', 'ratio.30': '30 ép : 2 thổi', 'ratio.15': '15 ép : 2 thổi',
    'ratio.0.hint': 'Không thổi ngạt. Ai cũng làm được.',
    'ratio.30.hint': 'Một người cứu, đã biết thổi ngạt.',
    'ratio.15.hint': 'Có hai người cứu (trẻ em).',
    'cpr.ready': 'Bấm Bắt đầu sau khi đã gọi 115',
    'cpr.start': 'Bắt đầu ép tim', 'cpr.stop': 'Dừng', 'cpr.resume': 'Ép tiếp',
    'cpr.push': 'Ép mạnh, ép nhanh', 'cpr.pushDepth': 'Ép sâu {depth}',
    'cpr.breathe': 'Thổi 2 hơi, rồi ép tiếp', 'cpr.paused': 'Đang tạm dừng',
    'cpr.stopped': 'Đã dừng. Bấm để ép tiếp.',
    'cpr.time': 'thời gian', 'cpr.cycles': 'chu kỳ', 'cpr.rate': 'lần/phút', 'cpr.shocks': 'lần sốc',
    'cpr.swap': 'Đã 2 phút: đổi người ép tim nếu có thể (dưới 10 giây)',
    'cpr.end': 'Kết thúc cấp cứu',
    'cpr.endConfirm': 'Kết thúc và lưu nhật ký? Chỉ dừng khi nhân viên y tế tiếp nhận, nạn nhân tỉnh hoặc thở lại bình thường.',
    'say.start': 'Ép mạnh, ép nhanh, theo tiếng bíp',
    'say.breathe': 'Thổi hai hơi',
    'say.swap': 'Đã hai phút. Đổi người ép tim nếu có thể',
    'say.analyze': 'Không chạm vào nạn nhân',
    'say.resume': 'Ép tim ngay',
    'depth.adult': '5-6 cm', 'depth.child': 'khoảng 5 cm', 'depth.infant': 'khoảng 4 cm',
    'before.title': 'Trước khi ép tim (30 giây)',
    'before.steps': [
      'Đảm bảo hiện trường an toàn cho bạn và nạn nhân.',
      'Lay vai (trẻ sơ sinh: vỗ gan bàn chân), gọi to. Nếu không đáp ứng và <b>không thở hoặc chỉ thở ngáp</b>: coi như ngừng tim.',
      '<b>Gọi 115</b>, bật loa ngoài, và nhờ người tìm <b>máy sốc điện AED</b>.',
      'Đặt nạn nhân nằm ngửa trên mặt phẳng cứng, bộc lộ ngực.'
    ],
    'before.alone': 'Chỉ có một mình và không có điện thoại? Với người lớn: đi gọi cấp cứu trước. Với trẻ em, trẻ sơ sinh: ép tim và thổi ngạt 2 phút rồi mới đi gọi.',
    'how.title': 'Cách ép tim đúng',
    'how.adult': [
      'Đặt gót một bàn tay ở <b>giữa ngực</b> (nửa dưới xương ức), tay kia chồng lên, các ngón đan vào nhau.',
      'Thẳng tay, vai ở ngay trên ngực. Ép sâu <b>5-6 cm</b> theo tiếng bíp.',
      'Để ngực <b>nảy lên hết</b> sau mỗi lần ép, không tì người lên ngực.',
      'Hạn chế dừng ép. Khi có AED: bật máy và làm theo hướng dẫn.'
    ],
    'how.child': [
      'Dùng gót <b>một hoặc hai bàn tay</b> ở giữa ngực (nửa dưới xương ức).',
      'Ép sâu khoảng <b>1/3 bề dày lồng ngực</b>, khoảng 5 cm.',
      'Để ngực nảy lên hết sau mỗi lần ép.',
      'Thổi ngạt rất quan trọng với trẻ: nếu biết, hãy làm 30:2 (hai người cứu: 15:2).'
    ],
    'how.infant': [
      'Một người cứu: dùng <b>2 ngón tay</b> ép ở giữa ngực, ngay dưới đường nối hai núm vú.',
      'Hai người cứu: hai tay ôm quanh ngực, dùng <b>2 ngón cái</b> ép.',
      'Ép sâu khoảng <b>1/3 bề dày lồng ngực</b>, khoảng 4 cm, để ngực nảy lên hết.',
      'Thổi ngạt: áp miệng bạn trùm cả <b>miệng và mũi</b> bé, thổi nhẹ.'
    ],
    'how.until': 'Tiếp tục đến khi nhân viên y tế tiếp nhận, nạn nhân tỉnh hoặc thở lại bình thường.',
    'breaths.title': 'Thổi ngạt',
    'breaths.steps': [
      'Ngửa đầu, nâng cằm (trẻ sơ sinh: đầu ở tư thế trung gian, không ngửa nhiều).',
      'Bịt mũi, áp kín miệng (trẻ sơ sinh: trùm cả miệng và mũi).',
      'Thổi khoảng 1 giây đến khi thấy ngực phồng lên. Làm 2 lần rồi ép tim ngay.',
      'Không biết hoặc không muốn thổi ngạt: chọn <b>Chỉ ép tim</b>, vẫn tốt hơn nhiều so với không làm gì.'
    ],
    'aed.title': 'Dùng máy sốc điện tự động (AED)',
    'aed.intro': 'AED có ở sân bay, nhà ga, trung tâm thương mại, tòa nhà lớn. Máy tự phân tích và chỉ sốc khi cần: bạn không thể làm hại nạn nhân bằng AED.',
    'aed.steps': [
      '<b>Bật máy</b> và làm theo giọng nói của máy. Vẫn tiếp tục ép tim trong lúc người khác chuẩn bị.',
      'Bộc lộ ngực, lau khô. Cạo hoặc lấy bỏ miếng dán thuốc nếu có ở vị trí dán.',
      'Dán miếng điện cực theo hình trên miếng dán: một miếng <b>dưới xương đòn phải</b>, một miếng <b>bên trái, dưới nách</b>.',
      'Trẻ nhỏ: dùng điện cực trẻ em nếu có. Nếu ngực nhỏ, dán <b>một miếng giữa ngực, một miếng giữa lưng</b>.',
      'Khi máy phân tích: <b>không ai chạm vào nạn nhân</b>.',
      'Nếu máy báo sốc: hô "Tránh ra!", nhìn chắc không ai chạm, rồi bấm nút sốc.',
      'Sau khi sốc (hoặc máy báo không cần sốc): <b>ép tim ngay</b> 2 phút, máy sẽ tự phân tích lại.'
    ],
    'aed.arrived': 'AED đã đến', 'aed.analyze': 'Máy đang phân tích', 'aed.shock': 'Đã sốc điện', 'aed.noShock': 'Không cần sốc',
    'aed.analyzing': 'KHÔNG CHẠM VÀO NẠN NHÂN',
    'aed.notRunning': 'Bắt đầu ép tim ở tab Ép tim trước, các nút ở đây sẽ ghi vào nhật ký.',
    'aed.padsLabel': 'Vị trí dán điện cực',
    'choke.title': 'Hóc dị vật đường thở',
    'choke.signs': 'Dấu hiệu: ôm cổ, không nói được, không ho được hoặc ho yếu, thở rít, tím tái.',
    'choke.cough': 'Nếu còn <b>ho mạnh</b> được: khuyến khích ho, không vỗ lưng, theo dõi sát.',
    'choke.adult.title': 'Người lớn và trẻ trên 1 tuổi',
    'choke.adult': [
      'Đứng hơi phía sau, đỡ ngực bằng một tay, cho nạn nhân <b>cúi người về trước</b>.',
      'Dùng gót bàn tay <b>vỗ mạnh 5 lần</b> vào giữa hai xương bả vai.',
      'Nếu chưa ra: đứng sau, vòng tay qua bụng, nắm tay đặt <b>trên rốn, dưới xương ức</b>, giật mạnh vào trong và lên trên <b>5 lần</b> (thủ thuật Heimlich).',
      'Lặp lại 5 vỗ lưng và 5 ép bụng đến khi dị vật ra hoặc nạn nhân bất tỉnh.',
      'Phụ nữ có thai hoặc người rất béo: ép ở <b>ngực</b> thay vì bụng.'
    ],
    'choke.infant.title': 'Trẻ dưới 1 tuổi',
    'choke.infant': [
      'Đặt bé <b>nằm sấp dọc cẳng tay</b> bạn, đầu thấp hơn ngực, đỡ chắc hàm dưới.',
      'Dùng gót bàn tay <b>vỗ 5 lần</b> vào giữa hai xương bả vai.',
      'Lật ngửa bé, đầu thấp. Dùng <b>2 ngón tay ép ngực 5 lần</b> (cùng vị trí ép tim), chậm và mạnh hơn.',
      'Lặp lại. <b>Không ép bụng</b> trẻ dưới 1 tuổi. Không móc họng mò dị vật.'
    ],
    'choke.unconscious': 'Nếu nạn nhân <b>bất tỉnh</b>: gọi 115 và <b>bắt đầu ép tim ngay</b>. Mỗi lần thổi ngạt, nhìn vào miệng: chỉ lấy dị vật nếu nhìn thấy rõ.',
    'choke.after': 'Sau khi đã ép bụng, nạn nhân nên được bác sĩ kiểm tra.',
    'choke.startCpr': 'Bất tỉnh: chuyển sang ép tim',
    'recovery.title': 'Tư thế nằm nghiêng an toàn',
    'recovery.when': 'Dùng khi nạn nhân <b>bất tỉnh nhưng vẫn thở bình thường</b>, để đường thở thông và không bị sặc.',
    'recovery.steps': [
      'Quỳ bên cạnh. Đặt tay gần bạn vuông góc với thân, lòng bàn tay ngửa.',
      'Đưa mu bàn tay xa ép vào má gần bạn và giữ ở đó.',
      'Co gối chân xa lên, bàn chân đặt trên sàn.',
      'Kéo gối chân đó về phía bạn để lật nạn nhân nằm nghiêng.',
      'Ngửa nhẹ đầu để giữ đường thở thông, chỉnh chân trên vuông góc ở hông và gối.',
      'Gọi 115. <b>Kiểm tra hơi thở liên tục</b>: nếu ngừng thở bình thường, lật ngửa và ép tim ngay.'
    ],
    'recovery.trauma': 'Nghi chấn thương cột sống (tai nạn, ngã cao): chỉ lật khi cần để giữ đường thở hoặc có nôn.',
    'more.settings': 'Cài đặt', 'more.log': 'Nhật ký cấp cứu', 'more.about': 'Giới thiệu',
    'settings.lang': 'Ngôn ngữ', 'settings.rate': 'Nhịp ép: {rate} lần/phút',
    'settings.voice': 'Nhắc bằng giọng nói', 'settings.vibrate': 'Rung theo nhịp (Android)', 'settings.sound': 'Tiếng bíp',
    'log.title': 'NHẬT KÝ CẤP CỨU (CPR Coach)',
    'log.started': 'Bắt đầu ép tim lúc {time} - {patient}, {mode}.',
    'log.active': 'Tổng thời gian ép tim: {time}.',
    'log.aed': 'AED đến lúc {time}.',
    'log.shocks': 'Số lần sốc điện: {n} ({times}).',
    'log.swaps': 'Đổi người ép: {n} lần.',
    'log.stopped': 'Kết thúc lúc {time}.',
    'log.generated': 'Thời gian theo đồng hồ điện thoại của người cứu.',
    'log.empty': 'Chưa có nhật ký.',
    'log.share': 'Chia sẻ', 'log.copy': 'Sao chép', 'log.copied': 'Đã sao chép', 'log.clear': 'Xóa',
    'log.hint': 'Đưa nhật ký này cho nhân viên y tế khi họ đến.',
    'about.text': 'CPR Coach miễn phí, mã nguồn mở, chạy không cần mạng sau lần mở đầu, không thu thập dữ liệu. Nội dung theo khuyến cáo của Hội Tim mạch Hoa Kỳ (AHA 2020) và Hội đồng Hồi sức châu Âu (ERC 2021) dành cho người không chuyên.',
    'about.disclaimer': 'Ứng dụng hỗ trợ, không thay thế khóa học sơ cấp cứu và không thay thế nhân viên y tế. Hãy học CPR có người hướng dẫn.',
    'about.sources': 'Nguồn tham khảo',
    'about.install': 'Cài lên màn hình chính để mở nhanh và dùng khi không có mạng.',
    'install.button': 'Cài ứng dụng',
    'offline.ready': 'Đã sẵn sàng dùng khi không có mạng'
  },
  en: {
    'app.title': 'CPR Coach',
    'app.call': 'Call 115',
    'app.callLabel': 'Call emergency 115',
    'nav.cpr': 'CPR', 'nav.aed': 'AED', 'nav.choking': 'Choking', 'nav.recovery': 'Recovery', 'nav.more': 'More',
    'patient.label': 'Patient',
    'patient.adult': 'Adult', 'patient.child': 'Child', 'patient.infant': 'Infant',
    'patient.adult.hint': 'Puberty and older', 'patient.child.hint': '1 year to puberty', 'patient.infant.hint': 'Under 1 year',
    'ratio.label': 'Method',
    'ratio.0': 'Hands-only', 'ratio.30': '30 : 2 breaths', 'ratio.15': '15 : 2 breaths',
    'ratio.0.hint': 'No breaths. Anyone can do it.',
    'ratio.30.hint': 'One rescuer trained in breaths.',
    'ratio.15.hint': 'Two rescuers (child).',
    'cpr.ready': 'Press Start once 115 has been called',
    'cpr.start': 'Start CPR', 'cpr.stop': 'Stop', 'cpr.resume': 'Resume',
    'cpr.push': 'Push hard, push fast', 'cpr.pushDepth': 'Push {depth} deep',
    'cpr.breathe': 'Give 2 breaths, then push', 'cpr.paused': 'Paused',
    'cpr.stopped': 'Stopped. Press to resume.',
    'cpr.time': 'time', 'cpr.cycles': 'cycles', 'cpr.rate': 'per min', 'cpr.shocks': 'shocks',
    'cpr.swap': '2 minutes: swap compressors if you can (under 10 s)',
    'cpr.end': 'End rescue',
    'cpr.endConfirm': 'End and save the log? Only stop when paramedics take over, or the person wakes up or breathes normally.',
    'say.start': 'Push hard and fast, with the beep',
    'say.breathe': 'Give two breaths',
    'say.swap': 'Two minutes. Swap compressors if you can',
    'say.analyze': 'Do not touch the patient',
    'say.resume': 'Start compressions now',
    'depth.adult': '5-6 cm', 'depth.child': 'about 5 cm', 'depth.infant': 'about 4 cm',
    'before.title': 'Before you start (30 seconds)',
    'before.steps': [
      'Make sure the scene is safe for you and the person.',
      'Tap the shoulders (infant: tap the sole of the foot) and shout. If there is no response and <b>no breathing or only gasping</b>: treat it as cardiac arrest.',
      '<b>Call 115</b> on speaker and send someone for an <b>AED</b>.',
      'Lay the person on their back on a firm surface and expose the chest.'
    ],
    'before.alone': 'Alone with no phone? Adult: go and call first. Child or infant: give 2 minutes of CPR, then go and call.',
    'how.title': 'How to compress',
    'how.adult': [
      'Heel of one hand in the <b>centre of the chest</b> (lower half of the breastbone), other hand on top, fingers interlocked.',
      'Arms straight, shoulders above the chest. Push <b>5-6 cm</b> deep with the beep.',
      'Let the chest <b>come all the way back up</b> after each push; do not lean on it.',
      'Keep pauses short. When an AED arrives, switch it on and follow it.'
    ],
    'how.child': [
      'Use the heel of <b>one or two hands</b> in the centre of the chest (lower half of the breastbone).',
      'Push about <b>one third of the chest depth</b>, about 5 cm.',
      'Let the chest come all the way back up.',
      'Breaths matter for children: use 30:2 if you can (two rescuers: 15:2).'
    ],
    'how.infant': [
      'One rescuer: <b>two fingers</b> in the centre of the chest, just below the nipple line.',
      'Two rescuers: hands around the chest, push with <b>both thumbs</b>.',
      'Push about <b>one third of the chest depth</b>, about 4 cm; let it come back up.',
      'Breaths: cover the baby\'s <b>mouth and nose</b> with your mouth, gentle puffs.'
    ],
    'how.until': 'Keep going until paramedics take over, or the person wakes up or breathes normally.',
    'breaths.title': 'Rescue breaths',
    'breaths.steps': [
      'Tilt the head back and lift the chin (infant: keep the head neutral).',
      'Pinch the nose and seal your mouth over theirs (infant: over mouth and nose).',
      'Blow for about 1 second until the chest rises. Give 2, then push again at once.',
      'Unsure or unwilling to give breaths? Choose <b>Hands-only</b>: far better than doing nothing.'
    ],
    'aed.title': 'Using an automated external defibrillator (AED)',
    'aed.intro': 'AEDs are found in airports, stations, malls and large buildings. The machine analyses the heart and only shocks when needed: you cannot harm the person with it.',
    'aed.steps': [
      '<b>Switch it on</b> and follow its voice. Keep compressions going while someone else sets it up.',
      'Expose and dry the chest. Remove medication patches where a pad goes.',
      'Place the pads as pictured on them: one <b>below the right collarbone</b>, one <b>on the left side below the armpit</b>.',
      'Small child: use child pads if available. If the chest is small, place <b>one in the centre of the chest and one in the centre of the back</b>.',
      'While it analyses: <b>nobody touches the person</b>.',
      'If it advises a shock: shout "Stand clear!", check nobody is touching, press the shock button.',
      'After the shock (or "no shock advised"): <b>restart compressions at once</b> for 2 minutes; it will analyse again.'
    ],
    'aed.arrived': 'AED arrived', 'aed.analyze': 'AED is analysing', 'aed.shock': 'Shock given', 'aed.noShock': 'No shock advised',
    'aed.analyzing': 'DO NOT TOUCH THE PATIENT',
    'aed.notRunning': 'Start CPR on the CPR tab first; the buttons here record to the log.',
    'aed.padsLabel': 'Pad placement',
    'choke.title': 'Choking',
    'choke.signs': 'Signs: clutching the throat, unable to speak, no cough or a weak cough, noisy breathing, turning blue.',
    'choke.cough': 'If they can <b>cough strongly</b>: encourage coughing, do not slap the back, stay with them.',
    'choke.adult.title': 'Adults and children over 1',
    'choke.adult': [
      'Stand slightly behind, support the chest with one hand and <b>lean them forward</b>.',
      'Give up to <b>5 sharp back blows</b> between the shoulder blades with the heel of your hand.',
      'If that fails: stand behind, arms around the belly, fist <b>above the navel, below the breastbone</b>, pull sharply inwards and upwards <b>5 times</b> (abdominal thrusts).',
      'Keep alternating 5 back blows and 5 thrusts until it clears or they become unresponsive.',
      'Pregnant or very large people: use <b>chest</b> thrusts instead of abdominal thrusts.'
    ],
    'choke.infant.title': 'Infants under 1',
    'choke.infant': [
      'Lay the baby <b>face down along your forearm</b>, head lower than the chest, supporting the jaw.',
      'Give up to <b>5 back blows</b> between the shoulder blades with the heel of your hand.',
      'Turn the baby face up, head low. Give <b>5 chest thrusts with two fingers</b> (same spot as CPR), slower and sharper.',
      'Repeat. <b>No abdominal thrusts</b> under 1 year. Do not sweep the mouth blindly.'
    ],
    'choke.unconscious': 'If they become <b>unresponsive</b>: call 115 and <b>start CPR at once</b>. Before each breath, look in the mouth and remove an object only if you can see it.',
    'choke.after': 'Anyone given abdominal thrusts should be checked by a doctor.',
    'choke.startCpr': 'Unresponsive: start CPR',
    'recovery.title': 'Recovery position',
    'recovery.when': 'Use it when the person is <b>unresponsive but breathing normally</b>, to keep the airway open and prevent choking.',
    'recovery.steps': [
      'Kneel beside them. Place the near arm at a right angle to the body, palm up.',
      'Bring the far hand across and hold the back of it against their near cheek.',
      'Bend the far knee up, foot flat on the ground.',
      'Pull that knee towards you to roll them onto their side.',
      'Tilt the head back slightly to keep the airway open; set the top leg at right angles at hip and knee.',
      'Call 115. <b>Keep checking breathing</b>: if it stops being normal, roll them back and start CPR.'
    ],
    'recovery.trauma': 'Possible spinal injury (crash, fall from height): only roll them if needed to keep the airway open or if they vomit.',
    'more.settings': 'Settings', 'more.log': 'Rescue log', 'more.about': 'About',
    'settings.lang': 'Language', 'settings.rate': 'Compression rate: {rate} per minute',
    'settings.voice': 'Voice prompts', 'settings.vibrate': 'Vibrate with the beat (Android)', 'settings.sound': 'Beep',
    'log.title': 'RESCUE LOG (CPR Coach)',
    'log.started': 'CPR started at {time} - {patient}, {mode}.',
    'log.active': 'Total compression time: {time}.',
    'log.aed': 'AED arrived at {time}.',
    'log.shocks': 'Shocks given: {n} ({times}).',
    'log.swaps': 'Compressor swaps: {n}.',
    'log.stopped': 'Ended at {time}.',
    'log.generated': 'Times are from the rescuer\'s phone clock.',
    'log.empty': 'No log yet.',
    'log.share': 'Share', 'log.copy': 'Copy', 'log.copied': 'Copied', 'log.clear': 'Clear',
    'log.hint': 'Show this log to the paramedics when they arrive.',
    'about.text': 'CPR Coach is free, open source, works offline after the first visit and collects no data. Content follows American Heart Association (AHA 2020) and European Resuscitation Council (ERC 2021) guidance for lay rescuers.',
    'about.disclaimer': 'This app is an aid. It does not replace a first aid course or medical professionals. Take a hands-on CPR course.',
    'about.sources': 'Sources',
    'about.install': 'Add it to your home screen to open it fast and use it offline.',
    'install.button': 'Install app',
    'offline.ready': 'Ready to use offline'
  }
};

export const languages = Object.keys(strings);

/** Translator for one language; falls back to Vietnamese, then to the key itself. */
export function translator(lang) {
  const table = strings[lang] ?? strings.vi;
  return (key, vars = {}) => {
    const value = table[key] ?? strings.vi[key] ?? key;
    if (Array.isArray(value)) return value;
    return value.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
  };
}
