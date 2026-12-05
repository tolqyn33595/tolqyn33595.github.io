import type { Language } from "../content";

export type GlossaryTerm = { term: string; text: Record<Language, string> };

/** General FTC terms for newcomers. Kept season-independent so they stay correct every year. */
export const glossary: GlossaryTerm[] = [
  {
    term: "Control Hub",
    text: {
      en: "The robot's brain: an Android-based controller that runs the team's code and connects the motors, servos and sensors.",
      kk: "Роботтың «миы»: команда кодын іске қосатын Android негізіндегі контроллер, оған моторлар, сервомоторлар және датчиктер қосылады.",
      ru: "«Мозг» робота: контроллер на Android, который запускает код команды; к нему подключаются моторы, сервоприводы и датчики.",
    },
  },
  {
    term: "Driver Hub",
    text: {
      en: "The device the drivers hold, with gamepads attached; it sends their commands to the robot.",
      kk: "Операторлардың қолындағы құрылғы, оған геймпадтар қосылады; олардың командаларын роботқа жібереді.",
      ru: "Устройство у операторов с подключёнными геймпадами; передаёт их команды роботу.",
    },
  },
  {
    term: "Autonomous",
    text: {
      en: "The first part of a match: the robot acts on its own using pre-written code, with no driver input.",
      kk: "Матчтың бірінші бөлігі: робот операторларсыз, алдын ала жазылған бағдарлама бойынша өзі әрекет етеді.",
      ru: "Первая часть матча: робот действует сам по заранее написанной программе, без операторов.",
    },
  },
  {
    term: "TeleOp",
    text: {
      en: "The driver-controlled period: drivers steer the robot with gamepads.",
      kk: "Роботты операторлар геймпадпен басқаратын кезең.",
      ru: "Период, когда роботом управляют операторы с геймпадов.",
    },
  },
  {
    term: "Endgame",
    text: {
      en: "The final part of the driver-controlled period, with its own tasks for extra points.",
      kk: "Басқарылатын кезеңнің соңғы бөлігі, онда қосымша ұпай алудың өз тапсырмалары бар.",
      ru: "Завершающая часть управляемого периода со своими заданиями для дополнительных очков.",
    },
  },
  {
    term: "Alliance",
    text: {
      en: "Two teams that play together in a match against another alliance of two teams.",
      kk: "Матчта бірге ойнайтын екі команда; олар екі командадан тұратын басқа альянсқа қарсы шығады.",
      ru: "Две команды, которые играют вместе в матче против другого альянса из двух команд.",
    },
  },
  {
    term: "Drivetrain",
    text: {
      en: "The system that moves the robot around the field: motors, wheels and gearing.",
      kk: "Роботты алаңда жылжытатын жүйе: моторлар, дөңгелектер және берілістер.",
      ru: "Система, которая перемещает робота по полю: моторы, колёса и передачи.",
    },
  },
  {
    term: "Mecanum wheel",
    text: {
      en: "A wheel with angled rollers that lets the robot drive sideways and diagonally without turning.",
      kk: "Роликтері қиғаш орналасқан дөңгелек: робот бұрылмай-ақ бүйірге және қиғаш жүре алады.",
      ru: "Колесо с роликами под углом: робот может ехать боком и по диагонали, не разворачиваясь.",
    },
  },
  {
    term: "Encoder",
    text: {
      en: "A sensor that counts how far a motor or wheel has turned.",
      kk: "Мотор немесе дөңгелек қаншалықты бұрылғанын санайтын датчик.",
      ru: "Датчик, который считает, на сколько повернулся мотор или колесо.",
    },
  },
  {
    term: "Odometry",
    text: {
      en: "Working out where the robot is on the field from wheel and sensor readings.",
      kk: "Дөңгелектер мен датчиктердің көрсеткіштері арқылы роботтың алаңдағы орнын анықтау.",
      ru: "Определение положения робота на поле по показаниям колёс и датчиков.",
    },
  },
  {
    term: "IMU",
    text: {
      en: "A sensor that measures rotation and tilt, so the robot knows which way it is facing.",
      kk: "Бұрылу мен еңісті өлшейтін датчик: робот қай жаққа қарап тұрғанын біледі.",
      ru: "Датчик поворота и наклона: робот знает, куда он повёрнут.",
    },
  },
  {
    term: "PID",
    text: {
      en: "A control method that corrects a motor according to how far it is from the target, so a mechanism stops precisely.",
      kk: "Мотордың мақсаттан ауытқуына қарай оны түзететін басқару тәсілі; механизм дәл тоқтауы үшін қолданылады.",
      ru: "Способ управления, который поправляет мотор в зависимости от отклонения от цели, чтобы механизм точно останавливался.",
    },
  },
  {
    term: "Servo",
    text: {
      en: "A motor that turns to an exact angle; used for claws, flaps and other small mechanisms.",
      kk: "Нақты бұрышқа бұрылатын мотор; қармауыштар, қақпақшалар және басқа шағын механизмдер үшін қолданылады.",
      ru: "Мотор, который поворачивается на точный угол; нужен для захватов, заслонок и других небольших механизмов.",
    },
  },
  {
    term: "CAD",
    text: {
      en: "Designing the robot in 3D on a computer before building it, for example in Onshape.",
      kk: "Роботты құрастырмас бұрын компьютерде 3D түрінде жобалау, мысалы, Onshape бағдарламасында.",
      ru: "Проектирование робота в 3D на компьютере до сборки, например в Onshape.",
    },
  },
  {
    term: "Engineering portfolio",
    text: {
      en: "A short document about the team's season: design, code, outreach and plans. Judges use it to evaluate awards.",
      kk: "Команданың маусымы туралы қысқа құжат: құрылымы, коды, қоғамдық жұмысы және жоспарлары. Қазылар оны марапаттарды бағалауда пайдаланады.",
      ru: "Короткий документ о сезоне команды: конструкция, код, аутрич и планы. Судьи используют его при оценке номинаций.",
    },
  },
  {
    term: "Inspection",
    text: {
      en: "The check before an event that the robot follows the rules on size, safety and parts.",
      kk: "Жарыс алдындағы тексеру: робот өлшем, қауіпсіздік және бөлшектер ережелеріне сай ма.",
      ru: "Проверка перед соревнованием: соответствует ли робот правилам по размеру, безопасности и деталям.",
    },
  },
  {
    term: "OPR",
    text: {
      en: "Offensive Power Rating: an estimate of how many points a team adds to its alliance per match.",
      kk: "Offensive Power Rating — команданың бір матчта альянсқа орта есеппен қанша ұпай әкелетінін бағалау.",
      ru: "Offensive Power Rating — оценка того, сколько очков команда в среднем приносит альянсу за матч.",
    },
  },
  {
    term: "Gracious Professionalism®",
    text: {
      en: "A FIRST value: compete hard, but respect your opponents and help them.",
      kk: "FIRST құндылығы: барын салып жарысу, бірақ қарсыластарды құрметтеп, оларға көмектесу.",
      ru: "Ценность FIRST: соревноваться в полную силу, но уважать соперников и помогать им.",
    },
  },
  {
    term: "Coopertition®",
    text: {
      en: "Cooperation and competition at the same time: teams help each other while still competing.",
      kk: "Ынтымақтастық пен бәсеке қатар: командалар бір-біріне көмектеседі әрі жарысады.",
      ru: "Сотрудничество и соревнование одновременно: команды помогают друг другу и при этом соревнуются.",
    },
  },
];
