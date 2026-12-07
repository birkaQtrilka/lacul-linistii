export const languages = { ro: 'RO', ru: 'RU', en: 'EN' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'ro';
export const htmlLocale: Record<Lang, string> = { ro: 'ro-RO', ru: 'ru-RU', en: 'en-GB' };
export const isLang = (x: unknown): x is Lang => typeof x === 'string' && x in languages;

const ro = {
  'site.name': 'Lacul Liniștii',
  'site.tagline': 'Lac privat pentru ziua ta de neuitat',
  'nav.reserve': 'Rezervă',

  'hero.title': 'Lacul tău, ziua ta.',
  'hero.text': 'Totul este pregătit, tu aduci doar oaspeții. Căsuță, grătar și pește proaspăt, pe malul unui lac curat și liniștit din nordul Moldovei.',
  'hero.cta': 'Rezervă ziua ta',
  'hero.from': 'De la {price} lei pe oră',
  'hero.call': 'sau sună la:',

  'features.title': 'De ce Lacul Liniștii',
  'f1.title': 'Liniște', 'f1.text': 'O singură companie pe rezervare. Fără aglomerație, fără grabă.',
  'f2.title': 'Curățenie', 'f2.text': 'Teren îngrijit, căsuță curată.',
  'f3.title': 'Ospitalitate', 'f3.text': 'Îți răspundem personal și te întâmpinăm la poartă.',
  'f4.title': 'Gust local', 'f4.text': 'Pește prăjit, mămăligă, căpșuni cu ciocolată, gătite de noi.',

  'cta.title': 'Gata să alegi ziua?',
  'cta.text': 'Spune-ne data și câți oaspeți vin. Calculăm prețul pe loc, iar noi ne ocupăm de restul.',
  'video.title': 'Vezi lacul în viața reală',
  'video.text': 'Așa arată o zi la noi: atmosferă liniștită, căsuță, grătar și oaspeți bucuroși.',
  'video.play': 'Redă videoclipul',
  'footer.location': 'Lipcani · Briceni, Moldova',
  'footer.call': 'Telefon:',

  'reserve.title': 'Rezervă lacul',
  'reserve.intro': 'Completează formularul și îți trimitem o confirmare pe email. Poți modifica rezervarea oricând din acel email.',
  'form.date': 'Data',
  'form.tariff': 'Tarif',
  'form.hourly': 'Pe oră',
  'form.day': 'Toată ziua (plată unică)',
  'form.hours': 'Număr de ore',
  'form.people': 'Număr de persoane',
  'form.name': 'Nume',
  'form.email': 'Email',
  'form.phone': 'Telefon',
  'form.notes': 'Observații (opțional)',
  'form.total': 'Preț estimat',
  'form.submit': 'Trimite rezervarea',
  'form.save': 'Salvează modificările',
  'form.sending': 'Se trimite…',
  'err.generic': 'Ceva nu a mers. Încearcă din nou.',
  'err.date': 'Alege o dată care nu este în trecut.',
  'err.contact': 'Verifică numele, emailul și telefonul.',
  'err.guests': 'Verifică numărul de oaspeți.',

  'view.created': 'Rezervarea a fost trimisă. Ți-am trimis și un email de confirmare.',
  'view.updated': 'Modificările au fost salvate.',
  'view.title': 'Rezervarea ta',
  'view.edit': 'Modifică rezervarea',
  'view.notfound': 'Nu am găsit această rezervare.',

  'email.subject.created': 'Rezervarea ta la Lacul Liniștii',
  'email.subject.updated': 'Rezervarea ta a fost modificată',
  'email.hello': 'Salut, {name}!',
  'email.created': 'Am primit rezervarea ta. Mai jos sunt detaliile.',
  'email.updated': 'Am salvat modificările tale. Mai jos sunt detaliile actualizate.',
  'email.button': 'Vezi sau modifică rezervarea',
  'email.fallback': 'Dacă butonul nu funcționează, copiază acest link:',
  'email.contact': 'Ai întrebări? Sună-ne la',
  'email.thanks': 'Vă așteptăm cu drag!',
  'nav.menu': 'Meniu',
  'menu.title': 'Meniul Lacului',
  'menu.intro': 'Bucate pregătite pe loc și băuturi răcoritoare pentru o zi liniștită pe malul apei.',
  'menu.food': 'Mâncare',
  'menu.drinks': 'Băuturi',
  'menu.empty': 'Momentan nu sunt preparate în această categorie.',
  'menu.ingredients': 'Ingrediente',
  'menu.close': 'Închide',
  'menu.preorderNote': 'Puteți comanda și pe parcursul șederii, însă comandând din timp la rezervare aveți garanția că totul va fi pregătit pentru dumneavoastră.',
  'menu.reserveCta': 'Rezervă acum',
} as const;

type Key = keyof typeof ro;


const ru: Record<Key, string> = {
  'site.name': 'Lacul Liniștii',
  'site.tagline': 'Частное озеро для вашего незабываемого дня',
  'nav.reserve': 'Забронировать',

  'hero.title': 'Ваше озеро — ваш день.',
  'hero.text': 'Всё готово, вам остаётся только пригласить гостей. Коттедж, мангал и свежая рыба на берегу чистого и тихого озера на севере Молдовы.',
  'hero.cta': 'Забронировать день',
  'hero.from': 'От {price} лей в час',
  'hero.call': 'или позвоните:',

  'features.title': 'Почему Lacul Liniștii',
  'f1.title': 'Тишина', 'f1.text': 'Одна компания на одну бронь. Без толпы и спешки.',
  'f2.title': 'Чистота', 'f2.text': 'Ухоженная территория, чистый коттедж, место для мытья рук.',
  'f3.title': 'Гостеприимство', 'f3.text': 'Отвечаем лично и встречаем вас у ворот.',
  'f4.title': 'Местный вкус', 'f4.text': 'Жареная рыба, мамалыга, клубника с шоколадом — как дома.',

  'cta.title': 'Выбираем день?',
  'cta.text': 'Укажите дату и число гостей. Цена посчитается сразу, остальное — наша забота.',
  'video.title': 'Посмотрите озеро вживую',
  'video.text': 'Так выглядит день у нас: тихая вода, коттедж, мангал и довольные гости.',
  'video.play': 'Смотреть видео',
  'footer.location': 'Липканы · Бричанский район, Молдова',
  'footer.call': 'Телефон:',

  'reserve.title': 'Забронировать озеро',
  'reserve.intro': 'Заполните форму, и мы пришлём подтверждение на почту. Бронь можно изменить в любой момент по ссылке из письма.',
  'form.date': 'Дата',
  'form.tariff': 'Тариф',
  'form.hourly': 'Почасовой',
  'form.day': 'Весь день (разовая оплата)',
  'form.hours': 'Количество часов',
  'form.people': 'Количество гостей',
  'form.name': 'Имя',
  'form.email': 'Email',
  'form.phone': 'Телефон',
  'form.notes': 'Пожелания (необязательно)',
  'form.total': 'Ориентировочная цена',
  'form.submit': 'Отправить бронь',
  'form.save': 'Сохранить изменения',
  'form.sending': 'Отправляем…',
  'err.generic': 'Что-то пошло не так. Попробуйте ещё раз.',
  'err.date': 'Выберите дату не в прошлом.',
  'err.contact': 'Проверьте имя, email и телефон.',
  'err.guests': 'Проверьте количество гостей.',

  'view.created': 'Бронь отправлена. Мы также отправили вам письмо с подтверждением.',
  'view.updated': 'Изменения сохранены.',
  'view.title': 'Ваша бронь',
  'view.edit': 'Изменить бронь',
  'view.notfound': 'Мы не нашли эту бронь.',

  'email.subject.created': 'Ваша бронь в Lacul Liniștii',
  'email.subject.updated': 'Ваша бронь изменена',
  'email.hello': 'Здравствуйте, {name}!',
  'email.created': 'Мы получили вашу бронь. Ниже — детали.',
  'email.updated': 'Мы сохранили ваши изменения. Ниже — обновлённые детали.',
  'email.button': 'Посмотреть или изменить бронь',
  'email.fallback': 'Если кнопка не работает, скопируйте эту ссылку:',
  'email.contact': 'Есть вопросы? Позвоните нам:',
  'email.thanks': 'Будем рады вас видеть!',
  'nav.menu': 'Меню',
  'menu.title': 'Меню озера',
  'menu.intro': 'Свежеприготовленные блюда и прохладительные напитки для спокойного отдыха у воды.',
  'menu.food': 'Еда',
  'menu.drinks': 'Напитки',
  'menu.empty': 'В этой категории пока нет блюд.',
  'menu.ingredients': 'Ингредиенты',
  'menu.close': 'Закрыть',
  'menu.preorderNote': 'Вы также можете сделать заказ во время отдыха, однако, оформив заказ заранее при бронировании, вы можете быть уверены, что всё будет приготовлено к вашему приезду.',
  'menu.reserveCta': 'Забронировать сейчас',
};



const en: Record<Key, string> = {
  'site.name': 'Lacul Liniștii',
  'site.tagline': 'A private lake for your unforgettable day',
  'nav.reserve': 'Reserve',

  'hero.title': 'Your lake, your day.',
  'hero.text': 'Everything is ready, you only bring the guests. A cottage, a grill and fresh fish by a clean, peaceful lake in northern Moldova.',
  'hero.cta': 'Reserve your day',
  'hero.from': 'From {price} lei per hour',
  'hero.call': 'or call at:',

  'features.title': 'Why Lacul Liniștii',
  'f1.title': 'Calm', 'f1.text': 'One group per booking. No crowds, no rush.',
  'f2.title': 'Cleanliness', 'f2.text': 'Tidy grounds, a clean cottage and a hand-washing station.',
  'f3.title': 'Hospitality', 'f3.text': 'We reply personally and welcome you at the gate.',
  'f4.title': 'Local taste', 'f4.text': 'Fried fish, polenta, strawberries with chocolate, made the home way.',

  'cta.title': 'Ready to pick your day?',
  'cta.text': 'Tell us the date and how many guests are coming. The price is calculated instantly, and we take care of the rest.',
  'video.title': 'See the lake in real life',
  'video.text': 'This is what a day here looks like: calm water, the cottage, the grill and happy guests.',
  'video.play': 'Play the video',
  'footer.location': 'Lipcani · Briceni, Moldova',
  'footer.call': 'Phone:',

  'reserve.title': 'Reserve the lake',
  'reserve.intro': 'Fill in the form and we will email you a confirmation. You can edit your reservation any time from that email.',
  'form.date': 'Date',
  'form.tariff': 'Tariff',
  'form.hourly': 'Hourly',
  'form.day': 'Whole day (one payment)',
  'form.hours': 'Hours',
  'form.people': 'Number of people',
  'form.name': 'Name',
  'form.email': 'Email',
  'form.phone': 'Phone',
  'form.notes': 'Notes (optional)',
  'form.total': 'Estimated price',
  'form.submit': 'Send reservation',
  'form.save': 'Save changes',
  'form.sending': 'Sending…',
  'err.generic': 'Something went wrong. Please try again.',
  'err.date': 'Please choose a date that is not in the past.',
  'err.contact': 'Please check your name, email and phone.',
  'err.guests': 'Please check the number of guests.',

  'view.created': 'Your reservation was sent. We also emailed you a confirmation.',
  'view.updated': 'Your changes were saved.',
  'view.title': 'Your reservation',
  'view.edit': 'Edit reservation',
  'view.notfound': 'We could not find this reservation.',

  'email.subject.created': 'Your reservation at Lacul Liniștii',
  'email.subject.updated': 'Your reservation was updated',
  'email.hello': 'Hello {name}!',
  'email.created': 'We received your reservation. The details are below.',
  'email.updated': 'We saved your changes. The updated details are below.',
  'email.button': 'View or edit your reservation',
  'email.fallback': 'If the button does not work, copy this link:',
  'email.contact': 'Questions? Call us at',
  'email.thanks': 'We look forward to welcoming you!',
  'nav.menu': 'Menu',
  'menu.title': 'Our Menu',
  'menu.intro': 'Freshly prepared dishes and refreshing drinks for a peaceful day by the water.',
  'menu.food': 'Food',
  'menu.drinks': 'Drinks',
  'menu.empty': 'No items in this category at the moment.',
  'menu.ingredients': 'Ingredients',
  'menu.close': 'Close',
  'menu.preorderNote': 'You can also order during your stay, though ordering ahead when booking guarantees everything will be prepared for you.',
  'menu.reserveCta': 'Reserve now',
};


const ui: Record<Lang, Record<Key, string>> = { ro, ru, en };

export function useTranslations(lang: Lang) {
  return (key: Key, vars: Record<string, string | number> = {}) => {
    let text: string = ui[lang]?.[key] ?? ro[key] ?? key;
    for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
    return text;
  };
}