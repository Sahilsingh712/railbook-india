
const ALL = ["SL", "3E", "3A", "2A"];
const AC_ONLY = ["3A", "2A", "1A"];
const CHAIR = ["CC", "EC"];
const STATIONS = [
  { code: "BRC", name: "Vadodara Jn", city: "Vadodara", popular: true },
  { code: "NDLS", name: "New Delhi", city: "Delhi", popular: true },
  { code: "NZM", name: "Hazrat Nizamuddin", city: "Delhi", popular: true },
  { code: "MTJ", name: "Mathura Jn", city: "Mathura", popular: true },
  { code: "KOTA", name: "Kota Jn", city: "Kota", popular: true },
  { code: "PNBE", name: "Patna Jn", city: "Patna", popular: true },
  { code: "MMCT", name: "Mumbai Central", city: "Mumbai", popular: true },
  { code: "ADI", name: "Ahmedabad Jn", city: "Ahmedabad", popular: true },
  { code: "JP", name: "Jaipur Jn", city: "Jaipur", popular: true },
  { code: "LKO", name: "Lucknow Jn", city: "Lucknow", popular: true },
  { code: "CYI", name: "Chhayapuri", city: "Vadodara" },
  { code: "ANND", name: "Anand Jn", city: "Anand" },
  { code: "BH", name: "Bharuch Jn", city: "Bharuch" },
  { code: "ST", name: "Surat", city: "Surat" },
  { code: "VAPI", name: "Vapi", city: "Vapi" },
  { code: "BVI", name: "Borivali", city: "Mumbai" },
  { code: "DDR", name: "Dadar", city: "Mumbai" },
  { code: "CSMT", name: "Mumbai CSMT", city: "Mumbai" },
  { code: "LTT", name: "Mumbai LTT", city: "Mumbai" },
  { code: "TNA", name: "Thane", city: "Thane" },
  { code: "KYN", name: "Kalyan Jn", city: "Kalyan" },
  { code: "NK", name: "Nashik Road", city: "Nashik" },
  { code: "BSL", name: "Bhusaval Jn", city: "Bhusaval" },
  { code: "ET", name: "Itarsi Jn", city: "Itarsi" },
  { code: "JBP", name: "Jabalpur", city: "Jabalpur" },
  { code: "PRYJ", name: "Prayagraj Jn", city: "Prayagraj" },
  { code: "CNB", name: "Kanpur Central", city: "Kanpur" },
  { code: "DDU", name: "Pt. DD Upadhyaya Jn", city: "Mughalsarai" },
  { code: "BSB", name: "Varanasi Jn", city: "Varanasi" },
  { code: "GDA", name: "Godhra Jn", city: "Godhra" },
  { code: "RTM", name: "Ratlam Jn", city: "Ratlam" },
  { code: "NAD", name: "Nagda Jn", city: "Nagda" },
  { code: "SWM", name: "Sawai Madhopur", city: "Sawai Madhopur" },
  { code: "AGC", name: "Agra Cantt", city: "Agra" },
  { code: "JHS", name: "Jhansi Jn", city: "Jhansi" },
  { code: "GWL", name: "Gwalior", city: "Gwalior" },
  { code: "ABR", name: "Abu Road", city: "Abu Road" },
  { code: "UJN", name: "Ujjain Jn", city: "Ujjain" },
  { code: "INDB", name: "Indore Jn", city: "Indore" },
  { code: "BPL", name: "Bhopal Jn", city: "Bhopal" },
  { code: "NGP", name: "Nagpur", city: "Nagpur" },
  { code: "HWH", name: "Howrah Jn", city: "Kolkata" },
  { code: "PUNE", name: "Pune Jn", city: "Pune" },
  { code: "SBC", name: "Bengaluru City", city: "Bengaluru" },
  { code: "MAS", name: "Chennai Central", city: "Chennai" },
];
const TRAINS = [
  {
    no: "12925", name: "Paschim Express", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["MMCT", "11:25", 0, 0], ["BVI", "11:57", 0, 29], ["VAPI", "13:55", 0, 172], ["ST", "15:05", 0, 263], ["BH", "16:20", 0, 323], ["BRC", "17:50", 0, 392], ["GDA", "19:05", 0, 465], ["RTM", "22:40", 0, 656], ["KOTA", "01:35", 1, 904], ["SWM", "03:20", 1, 1012], ["MTJ", "07:05", 1, 1245], ["NDLS", "10:40", 1, 1386]],
  },
  {
    no: "12926", name: "Paschim Express", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["NDLS", "16:35", 0, 0], ["MTJ", "19:05", 0, 141], ["SWM", "22:05", 0, 374], ["KOTA", "23:40", 0, 482], ["RTM", "02:25", 1, 730], ["GDA", "05:50", 1, 921], ["BRC", "08:17", 1, 994], ["ST", "10:45", 1, 1123], ["BVI", "13:45", 1, 1357], ["MMCT", "14:35", 1, 1386]],
  },
  {
    no: "12903", name: "Golden Temple Mail", type: "Mail Express", classes: ALL, fareFactor: 1,
    stops: [["MMCT", "18:35", 0, 0], ["BVI", "19:05", 0, 29], ["ST", "21:20", 0, 263], ["BRC", "23:44", 0, 392], ["RTM", "03:10", 1, 656], ["KOTA", "05:55", 1, 904], ["SWM", "07:35", 1, 1012], ["MTJ", "11:15", 1, 1245], ["NZM", "13:50", 1, 1379]],
  },
  {
    no: "12471", name: "Swaraj Express", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["MMCT", "10:55", 0, 0], ["ST", "14:10", 0, 263], ["BRC", "16:06", 0, 392], ["RTM", "19:35", 0, 656], ["KOTA", "22:05", 0, 904], ["MTJ", "02:10", 1, 1245], ["NDLS", "05:25", 1, 1386]],
  },
  {
    no: "12953", name: "August Kranti Rajdhani", type: "Rajdhani", classes: AC_ONLY, fareFactor: 1.35,
    stops: [["MMCT", "17:40", 0, 0], ["BVI", "18:10", 0, 29], ["ST", "20:25", 0, 263], ["BRC", "21:54", 0, 392], ["RTM", "01:15", 1, 656], ["KOTA", "03:40", 1, 904], ["MTJ", "07:05", 1, 1245], ["NZM", "09:43", 1, 1379]],
  },
  {
    no: "12951", name: "Mumbai Rajdhani Express", type: "Rajdhani", classes: AC_ONLY, fareFactor: 1.35,
    stops: [["MMCT", "17:00", 0, 0], ["BVI", "17:30", 0, 29], ["ST", "19:45", 0, 263], ["BRC", "21:10", 0, 392], ["RTM", "00:35", 1, 656], ["KOTA", "03:00", 1, 904], ["NDLS", "08:32", 1, 1386]],
  },
  {
    no: "19019", name: "Dehradun Express", type: "Mail Express", classes: ALL, fareFactor: 0.95,
    stops: [["MMCT", "00:10", 0, 0], ["ST", "03:35", 0, 263], ["BRC", "06:43", 0, 392], ["GDA", "08:10", 0, 465], ["RTM", "11:55", 0, 656], ["NAD", "13:20", 0, 697], ["KOTA", "16:40", 0, 904], ["SWM", "18:30", 0, 1012], ["MTJ", "22:45", 0, 1245], ["NZM", "02:35", 1, 1379]],
  },
  {
    no: "19020", name: "Dehradun Express", type: "Mail Express", classes: ALL, fareFactor: 0.95,
    stops: [["NZM", "17:35", 0, 0], ["MTJ", "21:15", 0, 134], ["SWM", "00:55", 1, 367], ["KOTA", "02:10", 1, 475], ["RTM", "05:05", 1, 723], ["GDA", "08:15", 1, 914], ["BRC", "09:35", 1, 987], ["ST", "12:10", 1, 1116], ["BVI", "15:45", 1, 1350], ["MMCT", "16:45", 1, 1379]],
  },
  {
    no: "22653", name: "Thiruvananthapuram–NZM SF Express", type: "Superfast", classes: ALL, fareFactor: 1.08,
    stops: [["ST", "06:55", 0, 0], ["BH", "08:00", 0, 60], ["BRC", "09:20", 0, 129], ["RTM", "12:45", 0, 393], ["KOTA", "15:10", 0, 641], ["MTJ", "19:20", 0, 982], ["NZM", "22:40", 0, 1116]],
  },
  {
    no: "22656", name: "NZM–Thiruvananthapuram SF Express", type: "Superfast", classes: ALL, fareFactor: 1.08,
    stops: [["NZM", "03:55", 0, 0], ["MTJ", "06:35", 0, 134], ["SWM", "09:00", 0, 367], ["KOTA", "10:05", 0, 475], ["RTM", "12:35", 0, 723], ["GDA", "16:05", 0, 914], ["BRC", "18:10", 0, 987], ["ST", "20:45", 0, 1116], ["BVI", "23:20", 0, 1350], ["MMCT", "23:55", 0, 1379]],
  },
  {
    no: "20946", name: "Ekta Nagar–Hazrat Nizamuddin SF", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["NZM", "15:20", 0, 0], ["MTJ", "17:40", 0, 134], ["SWM", "20:15", 0, 367], ["KOTA", "21:50", 0, 475], ["RTM", "00:25", 1, 723], ["GDA", "03:55", 1, 914], ["BRC", "05:20", 1, 987], ["ANND", "06:15", 1, 1023], ["ADI", "07:40", 1, 1087]],
  },
  {
    no: "12956", name: "Jaipur–Mumbai Central SF", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["JP", "13:55", 0, 0], ["SWM", "15:50", 0, 132], ["KOTA", "17:20", 0, 240], ["RTM", "19:55", 0, 488], ["GDA", "23:05", 0, 679], ["BRC", "00:56", 1, 752], ["ST", "03:25", 1, 881], ["BVI", "06:20", 1, 1115], ["MMCT", "07:05", 1, 1144]],
  },
  {
    no: "12955", name: "Mumbai Central–Jaipur SF", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["MMCT", "18:50", 0, 0], ["BVI", "19:20", 0, 29], ["ST", "21:35", 0, 263], ["BRC", "23:55", 0, 392], ["RTM", "03:20", 1, 656], ["KOTA", "05:50", 1, 904], ["SWM", "07:25", 1, 1012], ["JP", "09:40", 1, 1144]],
  },
  {
    no: "12910", name: "Garib Rath Express", type: "Garib Rath", classes: ["3E"], fareFactor: 0.9,
    stops: [["NZM", "15:35", 0, 0], ["MTJ", "17:45", 0, 134], ["SWM", "19:55", 0, 367], ["KOTA", "21:20", 0, 475], ["RTM", "23:55", 0, 723], ["BRC", "03:55", 1, 987], ["ST", "06:20", 1, 1116], ["BVI", "09:15", 1, 1350], ["MMCT", "10:00", 1, 1379]],
  },
  {
    no: "12473", name: "Sarvodaya Express", type: "Superfast", classes: ALL, fareFactor: 1.02,
    stops: [["ADI", "13:55", 0, 0], ["ANND", "15:05", 0, 64], ["CYI", "16:27", 0, 96], ["BRC", "16:45", 0, 100], ["RTM", "20:10", 0, 364], ["KOTA", "22:40", 0, 612], ["MTJ", "02:15", 1, 953], ["NDLS", "05:25", 1, 1094]],
  },
  {
    no: "12915", name: "Ashram Express", type: "Superfast", classes: ALL, fareFactor: 1.02,
    stops: [["ADI", "19:25", 0, 0], ["ABR", "23:40", 0, 186], ["JP", "04:35", 1, 529], ["NDLS", "10:15", 1, 835]],
  },
  {
    no: "12309", name: "Rajdhani Express", type: "Rajdhani", classes: AC_ONLY, fareFactor: 1.35,
    stops: [["PNBE", "19:10", 0, 0], ["DDU", "22:35", 0, 215], ["CNB", "02:10", 1, 561], ["NDLS", "07:35", 1, 1001]],
  },
  {
    no: "12310", name: "Rajdhani Express", type: "Rajdhani", classes: AC_ONLY, fareFactor: 1.35,
    stops: [["NDLS", "17:10", 0, 0], ["CNB", "22:05", 0, 440], ["DDU", "02:35", 1, 786], ["PNBE", "06:20", 1, 1001]],
  },
  {
    no: "12393", name: "Sampoorna Kranti Express", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["PNBE", "17:45", 0, 0], ["DDU", "21:20", 0, 215], ["PRYJ", "00:40", 1, 366], ["CNB", "03:05", 1, 561], ["NDLS", "08:50", 1, 1001]],
  },
  {
    no: "12394", name: "Sampoorna Kranti Express", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["NDLS", "17:25", 0, 0], ["CNB", "22:40", 0, 440], ["PRYJ", "01:15", 1, 635], ["DDU", "04:45", 1, 786], ["PNBE", "08:35", 1, 1001]],
  },
  {
    no: "13202", name: "Mumbai LTT–Patna Express", type: "Mail Express", classes: ALL, fareFactor: 0.98,
    stops: [["LTT", "12:15", 0, 0], ["KYN", "13:05", 0, 38], ["NK", "16:35", 0, 188], ["BSL", "20:05", 0, 445], ["ET", "00:30", 1, 746], ["JBP", "04:15", 1, 991], ["PRYJ", "10:40", 1, 1379], ["DDU", "13:35", 1, 1530], ["PNBE", "17:20", 1, 1745]],
  },
  {
    no: "13201", name: "Patna–Mumbai LTT Express", type: "Mail Express", classes: ALL, fareFactor: 0.98,
    stops: [["PNBE", "22:40", 0, 0], ["DDU", "02:15", 1, 215], ["PRYJ", "05:10", 1, 366], ["JBP", "11:35", 1, 754], ["ET", "15:20", 1, 999], ["BSL", "19:45", 1, 1300], ["NK", "23:10", 1, 1557], ["KYN", "02:35", 2, 1707], ["LTT", "03:35", 2, 1745]],
  },
  {
    no: "12533", name: "Pushpak Express", type: "Superfast", classes: ALL, fareFactor: 1.02,
    stops: [["LKO", "20:30", 0, 0], ["CNB", "21:55", 0, 72], ["PRYJ", "00:50", 1, 267], ["JBP", "06:40", 1, 655], ["ET", "10:05", 1, 900], ["BSL", "14:35", 1, 1201], ["NK", "18:00", 1, 1458], ["KYN", "21:35", 1, 1608], ["CSMT", "22:45", 1, 1662]],
  },
  {
    no: "12229", name: "Lucknow Mail", type: "Mail Express", classes: ALL, fareFactor: 0.98,
    stops: [["LKO", "22:00", 0, 0], ["CNB", "23:30", 0, 72], ["NDLS", "06:55", 1, 512]],
  },
  {
    no: "19168", name: "Sabarmati Express", type: "Mail Express", classes: ALL, fareFactor: 0.95,
    stops: [["BSB", "14:15", 0, 0], ["PRYJ", "17:05", 0, 121], ["JHS", "23:40", 0, 516], ["KOTA", "04:10", 1, 812], ["RTM", "06:45", 1, 1060], ["BRC", "11:20", 1, 1324], ["ADI", "13:45", 1, 1424]],
  },
  {
    no: "12985", name: "Jaipur–Delhi Double Decker", type: "Double Decker", classes: CHAIR, fareFactor: 1.02,
    stops: [["JP", "06:05", 0, 0], ["NDLS", "10:35", 0, 306]],
  },
  {
    no: "19038", name: "Avadh Express", type: "Mail Express", classes: ALL, fareFactor: 0.95,
    stops: [["BRC", "21:30", 0, 0], ["RTM", "01:05", 1, 264], ["UJN", "02:40", 1, 343], ["BPL", "05:35", 1, 503], ["JHS", "09:45", 1, 783], ["CNB", "14:20", 1, 1055], ["LKO", "16:10", 1, 1127]],
  },
  {
    no: "22937", name: "Rajkot–Delhi Sarai Rohilla SF", type: "Superfast", classes: ALL, fareFactor: 1.05,
    stops: [["ADI", "21:05", 0, 0], ["ANND", "22:00", 0, 64], ["BRC", "23:05", 0, 100], ["RTM", "02:35", 1, 364], ["KOTA", "05:05", 1, 612], ["MTJ", "09:15", 1, 953], ["NZM", "12:15", 1, 1087]],
  },
  {
    no: "12009", name: "Ahmedabad Shatabdi Express", type: "Shatabdi", classes: CHAIR, fareFactor: 1.1,
    stops: [["MMCT", "06:20", 0, 0], ["BVI", "06:50", 0, 29], ["ST", "09:00", 0, 263], ["BRC", "10:23", 0, 392], ["ADI", "12:25", 0, 492]],
  },
  {
    no: "20901", name: "Vande Bharat Express", type: "Vande Bharat", classes: CHAIR, fareFactor: 1.25,
    stops: [["MMCT", "06:10", 0, 0], ["BVI", "06:38", 0, 29], ["ST", "08:35", 0, 263], ["BRC", "09:55", 0, 392], ["ADI", "11:55", 0, 492]],
  },
  {
    no: "20902", name: "Vande Bharat Express", type: "Vande Bharat", classes: CHAIR, fareFactor: 1.25,
    stops: [["ADI", "14:05", 0, 0], ["BRC", "16:05", 0, 100], ["ST", "17:25", 0, 229], ["BVI", "19:25", 0, 463], ["MMCT", "19:55", 0, 492]],
  },
  {
    no: "12010", name: "Mumbai Shatabdi Express", type: "Shatabdi", classes: CHAIR, fareFactor: 1.1,
    stops: [["ADI", "14:30", 0, 0], ["BRC", "16:32", 0, 100], ["ST", "17:55", 0, 229], ["BVI", "20:05", 0, 463], ["MMCT", "20:40", 0, 492]],
  },
];
const CLASS_INFO = {
  SL: { label: "Sleeper", perKm: 0.66, reservation: 20, tatkalCap: 200, coachPrefix: "S" },
  "3E": { label: "AC 3 Economy", perKm: 1.18, reservation: 40, tatkalCap: 400, coachPrefix: "M" },
  "3A": { label: "AC 3 Tier", perKm: 1.5, reservation: 40, tatkalCap: 400, coachPrefix: "B" },
  "2A": { label: "AC 2 Tier", perKm: 2.1, reservation: 50, tatkalCap: 500, coachPrefix: "A" },
  "1A": { label: "AC First Class", perKm: 3.4, reservation: 60, tatkalCap: 500, coachPrefix: "H" },
  CC: { label: "AC Chair Car", perKm: 1.35, reservation: 40, tatkalCap: 400, coachPrefix: "C" },
  EC: { label: "Exec. Chair Car", perKm: 2.6, reservation: 60, tatkalCap: 500, coachPrefix: "E" },
};
module.exports = { STATIONS, TRAINS, CLASS_INFO };
