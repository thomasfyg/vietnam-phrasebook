/* The phrases. en = English, vi = Vietnamese shown to the other person.
   reply: how the other person can answer by tapping (see REPLIES in app.js): yn, price, time, where, howlong, food, type, dose
   slot:  something filled in by the user: count, text, time, price, pick (one or more from a list)
          In vi, {count} {time} {price} {pick} mark where it goes. A text slot is shown on its own line under the phrase.
   Words in brackets are the other region's word for the same thing: north and south differ. */
"use strict";
const LISTS = {
  foods: [
    ["peanuts", "đậu phộng (lạc)"], ["cashews, almonds, walnuts", "hạt điều, hạnh nhân, óc chó"], ["shrimp, dried or paste", "tôm, tôm khô, mắm tôm"], ["crab", "cua"], ["shellfish", "sò, ốc, hàu, nghêu (ngao)"], ["squid", "mực"], ["fish", "cá"], ["fish sauce", "nước mắm"],
    ["egg", "trứng"], ["milk, butter, cheese", "sữa bò, bơ, phô mai"], ["soy", "đậu nành (đậu tương)"], ["sesame", "mè (vừng)"], ["wheat flour", "bột mì (lúa mì)"], ["MSG", "bột ngọt (mì chính)"]
  ],
  avoid: [
    ["pork", "thịt heo (lợn)"], ["beef", "thịt bò"], ["chicken", "thịt gà"], ["dog meat", "thịt chó"], ["offal", "nội tạng"], ["blood", "tiết (huyết)"], ["seafood", "hải sản"], ["shrimp paste", "mắm tôm"], ["raw vegetables", "rau sống"], ["coriander", "rau mùi (ngò)"], ["onion", "hành"], ["chilli", "ớt"]
  ],
  meds: [["penicillin", "penicillin"], ["amoxicillin", "amoxicillin"], ["aspirin", "aspirin"], ["ibuprofen", "ibuprofen"], ["paracetamol", "paracetamol"], ["sulfa medicine", "thuốc nhóm sulfa"]],
  conditions: [["asthma", "hen suyễn"], ["diabetes", "tiểu đường"], ["high blood pressure", "cao huyết áp"], ["heart disease", "bệnh tim"], ["epilepsy", "động kinh"]],
  pharmacy: [["pain", "giảm đau"], ["fever", "hạ sốt"], ["cold and flu", "cảm cúm"], ["cough", "ho"], ["sore throat", "trị đau họng"], ["diarrhoea", "trị tiêu chảy"], ["stomach ache", "trị đau bụng"], ["allergy", "chống dị ứng"], ["motion sickness", "chống say xe"]],
  stolen: [["wallet", "ví (bóp)"], ["phone", "điện thoại"], ["passport", "hộ chiếu"], ["bag", "túi xách"], ["money", "tiền"], ["laptop", "máy tính xách tay"]],
  goods: [["sunscreen", "kem chống nắng"], ["mosquito repellent", "thuốc chống muỗi"], ["SIM cards", "thẻ SIM"], ["raincoats", "áo mưa"], ["umbrellas", "ô (dù)"], ["toothpaste", "kem đánh răng"], ["toothbrushes", "bàn chải đánh răng"], ["shampoo", "dầu gội"], ["pads", "băng vệ sinh"], ["toilet paper", "giấy vệ sinh"], ["batteries", "pin"], ["power adaptors", "ổ cắm chuyển đổi"]]
};

