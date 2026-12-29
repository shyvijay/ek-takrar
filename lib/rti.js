import { centralOf } from './central.js';
import { fmt } from './complaint.js';

/** महाराष्ट्र माहितीचा अधिकार नियम, ७ जुलै २०२६: जोडपत्र "अ", एकच विषय, १५० शब्द, १० रुपये शुल्क */
export const RULES = 'https://rtionline.maharashtra.gov.in/webroot/GR/RTI_Rules_2026_NEW.pdf';
export const ONLINE = 'https://rtionline.maharashtra.gov.in/guidelinesM.php?request';
export const RTI_DAYS = 30;

/** अदानी आणि टाटा पॉवर या खासगी कंपन्या आहेत; त्यांना थेट RTI अर्ज करता येत नाही. */
// रेल्वे, बँक आणि पोस्टला केंद्राचे RTI नियम लागतात; हा अर्ज राज्याच्या नियमांचा आहे.
export const rtiAllowed = (c) => !centralOf(c.subject) && !/@(adani|tatapower)\.com$/.test(c.recipient ?? '');
/** RTI पोर्टलच्या यादीत २७ डिसेंबर २०२६ ला ही कार्यालयं नव्हती. नगरपरिषद आणि ग्रामपंचायतीची तक्रार जिल्हाधिकारी किंवा जिल्हा परिषदेकडे जाते, ती यादीत आहेत. */
const OFFLINE = ['mcgm.gov.in', 'bestundertaking.com', 'bncmc.gov.in', 'mlgmmc@gmail.com', 'comcjalna@gmail.com', 'coud.ichalkaranji@maharashtra.gov.in', '.dol@maharashtra.gov.in', '@dol.maharashtra.gov.in']; // शेवटचं यादीत तपासायचं बाकी
export const rtiOnline = (c) => rtiAllowed(c) && !!c.recipient && !OFFLINE.some((x) => c.recipient.endsWith(x));

/** तक्रार ज्यांना पाठवली त्यांचं कार्यालय, पत्रातल्या "प्रति" वरून */
export function rtiOffice(c) {
  const m = /^प्रति,\n([\s\S]+?)\n\n/.exec(c.body ?? '');
  return m ? `${m[1].split('\n').map((x) => x.replace(/,\s*$/, '')).join(', ')} यांचे कार्यालय` : '(कार्यालयाचं नाव आणि पत्ता)';
}
/** ऑनलाइन अर्जाच्या रकान्यात हाच मजकूर जातो, म्हणून १५० शब्दांच्या आत */
export const rtiAsk = (c) => `${fmt(c.sent_at)} रोजी ई-मेलने पाठवलेल्या "${c.subject}" या तक्रारीबाबत${c.reference_no ? ` (क्रमांक ${c.reference_no})` : ''}:
१) तक्रारीचा आवक क्रमांक आणि दिनांक.
२) आजपर्यंत केलेल्या कार्यवाहीचा दिनांकनिहाय तपशील आणि संबंधित टिपणी व अहवालाच्या प्रती.
३) तक्रार सध्या ज्यांच्याकडे प्रलंबित आहे त्या अधिकाऱ्याचे पदनाम.
४) अशा तक्रारी निकाली काढण्याची कालमर्यादा ठरवणाऱ्या आदेशाची किंवा नागरिकांच्या सनदेची प्रत.`;

export function rtiForm(c, { name = '', address = '', place = '', bpl = false } = {}, now = new Date()) {
  return `जोडपत्र "अ"
(नियम ३ पाहा)
माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अन्वये अर्ज

प्रति,
राज्य जन माहिती अधिकारी,
${rtiOffice(c)}

१. अर्जदाराचे पूर्ण नाव: ${name || '______________________'}
२. पत्ता: ${address || '______________________'}
३. आवश्यक असलेल्या माहितीचा तपशील:
(एक) माहितीचा विषय: माझ्या तक्रारीवर झालेली कार्यवाही
(दोन) माहितीचा कालावधी: ${fmt(c.sent_at)} ते ${fmt(now)}
(तीन) हव्या असलेल्या माहितीचे वर्णन:
${rtiAsk(c)}
(चार) माहिती टपालाने हवी की व्यक्तिशः: टपालाने
(पाच) टपालाचा प्रकार: साधे टपाल
४. अर्जदार दारिद्र्यरेषेखालील आहे का: ${bpl ? 'होय (पुराव्याची छायाप्रत जोडली आहे)' : 'नाही'}

ठिकाण: ${place || '____________'}
दिनांक: ${fmt(now)}

अर्जदाराची सही: ____________________`;
}
