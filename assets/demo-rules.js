
// Local, intentionally narrow rules. No storage, network calls, or model access.
(function(root) {
'use strict';
const categories = [
 ['Чат-бот', /(?:чат[- ]?бот|telegram[- ]?бот|(?:^|[^а-яё])бот(?:а|у|ы|ов|ом)?(?:[^а-яё]|$)|chatbot)/iu],
 ['AI-агент', /(?:(?:ai|ии)[ -]*(?:агент|ассистент|консультант)|нейросет|языковая модель|gpt)/iu],
 ['Интеграция', /(?:интеграц|связать|обмен|синхрон|подключить).{0,55}(?:api|crm|срм|битрикс|1с|amo)/iu],
 ['Сайт', /(?:сайт|лендинг|ленд[иы]нг|веб-страниц|интернет[- ]магазин|веб[- ]приложение)/iu],
 ['Данные и отчёты', /(?:excel|эксел|таблиц|sql|отч[её]т|выгруз|парси[нт]|сбор данных|баз[ауеы] данных|csv)/iu],
 ['Интеграция', /(?:api|crm|срм|битрикс|обмен данными|интеграц|синхрон|настроить связь)/iu],
 ['Публикации', /(?:посты|контент|соцсет|публикац)/iu]
];
const channels = [
 ['Telegram',/(?:telegram|телеграм|(?:^|[^а-яё])тг(?:[^а-яё]|$))/iu],
 ['MAX',/(?:^|[^a-zа-яё])(?:max|макс)(?:[^a-zа-яё]|$)/iu],
 ['ВКонтакте',/(?:^|[^a-zа-яё])(?:вк|vk|вконтакте)(?:[^a-zа-яё]|$)/iu],
 ['Excel',/excel|эксел/iu], ['SQL',/sql/iu], ['CRM',/crm|срм/iu],
 ['WhatsApp',/whats[ -]?app|ватсап/iu]
];
function fields(text) {
 const line=text.replace(/\s+/gu,' ').trim();
 const intro=line.match(/(?:^|[\s,.!?:])(?:[Мм]еня зовут|[Мм]о[её] имя|[Ии]мя|[Яя])(?:[\s:,–—-]+)([А-ЯЁA-Z][а-яёa-z]{1,24}(?:-[А-ЯЁA-Z][а-яёa-z]{1,19})?)(?=[\s,.!?:;]|$)/u);
 const name=intro?.[1] || 'Не указано';
 const platform=channels.filter(([,r])=>r.test(line)).map(([s])=>s).join(', ') || 'Не указаны';
 const amount=line.match(/(?:^|[^\d.,])(\d{1,3}(?: \d{3})+|\d{1,9})(?:[,.](\d{1,2}))?\s*(тыс(?:яч[аиу]?)?\.?|млн\.?|[кk](?=\W|$))?\s*(?:₽|руб(?:л(?:ей|я|ь))?\.?|р\.|rub)(?![а-яёa-z])/iu)
     || line.match(/бюджет(?:ом)?[\s:–—-]*(?:до\s+|около\s+)?(\d{1,3}(?: \d{3})+|\d{1,9})(?:[,.](\d{1,2}))?\s*(тыс(?:яч[аиу]?)?\.?|млн\.?|[кk](?![а-яёa-z]))?(?![\dа-яёa-z])/iu);
 let budget='Не указан';
 if(amount){
  const factor=/млн/iu.test(amount[3])?1e6:amount[3]?1000:1;
  const value=Number(amount[1].replace(/ /g,'')+'.'+(amount[2]||'0'))*factor;
  if(Number.isFinite(value)&&value>0) budget=value.toLocaleString('ru-RU',{maximumFractionDigits:2}).replace(/\s/gu,' ')+' ₽';
 }
 const date=line.match(/(?:^|[\s,:;])((?:до|к|на|за|через|в течение|срок[: ]*)\s*(?:(?:этой|следующей|конца|началу) )?(?:понедельник[ау]?|вторник[ау]?|сред[ыуе]|четверг[ау]?|пятниц[ыуе]|суббот[ыуе]|воскресень[еяю]|недел[июея]|месяц[ау]?|выходн[ыи][хме]+|завтра|сегодня|\d{1,2}(?:[.\/-]\d{1,2}(?:[.\/-]\d{2,4})?|\s+(?:рабочих? )?(?:дн(?:ей|я)|день|час(?:а|ов)?|недел[ьиью]|месяц(?:а|ев)?|(?:январ|феврал|апрел|июн|июл|сентябр|октябр|ноябр|декабр)я|марта|мая|августа))(?: \d{4})?)|(?:сегодня|завтра|послезавтра|срочно))(?=$|[\s.,!?:;])/iu);
 const deadline=date?.[1]?.replace(/^срок[: ]*/iu,'') || 'Не указан';
 return {name,platform,budget,deadline};
}
function classify(text){
 return categories.find(([,re])=>re.test(text.replace(/\s+/gu,' ')))?.[0] || 'Нужно уточнение';
}
function notification(item){
 const {name,kind,budget,deadline,platform}=item;
 const parts=[name!=='Не указано'?name:'Имя не указано',kind];
 if(platform!=='Не указаны') parts.push(platform);
 if(budget!=='Не указан') parts.push('Бюджет: '+budget);
 if(deadline!=='Не указан') parts.push('Срок: '+deadline);
 return parts.join(' · ')+'. '+(kind==='Нужно уточнение'?'Уточните задачу у автора.':'Проверьте детали перед ответом.');
}
const api={classify,fields,notification};
if(typeof module!=='undefined'&&module.exports) module.exports=api;
else root.DemoRules=api;
})(typeof window==='undefined'?this:window);