const CATEGORIES = [
  { id: "basics", name: "Basics", phrases: [
    { id: "hello", en: "Hello", vi: "Xin chào" },
    { id: "thanks", en: "Thank you", vi: "Cảm ơn" },
    { id: "sorry", en: "Sorry / excuse me", vi: "Xin lỗi" },
    { id: "yes", en: "Yes", vi: "Vâng (dạ)" },
    { id: "no-thanks", en: "No, thank you", vi: "Không, cảm ơn" },
    { id: "bye", en: "Goodbye", vi: "Tạm biệt" },
    { id: "english", en: "Do you speak English?", vi: "Anh/chị có nói tiếng Anh không?", reply: "yn" },
    { id: "anyone-english", en: "Does anyone here speak English?", vi: "Ở đây có ai nói tiếng Anh không?", reply: "yn" },
    { id: "no-vietnamese", en: "I don't speak Vietnamese", vi: "Tôi không biết nói tiếng Việt" },
    { id: "dont-understand", en: "I don't understand", vi: "Tôi không hiểu" },
    { id: "write-it", en: "Can you write it down?", vi: "Anh/chị viết ra giúp tôi được không?", reply: "type" },
    { id: "help-us", en: "Can you help us?", vi: "Anh/chị giúp chúng tôi được không?", reply: "yn" },
    { id: "toilet", en: "Where is the toilet?", vi: "Nhà vệ sinh ở đâu?", reply: "where" },
    { id: "wait", en: "Please wait a moment", vi: "Xin chờ một chút" },
    { id: "photo-us", en: "Can you take a photo of us?", vi: "Anh/chị chụp ảnh giúp chúng tôi được không?", reply: "yn" },
    { id: "photo-here", en: "Can I take a photo here?", vi: "Tôi chụp ảnh ở đây được không?", reply: "yn" },
    { id: "nice-to-meet", en: "Nice to meet you", vi: "Rất vui được gặp anh/chị" },
    { id: "new-year", en: "Happy New Year!", vi: "Chúc mừng năm mới!" }
  ]},
  { id: "food", name: "Food and drink", phrases: [
    { id: "table", en: "A table for two, please", vi: "Cho chúng tôi một bàn hai người", reply: "yn" },
    { id: "menu", en: "Can we see the menu?", vi: "Cho chúng tôi xem thực đơn" },
    { id: "english-menu", en: "Do you have an English menu?", vi: "Có thực đơn tiếng Anh không?", reply: "yn" },
    { id: "whats-good", en: "What's good here?", vi: "Ở đây có món gì ngon?" },
    { id: "this-dish", en: "This dish, please", vi: "Cho tôi {count} phần món này", slot: ["count"], start: 1 },
    { id: "beer", en: "Bottles of beer, please", vi: "Cho tôi {count} chai bia", slot: ["count"] },
    { id: "water", en: "Bottles of water, please", vi: "Cho tôi {count} chai nước suối", slot: ["count"] },
    { id: "milk-coffee", en: "Iced milk coffee, please", vi: "Cho tôi {count} ly (cốc) cà phê sữa đá", slot: ["count"] },
    { id: "black-coffee", en: "Iced black coffee, please", vi: "Cho tôi {count} ly (cốc) cà phê đen đá", slot: ["count"] },
    { id: "iced-tea", en: "Iced tea, please", vi: "Cho tôi {count} ly (cốc) trà đá", slot: ["count"] },
    { id: "no-ice", en: "No ice", vi: "Không đá" },
    { id: "less-sugar", en: "Less sugar", vi: "Ít đường" },
    { id: "no-sugar", en: "No sugar", vi: "Không đường" },
    { id: "is-spicy", en: "Is this spicy?", vi: "Món này có cay không?", reply: "yn" },
    { id: "not-spicy", en: "Not spicy, please", vi: "Làm không cay giúp tôi" },
    { id: "bit-spicy", en: "Just a little spicy", vi: "Ít cay thôi" },
    { id: "no-coriander", en: "No coriander, please", vi: "Đừng cho rau mùi (ngò) giúp tôi" },
    { id: "whats-in-it", en: "What's in this dish?", vi: "Món này có những gì?", reply: "food" },
    { id: "has-meat", en: "Is there meat in this?", vi: "Món này có thịt không?", reply: "yn" },
    { id: "vegetarian", en: "I'm vegetarian", vi: "Tôi ăn chay" },
    { id: "dont-eat", en: "I don't eat…", vi: "Tôi không ăn {pick}", slot: ["pick"], list: "avoid", many: true },
    { id: "food-allergy", en: "I'm allergic to this food…", vi: "Tôi bị dị ứng với {pick}", slot: ["pick"], list: "foods", many: true },
    { id: "contains", en: "Does this contain…", vi: "Món này có {pick} không?", slot: ["pick"], list: "foods", reply: "yn" },
    { id: "tiny-amount", en: "Even a tiny amount could be deadly for me", vi: "Chỉ một lượng rất nhỏ cũng có thể nguy hiểm đến tính mạng của tôi" },
    { id: "unsure-tell-me", en: "If you're not sure, please tell me", vi: "Nếu anh/chị không chắc chắn, xin nói cho tôi biết" },
    { id: "drinkable", en: "Is this water OK to drink?", vi: "Nước này uống được không?", reply: "yn" },
    { id: "delicious", en: "Delicious!", vi: "Ngon quá!" },
    { id: "takeaway", en: "To take away, please", vi: "Cho tôi mang về" },
    { id: "bill", en: "The bill, please", vi: "Tính tiền giúp tôi", reply: "price" },
    { id: "bill-wrong", en: "I think the bill is wrong", vi: "Hình như hóa đơn tính nhầm. Anh/chị tính lại giúp tôi nhé" },
    { id: "cheers", en: "Cheers! (1, 2, 3…)", vi: "Một, hai, ba, dô!" }
  ]},
  { id: "rides", name: "Taxi and rides", phrases: [
    { id: "to-address", en: "Please take us to this address", vi: "Làm ơn đưa chúng tôi đến địa chỉ này", slot: ["text"], hint: "Address", reply: "yn" },
    { id: "ride-price", en: "How much to go there?", vi: "Đi đến đó hết bao nhiêu tiền?", reply: "price" },
    { id: "meter", en: "Please turn on the meter", vi: "Làm ơn bật đồng hồ tính tiền" },
    { id: "how-long", en: "How long will it take?", vi: "Đi mất bao lâu?", reply: "howlong" },
    { id: "to-airport", en: "To the airport, please", vi: "Làm ơn đưa chúng tôi đến sân bay" },
    { id: "to-station", en: "To the train station, please", vi: "Làm ơn đưa chúng tôi đến ga tàu (ga xe lửa)" },
    { id: "to-bus", en: "To the bus station, please", vi: "Làm ơn đưa chúng tôi đến bến xe" },
    { id: "stop-here", en: "Please stop here", vi: "Làm ơn dừng ở đây" },
    { id: "slow-down", en: "Please slow down", vi: "Làm ơn đi chậm lại" },
    { id: "carsick", en: "I feel carsick, please stop", vi: "Tôi bị say xe, làm ơn dừng lại" },
    { id: "ac-on", en: "Please turn on the air con", vi: "Làm ơn bật máy lạnh (điều hòa)" },
    { id: "wait-here", en: "Can you wait for us here?", vi: "Anh/chị chờ chúng tôi ở đây được không?", reply: "yn" },
    { id: "pick-up", en: "Can you pick us up here at…", vi: "Anh/chị đón chúng tôi ở đây lúc {time} được không?", slot: ["time"], reply: "yn" },
    { id: "paid-app", en: "I already paid in the app", vi: "Tôi đã trả tiền qua ứng dụng rồi" },
    { id: "my-change", en: "My change, please", vi: "Anh/chị cho tôi xin lại tiền thừa (tiền thối)" },
    { id: "keep-change", en: "Keep the change", vi: "Anh/chị cứ giữ tiền thừa (tiền thối) nhé" },
    { id: "rent-motorbike", en: "We want to rent a motorbike", vi: "Chúng tôi muốn thuê xe máy", reply: "yn" },
    { id: "rent-bikes", en: "We want to rent bicycles", vi: "Chúng tôi muốn thuê xe đạp", reply: "yn" },
    { id: "rent-day", en: "How much for one day?", vi: "Thuê một ngày bao nhiêu tiền?", reply: "price" },
    { id: "helmets", en: "Two helmets, please", vi: "Cho chúng tôi hai mũ bảo hiểm (nón bảo hiểm)" },
    { id: "fill-up", en: "Fill it up, please", vi: "Đổ đầy bình xăng giúp tôi" }
  ]},
  { id: "around", name: "Getting around", phrases: [
    { id: "where-place", en: "Where is this place?", vi: "Chỗ này ở đâu?", slot: ["text"], hint: "Place or address", reply: "where" },
    { id: "lost", en: "We're lost", vi: "Chúng tôi bị lạc đường" },
    { id: "on-map", en: "Can you show me on the map?", vi: "Anh/chị chỉ trên bản đồ giúp tôi được không?" },
    { id: "walk-there", en: "Can we walk there?", vi: "Đi bộ đến đó được không?", reply: "yn" },
    { id: "atm", en: "Where is the nearest ATM?", vi: "Máy rút tiền (ATM) gần nhất ở đâu?", reply: "where" },
    { id: "pharmacy", en: "Where is the nearest pharmacy?", vi: "Nhà thuốc gần nhất ở đâu?", reply: "where" },
    { id: "shop", en: "Where is the nearest convenience store?", vi: "Cửa hàng tiện lợi gần nhất ở đâu?", reply: "where" },
    { id: "market", en: "Where is the market?", vi: "Chợ ở đâu?", reply: "where" },
    { id: "tickets", en: "Tickets to…", vi: "Cho tôi {count} vé đi đến:", slot: ["count", "text"], hint: "Town or station", reply: "price" },
    { id: "goes-to", en: "Does this bus or train go to…", vi: "Xe/tàu này có đi đến chỗ này không?", slot: ["text"], hint: "Town or station", reply: "yn" },
    { id: "leaves", en: "What time does it leave?", vi: "Mấy giờ xe/tàu chạy?", reply: "time" },
    { id: "arrives", en: "What time does it arrive?", vi: "Mấy giờ đến nơi?", reply: "time" },
    { id: "get-on", en: "Where do we get on?", vi: "Chúng tôi lên xe ở đâu?", reply: "where" },
    { id: "tell-us-off", en: "Please tell us when we get to…", vi: "Khi đến chỗ này, làm ơn báo để chúng tôi xuống", slot: ["text"], hint: "Stop or town" },
    { id: "seat-free", en: "Is this seat free?", vi: "Ghế này còn trống không?", reply: "yn" },
    { id: "entry-price", en: "How much is the entry ticket?", vi: "Vé vào cửa bao nhiêu tiền?", reply: "price" },
    { id: "opens", en: "What time does it open?", vi: "Mấy giờ mở cửa?", reply: "time" },
    { id: "closes", en: "What time does it close?", vi: "Mấy giờ đóng cửa?", reply: "time" }
  ]},
  { id: "shopping", name: "Prices and shopping", phrases: [
    { id: "how-much", en: "How much is this?", vi: "Cái này bao nhiêu tiền?", reply: "price" },
    { id: "too-dear", en: "That's too expensive", vi: "Đắt quá (mắc quá)" },
    { id: "lower", en: "Can you lower the price a little?", vi: "Anh/chị bớt một chút được không?", reply: "yn" },
    { id: "offer", en: "Would you take…", vi: "{price} được không?", slot: ["price"], reply: "yn" },
    { id: "just-looking", en: "We're just looking", vi: "Chúng tôi chỉ xem thôi" },
    { id: "take-it", en: "I'll take this one", vi: "Tôi lấy cái này" },
    { id: "bigger", en: "Do you have a bigger size?", vi: "Có cỡ lớn hơn không?", reply: "yn" },
    { id: "smaller", en: "Do you have a smaller size?", vi: "Có cỡ nhỏ hơn không?", reply: "yn" },
    { id: "try-on", en: "Can I try it on?", vi: "Tôi mặc thử được không?", reply: "yn" },
    { id: "sell", en: "Do you sell…", vi: "Ở đây có bán {pick} không?", slot: ["pick"], list: "goods", reply: "yn" },
    { id: "cards", en: "Do you take cards?", vi: "Ở đây có nhận thẻ không?", reply: "yn" },
    { id: "small-notes", en: "Can you change this for smaller notes?", vi: "Anh/chị đổi tiền lẻ giúp tôi được không?", reply: "yn" },
    { id: "i-gave", en: "I gave you…", vi: "Lúc nãy tôi đưa anh/chị {price} rồi ạ", slot: ["price"] },
    { id: "receipt", en: "Can I have a receipt?", vi: "Cho tôi xin hóa đơn" },
    { id: "dont-want", en: "I don't want it, thank you", vi: "Tôi không mua, cảm ơn" }
  ]},
  { id: "hotel", name: "Hotel", phrases: [
    { id: "have-booking", en: "We have a booking", vi: "Chúng tôi đã đặt phòng" },
    { id: "check-in", en: "We'd like to check in", vi: "Chúng tôi muốn nhận phòng" },
    { id: "room-tonight", en: "Do you have a room for two tonight?", vi: "Tối nay còn phòng cho hai người không?", reply: "yn" },
    { id: "per-night", en: "How much for one night?", vi: "Một đêm bao nhiêu tiền?", reply: "price" },
    { id: "see-room", en: "Can we see the room first?", vi: "Chúng tôi xem phòng trước được không?", reply: "yn" },
    { id: "wifi-password", en: "What's the wifi password?", vi: "Mật khẩu Wi-Fi là gì?", reply: "type" },
    { id: "wifi-broken", en: "The wifi isn't working", vi: "Wi-Fi không hoạt động" },
    { id: "wifi-slow", en: "The wifi is very slow", vi: "Wi-Fi rất chậm" },
    { id: "ac-broken", en: "The air con isn't working", vi: "Máy lạnh (điều hòa) không chạy" },
    { id: "no-hot-water", en: "There's no hot water", vi: "Không có nước nóng" },
    { id: "no-power", en: "There's no power in our room", vi: "Phòng chúng tôi bị mất điện" },
    { id: "towels", en: "More towels, please", vi: "Cho chúng tôi xin thêm khăn tắm" },
    { id: "blanket", en: "Another blanket, please", vi: "Cho chúng tôi xin thêm chăn (mền)" },
    { id: "loo-paper", en: "More toilet paper, please", vi: "Cho chúng tôi xin thêm giấy vệ sinh" },
    { id: "clean-room", en: "Please clean our room", vi: "Làm ơn dọn phòng giúp chúng tôi" },
    { id: "noisy", en: "The room is too noisy. Can we change?", vi: "Phòng ồn quá. Chúng tôi đổi phòng được không?", reply: "yn" },
    { id: "laundry", en: "Do you do laundry?", vi: "Ở đây có dịch vụ giặt đồ không?", reply: "yn" },
    { id: "when-ready", en: "When will it be ready?", vi: "Khi nào thì xong?", reply: "time" },
    { id: "breakfast-incl", en: "Is breakfast included?", vi: "Giá phòng có bao gồm bữa sáng không?", reply: "yn" },
    { id: "breakfast-time", en: "What time does breakfast start?", vi: "Bữa sáng phục vụ từ mấy giờ?", reply: "time" },
    { id: "more-nights", en: "We'd like to stay more nights", vi: "Chúng tôi muốn ở thêm {count} đêm", slot: ["count"], start: 1, reply: "yn" },
    { id: "checkout-time", en: "What time is checkout?", vi: "Mấy giờ phải trả phòng?", reply: "time" },
    { id: "late-checkout", en: "Can we check out late?", vi: "Chúng tôi trả phòng muộn (trễ) được không?", reply: "yn" },
    { id: "check-out", en: "We'd like to check out", vi: "Chúng tôi muốn trả phòng" },
    { id: "bags", en: "Can we leave our bags here?", vi: "Chúng tôi gửi hành lý ở đây được không?", reply: "yn" },
    { id: "call-taxi", en: "Can you call us a taxi?", vi: "Anh/chị gọi taxi giúp chúng tôi được không?", reply: "yn" },
    { id: "lost-key", en: "I lost the room key", vi: "Tôi làm mất chìa khóa phòng" }
  ]},
  { id: "health", name: "Health", phrases: [
    { id: "need-doctor", en: "I need to see a doctor", vi: "Tôi cần gặp bác sĩ" },
    { id: "hospital", en: "Where is the nearest hospital?", vi: "Bệnh viện gần nhất ở đâu?", reply: "where" },
    { id: "english-doctor", en: "Is there a doctor who speaks English?", vi: "Ở đây có bác sĩ nào nói tiếng Anh không?", reply: "yn" },
    { id: "hurts-here", en: "It hurts here (point)", vi: "Tôi bị đau ở đây" },
    { id: "days-now", en: "It's been this many days", vi: "Tôi bị như vậy {count} ngày rồi", slot: ["count"] },
    { id: "stomach", en: "I have a stomach ache", vi: "Tôi bị đau bụng" },
    { id: "diarrhoea", en: "I have diarrhoea", vi: "Tôi bị tiêu chảy" },
    { id: "vomiting", en: "I've been vomiting", vi: "Tôi bị nôn (ói)" },
    { id: "food-poisoning", en: "Maybe it's food poisoning", vi: "Có lẽ tôi bị ngộ độc thức ăn" },
    { id: "fever", en: "I have a fever", vi: "Tôi bị sốt" },
    { id: "headache", en: "I have a headache", vi: "Tôi bị đau đầu" },
    { id: "dizzy", en: "I feel dizzy", vi: "Tôi bị chóng mặt" },
    { id: "throat", en: "I have a sore throat", vi: "Tôi bị đau họng" },
    { id: "cough", en: "I have a cough", vi: "Tôi bị ho" },
    { id: "rash", en: "I have a rash", vi: "Tôi bị phát ban" },
    { id: "tooth", en: "I have a toothache", vi: "Tôi bị đau răng" },
    { id: "insect", en: "An insect bit or stung me", vi: "Tôi bị côn trùng cắn (đốt)" },
    { id: "dog-bite", en: "A dog bit me", vi: "Tôi bị chó cắn" },
    { id: "monkey-bite", en: "A monkey bit me", vi: "Tôi bị khỉ cắn" },
    { id: "sprain", en: "I have a sprain", vi: "Tôi bị bong gân" },
    { id: "need-medicine", en: "I need medicine for…", vi: "Tôi cần mua thuốc {pick}", slot: ["pick"], list: "pharmacy", many: true },
    { id: "rehydration", en: "I need rehydration salts", vi: "Tôi cần mua Oresol (bột bù nước)" },
    { id: "how-often", en: "How do I take this medicine?", vi: "Thuốc này uống như thế nào?", reply: "dose" },
    { id: "med-allergy", en: "I'm allergic to this medicine…", vi: "Tôi bị dị ứng với {pick}", slot: ["pick"], list: "meds", many: true },
    { id: "condition", en: "I have…", vi: "Tôi bị {pick}", slot: ["pick"], list: "conditions", many: true },
    { id: "daily-medicine", en: "I take this medicine every day (show it)", vi: "Tôi uống thuốc này hằng ngày" },
    { id: "pregnant", en: "I'm pregnant", vi: "Tôi đang mang thai" },
    { id: "insurance", en: "I have travel insurance", vi: "Tôi có bảo hiểm du lịch" },
    { id: "insurance-papers", en: "I need a receipt and medical report in English", vi: "Tôi cần hóa đơn và báo cáo y tế bằng tiếng Anh" },
    { id: "pay-doctor", en: "How much do I have to pay?", vi: "Tôi phải trả bao nhiêu tiền?", reply: "price" }
  ]},
  { id: "emergency", name: "Emergency", phrases: [
    { id: "help", en: "Help!", vi: "Cứu tôi với!" },
    { id: "ambulance", en: "Please call an ambulance!", vi: "Làm ơn gọi xe cấp cứu giúp tôi! Số 115 hoặc 113" },
    { id: "hospital-now", en: "Take us to the hospital now!", vi: "Làm ơn đưa chúng tôi đến bệnh viện ngay!" },
    { id: "police", en: "Please call the police!", vi: "Làm ơn gọi công an giúp tôi! Số 113" },
    { id: "fire", en: "Fire! Call the fire service!", vi: "Cháy! Làm ơn gọi cứu hỏa! Số 114" },
    { id: "partner-help", en: "The person with me needs emergency help!", vi: "Người đi cùng tôi cần cấp cứu!" },
    { id: "cant-breathe", en: "I can't breathe!", vi: "Tôi không thở được!" },
    { id: "chest-pain", en: "I have chest pain", vi: "Tôi bị đau ngực" },
    { id: "allergic-reaction", en: "I'm having a severe allergic reaction", vi: "Tôi đang bị phản ứng dị ứng trầm trọng! Làm ơn gọi cấp cứu!" },
    { id: "unconscious", en: "This person is unconscious!", vi: "Người này bất tỉnh!" },
    { id: "bleeding", en: "This person is bleeding a lot!", vi: "Người này đang chảy nhiều máu!" },
    { id: "accident", en: "Someone has been in an accident!", vi: "Có người bị tai nạn!" },
    { id: "bike-fall", en: "I fell off a motorbike", vi: "Tôi bị ngã xe máy (té xe)" },
    { id: "broken-bone", en: "I may have a broken bone", vi: "Có thể tôi bị gãy xương" },
    { id: "where-are-we", en: "What address is this?", vi: "Địa chỉ ở đây là gì?", reply: "type" },
    { id: "stolen", en: "Someone stole my…", vi: "Tôi bị mất cắp {pick}", slot: ["pick"], list: "stolen", many: true },
    { id: "lost-passport", en: "I lost my passport", vi: "Tôi bị mất hộ chiếu" },
    { id: "police-report", en: "I need a police report for insurance", vi: "Tôi cần giấy xác nhận trình báo của công an để yêu cầu bảo hiểm bồi thường" },
    { id: "embassy", en: "I need to contact my embassy", vi: "Tôi cần liên hệ với đại sứ quán của tôi" },
    { id: "borrow-phone", en: "Can I use your phone?", vi: "Tôi dùng nhờ điện thoại của anh/chị được không?", reply: "yn" },
    { id: "leave-alone", en: "Leave me alone!", vi: "Đừng làm phiền tôi!" }
  ]}
];

/* Vietnamese to English: words on signs and menus. [Vietnamese, English] */
const READ = [
  { name: "Signs", words: [
    ["Mở cửa", "Open"], ["Đóng cửa", "Closed"], ["Lối vào", "Entrance"], ["Lối ra", "Exit"], ["Đẩy", "Push"], ["Kéo", "Pull"],
    ["Nhà vệ sinh", "Toilet"], ["Nam", "Men"], ["Nữ", "Women"], ["Cấm", "Not allowed"], ["Cấm vào", "No entry"], ["Cấm hút thuốc", "No smoking"], ["Cấm chụp ảnh", "No photos"], ["Cấm bơi", "No swimming"],
    ["Nguy hiểm", "Danger"], ["Cẩn thận", "Be careful"], ["Miễn phí", "Free of charge"], ["Quầy vé", "Ticket counter"], ["Thang máy", "Lift"], ["Gửi xe", "Parking (also: giữ xe)"], ["Hết phòng", "No rooms left"], ["Cho thuê", "For rent"],
    ["Nhà thuốc", "Pharmacy (also: hiệu thuốc)"], ["Bệnh viện", "Hospital"], ["Cấp cứu", "Emergency department"], ["Công an", "Police"], ["Ga", "Train station"], ["Bến xe", "Bus station"], ["Sân bay", "Airport"], ["Chợ", "Market"]
  ]},
  { name: "Meat, fish and more", words: [
    ["Bò", "Beef"], ["Gà", "Chicken"], ["Heo / lợn", "Pork"], ["Vịt", "Duck"], ["Cá", "Fish"], ["Tôm", "Shrimp"], ["Mực", "Squid"], ["Cua", "Crab"], ["Ốc", "Snails"], ["Hải sản", "Seafood"], ["Trứng", "Egg"],
    ["Đậu phụ / đậu hũ", "Tofu"], ["Nấm", "Mushrooms"], ["Rau", "Vegetables"], ["Đậu phộng / lạc", "Peanuts"], ["Chay", "Vegetarian"], ["Lòng", "Offal"], ["Tiết / huyết", "Blood"], ["Thịt chó", "Dog meat"], ["Thịt dê", "Goat"]
  ]},
  { name: "Dishes", words: [
    ["Phở", "Noodle soup, flat rice noodles"], ["Bún", "Thin round rice noodles"], ["Mì", "Wheat noodles"], ["Miến", "Glass noodles"], ["Cơm", "Rice"], ["Cơm tấm", "Broken rice, often with grilled pork"], ["Cháo", "Rice porridge"], ["Xôi", "Sticky rice"], ["Bánh mì", "Bread or filled baguette"],
    ["Bún chả", "Grilled pork with noodles"], ["Bún bò Huế", "Spicy beef noodle soup"], ["Bánh xèo", "Crispy filled pancake"], ["Bánh cuốn", "Steamed rice rolls"], ["Gỏi cuốn", "Fresh rolls"], ["Nem rán / chả giò", "Fried spring rolls"], ["Lẩu", "Hotpot"], ["Canh", "Clear soup"], ["Gỏi / nộm", "Salad"]
  ]},
  { name: "How it's cooked", words: [
    ["Nướng", "Grilled"], ["Xào", "Stir-fried"], ["Chiên / rán", "Fried"], ["Luộc", "Boiled"], ["Hấp", "Steamed"], ["Kho", "Braised, salty-sweet"], ["Quay", "Roasted"], ["Sống", "Raw"], ["Cay", "Spicy"], ["Chua", "Sour"], ["Ngọt", "Sweet"], ["Mặn", "Salty"]
  ]},
  { name: "Drinks", words: [
    ["Cà phê sữa đá", "Iced coffee with condensed milk"], ["Cà phê đen", "Black coffee"], ["Trà đá", "Iced tea"], ["Nước suối", "Bottled water"], ["Nước cam", "Orange juice"], ["Nước ép", "Fresh juice"], ["Sinh tố", "Smoothie"], ["Nước mía", "Sugar cane juice"], ["Nước dừa", "Coconut water"], ["Sữa", "Milk"], ["Bia hơi", "Fresh draught beer"], ["Bia", "Beer"], ["Rượu", "Spirits or rice wine"], ["Rượu vang", "Wine"], ["Đá", "Ice"], ["Nóng", "Hot"]
  ]},
  { name: "On the bill", words: [
    ["Thực đơn", "Menu"], ["Món khai vị", "Starters"], ["Món chính", "Main courses"], ["Đồ uống", "Drinks"], ["Phần / suất", "Portion"], ["Tô / bát", "Bowl"], ["Ly / cốc", "Glass"], ["Chai", "Bottle"], ["Lon", "Can"], ["Hóa đơn", "Bill or receipt"], ["Tổng cộng", "Total"], ["Tiền mặt", "Cash"], ["Thẻ", "Card"], ["Phí phục vụ", "Service charge"], ["Khăn lạnh", "Wet towel, usually charged"]
  ]}
];
if (typeof module !== "undefined") module.exports = { LISTS, CATEGORIES, READ };
