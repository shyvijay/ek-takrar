// स्थानकावरून जिल्हा आणि रेल्वे विभाग. स्रोत: RailGrid India (DataMeet), २८ डिसेंबर २०२६. मराठी नावं हाताने लिहिली आहेत.
// ओळ: जिल्हा|विभाग|मराठी=इंग्रजी. एकाच नावाची दोन स्थानकं असतील (दादर) तर विभाग वापरकर्ता निवडतो.
import { fold } from './fold.js';
const ROWS = `मुंबई|bb|छत्रपती शिवाजी महाराज टर्मिनस=csmt,सीएसएमटी=cst,मशीद बंदर=masjid,सँडहर्स्ट रोड=sandhurst road,भायखळा=byculla,चिंचपोकळी=chinchpokli,करी रोड=currey road,परळ=parel,दादर=dadar,माटुंगा=matunga,शीव=sion,कुर्ला=kurla,विद्याविहार=vidyavihar,घाटकोपर=ghatkopar,विक्रोळी=vikhroli,कांजूरमार्ग=kanjurmarg,भांडुप=bhandup,नाहूर=nahur,मुलुंड=mulund,लोकमान्य टिळक टर्मिनस=ltt,डॉकयार्ड रोड=dockyard road,रे रोड=reay road,कॉटन ग्रीन=cotton green,शिवडी=sewri,वडाळा रोड=wadala road,वडाळा=wadala,किंग्ज सर्कल=kings circle,गुरु तेग बहादूर नगर=gtb nagar,चुनाभट्टी=chunabhatti,टिळकनगर=tilak nagar,चेंबूर=chembur,गोवंडी=govandi,मानखुर्द=mankhurd
मुंबई|bct|चर्चगेट=churchgate,मरीन लाइन्स=marine lines,चर्नी रोड=charni road,ग्रँट रोड=grant road,मुंबई सेंट्रल=mumbai central,महालक्ष्मी=mahalaxmi,लोअर परळ=lower parel,प्रभादेवी=prabhadevi,दादर=dadar,माटुंगा रोड=matunga road,माहीम=mahim,वांद्रे=bandra,वांद्रे टर्मिनस=bandra terminus,खार रोड=khar road,खार=khar,सांताक्रूझ=santacruz,विलेपार्ले=vile parle,अंधेरी=andheri,जोगेश्वरी=jogeshwari,राम मंदिर=ram mandir,गोरेगाव=goregaon,मालाड=malad,कांदिवली=kandivali,बोरिवली=borivali,दहिसर=dahisar
ठाणे|bb|ठाणे=thane,कळवा=kalwa,मुंब्रा=mumbra,दिवा=diva,कोपर=kopar,डोंबिवली=dombivli,ठाकुर्ली=thakurli,कल्याण=kalyan,शहाड=shahad,आंबिवली=ambivli,टिटवाळा=titwala,खडवली=khadavli,वासिंद=vasind,आसनगाव=asangaon,आटगाव=atgaon,खर्डी=khardi,कसारा=kasara,विठ्ठलवाडी=vithalwadi,उल्हासनगर=ulhasnagar,अंबरनाथ=ambernath,बदलापूर=badlapur,वांगणी=vangani,भिवंडी रोड=bhiwandi road,खारबाव=kharbao,निळजे=nilaje,दातिवली=dativli,ऐरोली=airoli,रबाळे=rabale,घणसोली=ghansoli,कोपरखैरणे=koparkhairane,तुर्भे=turbhe,जुईनगर=juinagar,नेरुळ=nerul,सीवूड्स दारावे=seawoods,सीबीडी बेलापूर=cbd belapur,वाशी=vashi,सानपाडा=sanpada,दिघा गाव=digha gaon
ठाणे|bct|मीरा रोड=mira road,भाईंदर=bhayandar
पालघर|bct|नायगाव=naigaon,वसई रोड=vasai road,नालासोपारा=nalasopara,विरार=virar,वैतरणा=vaitarna,सफाळे=saphale,केळवे रोड=kelve road,पालघर=palghar,उमरोळी=umroli,बोईसर=boisar,वाणगाव=vangaon,डहाणू रोड=dahanu road,घोलवड=gholvad
पालघर|bb|जुचंद्र=juchandra,कामण रोड=kaman road
रायगड|bb|पनवेल=panvel,खारघर=kharghar,मानसरोवर=mansarovar,खांदेश्वर=khandeshwar,कळंबोली=kalamboli,नावडे रोड=navade road,तळोजा पंचनंद=taloja panchnand,रसायनी=rasayani,सोमटणे=somtane,आपटा=apta,जिते=jite,हमरापूर=hamarapur,पेण=pen,कासू=kasu,नागोठणे=nagothane,निडी=nidi,रोहा=roha,शेलू=shelu,नेरळ=neral,भिवपुरी रोड=bhivpuri road,कर्जत=karjat,पळसदरी=palasdari,खोपोली=khopoli,माथेरान=matheran
रायगड|kr|कोलाड=kolad,इंदापूर=indapur,माणगाव=mangaon,गोरेगाव रोड=goregaon road,वीर=veer,सापे वामने=sape wamne,करंजाडी=karanjadi,विन्हेरे=vinhere
रत्नागिरी|kr|दिवाणखवटी=diwankhavati,खेड=khed,अंजनी=anjani,चिपळूण=chiplun,कामथे=kamathe,सावर्डे=savarda,आरवली रोड=aravali road,कडवई=kadavai,संगमेश्वर रोड=sangameshwar road,संगमेश्वर=sangameshwar,उक्षी=ukshi,भोके=bhoke,रत्नागिरी=ratnagiri,निवसर=nivasar,आडवली=adavali,विलवडे=vilavade,राजापूर रोड=rajapur road,खारेपाटण रोड=kharepatan road
सिंधुदुर्ग|kr|वैभववाडी रोड=vaibhavwadi road,वैभववाडी=vaibhavwadi,आचिर्णे=achirne,नांदगाव रोड=nandgaon road,कणकवली=kankavali,सिंधुदुर्ग=sindhudurg,कुडाळ=kudal,झाराप=zarap,सावंतवाडी रोड=sawantwadi road,सावंतवाडी=sawantwadi,मडुरे=madure
पुणे|bb|लोणावळा=lonavala,खंडाळा=khandala
पुणे|pa|पुणे=pune,मळवली=malavli,कामशेत=kamshet,कान्हे=kanhe,वडगाव=vadgaon,तळेगाव=talegaon,घोरावाडी=ghorawadi,बेगडेवाडी=begdewadi,देहू रोड=dehu road,आकुर्डी=akurdi,चिंचवड=chinchwad,पिंपरी=pimpri,कासारवाडी=kasarwadi,दापोडी=dapodi,खडकी=khadki,शिवाजीनगर=shivajinagar,हडपसर=hadapsar,मांजरी बुद्रुक=manjari budruk,लोणी=loni,उरुळी=uruli,यवत=yevat,खुटबाव=khutbav,केडगाव=kedgaon,कडेठाण=kadethan,पाटस=patas,दौंड=daund,बारामती=baramati,सासवड रोड=saswad road,फुरसुंगी=phursungi,आळंदी=alandi,आंबळे=ambale,राजेवाडी=rajewadi,जेजुरी=jejuri,दौंडज=daundaj,वाल्हे=valha,नीरा=nira
पुणे|sur|भिगवण=bhigwan,मळथण=malthan
सातारा|pa|लोणंद=lonand,वाठार=wathar,कोरेगाव=koregaon,सातारा=satara,रहिमतपूर=rahimatpur,तारगाव=targaon,मसूर=masur,कराड=karad,शेणोली=shenoli,फलटण=phaltan,जरंडेश्वर=jarandeshwar,तरडगाव=taradgaon
सांगली|pa|सांगली=sangli,मिरज=miraj,विश्रामबाग=vishrambag,माधवनगर=madhavnagar,नांद्रे=nandre,भिलवडी=bhilavdi,आमणापूर=amnapur,किर्लोस्करवाडी=kirloskarwadi,ताकारी=takari,भवानीनगर=bhavaninagar
सांगली|sur|आरग=arag,बेळंकी=belanki,सलगरे=salgare,कवठे महांकाळ=kavathe mahankal,लंगरपेठ=langarpeth,ढालगाव=dhalgaon,जत रोड=jath road
कोल्हापूर|pa|कोल्हापूर=kolhapur,श्री छत्रपती शाहू महाराज टर्मिनस=csmt kolhapur,हातकणंगले=hatkanangale,जयसिंगपूर=jaysingpur,रुकडी=rukadi,वळिवडे=valivade
सोलापूर|sur|सोलापूर=solapur,पंढरपूर=pandharpur,कुर्डुवाडी=kurduwadi,बार्शी टाऊन=barsi town,बार्शी=barshi,सांगोला=sangola,मोडनिंब=modnimb,माढा=madha,मोहोळ=mohol,अक्कलकोट रोड=akkalkot road,अक्कलकोट=akkalkot,होटगी=hotgi,टिकेकरवाडी=tikekarwadi,दुधनी=dudhani,जेऊर=jeur,केम=kem,पाकणी=pakni,अनगर=angar,पारेवाडी=parewadi,केत्तूर=kettur,भाळवणी=bhalwani,तिलाटी=tilati,नागणसूर=nagansur,बोरोटी=boroti
धाराशिव|sur|धाराशिव=dharashiv,उस्मानाबाद=osmanabad,कळंब रोड=kalamb road,येडशी=yedshi,ढोकी=dhoki
लातूर|sur|लातूर=latur,हरंगुळ=harangul,औसा रोड=ausa road,मुरुड=murud
लातूर|sc|लातूर रोड=latur road,उदगीर=udgir,चाकूर=chakur,वडवळ नागनाथ=wadwal nagnath,पानगाव=pangaon,जानवळ=janwal,हेर=her,कारेपूर=karepur
बीड|pa|बीड=beed,नवी आष्टी=new ashti,आष्टी=ashti,कडा=kada,रायमोहा=raimoha,जाटनांदूर=jatnandur
बीड|sc|परळी वैजनाथ=parli vaijnath,परळी=parli,घाटनांदूर=ghatnandur
अहिल्यानगर|pa|अहिल्यानगर=ahilyanagar,अहमदनगर=ahmednagar,साईनगर शिर्डी=sainagar shirdi,शिर्डी=shirdi,कोपरगाव=kopargaon,पुणतांबा=puntamba,बेलापूर=belapur,राहुरी=rahuri,वांबोरी=vambori,श्रीगोंदा रोड=shrigonda road,बेलवंडी=belvandi,काष्टी=kashti,सारोळा=sarola,विसापूर=visapur,चितळी=chitali,पढेगाव=padhegaon
नाशिक|bsl|नाशिक रोड=nashik road,नाशिक=nashik,देवळाली=devlali,मनमाड=manmad,नांदगाव=nandgaon,निफाड=niphad,लासलगाव=lasalgaon,घोटी=ghoti,लहवीत=lahavit,अस्वली=asvali,खेरवाडी=kherwadi,कसबे सुकेणे=kasbe sukene,उगाव=ugaon,नायडोंगरी=naydongri,अंकाई=ankai
नाशिक|bb|इगतपुरी=igatpuri
नाशिक|ned|नगरसोल=nagarsol
नाशिक|pa|येवला=yeola
धुळे|bsl|धुळे=dhule,शिरूड=shirud,बोरविहीर=borvihir
धुळे|bct|दोंडाईचा=dondaicha,शिंदखेडा=shindkheda,नरडाणा=nardana,बेटावद=betavad,विखरण रोड=vikhran road
जळगाव|bsl|जळगाव=jalgaon,भुसावळ=bhusawal,चाळीसगाव=chalisgaon,पाचोरा=pachora,बोदवड=bodwad,वरणगाव=varangaon,सावदा=savda,निंभोरा=nimbhora,रावेर=raver,भादली=bhadli,शिरसोली=shirsoli,म्हसावद=mhasavad,माहेजी=maheji,गाळण=galan,नगरदेवळा=nagardevla,कजगाव=kajgaon,हिरापूर=hirapur
जळगाव|bct|अमळनेर=amalner,धरणगाव=dharangaon,पाळधी=paldhi
नंदुरबार|bct|नंदुरबार=nandurbar,खांडबारा=khandbara,चिंचपाडा=chinchpada,चौपाळे=choupale,रनाळा=ranala
छत्रपती संभाजीनगर|ned|छत्रपती संभाजीनगर=chhatrapati sambhajinagar,औरंगाबाद=aurangabad,मुकुंदवाडी=mukundwadi,चिकलठाणा=chikalthana,दौलताबाद=daulatabad,लासूर=lasur,रोटेगाव=rotegaon,करमाड=karmad,परसोडा=parsoda,पोटूळ=potul,करंजगाव=karanjgaon
जालना|ned|जालना=jalna,बदनापूर=badnapur,परतूर=partur,रांजणी=ranjani,उस्मानपूर=usmanpur,पारडगाव=paradgaon,सातोना=satona
परभणी|ned|परभणी=parbhani,पूर्णा=purna,सेलू=selu,मानवत रोड=manwath road,गंगाखेड=gangakhed,पिंगळी=pingli,पोखर्णी नरसिंह=pokharni narasimha,मिरखेल=mirkhal
हिंगोली|ned|हिंगोली=hingoli,वसमत=basmat,कन्हेरगाव नाका=kanhargaon naka,बोल्डा=bolda,नांदापूर=nandapur
नांदेड|ned|नांदेड=nanded,हुजूर साहिब नांदेड=hazur sahib nanded,भोकर=bhokar,मुदखेड=mudkhed,किनवट=kinwat,हिमायतनगर=himayatnagar,हदगाव रोड=hadgaon road,लिंबगाव=limbgaon,सहस्रकुंड=sahasrakund,मुगट=mugat
नांदेड|hyb|धर्माबाद=dharmabad,उमरी=umri,करखेली=karkheli
बुलढाणा|bsl|शेगाव=shegaon,मलकापूर=malkapur,नांदुरा=nandura,जलंब=jalamb,खामगाव=khamgaon,वडोदा=wadoda
अकोला|bsl|अकोला=akola,मूर्तिजापूर=murtizapur,पारस=paras,गायगाव=gaigaon,बोरगाव=borgaon,काटेपूर्णा=katepurna,माना=mana,कुरम=kuram
अकोला|ned|अकोट=akot,बार्शीटाकळी=barshitakli,शिवणी शिवापूर=shivni shivapur,पातसूल=patsul
वाशिम|ned|वाशिम=washim,जउळका=jaulka,काटा रोड=kata road
अमरावती|bsl|अमरावती=amravati,नवी अमरावती=new amravati,बडनेरा=badnera,चांदूर बाजार=chandur bazar,वलगाव=walgaon
अमरावती|ngp|धामणगाव=dhamangaon,चांदूर रेल्वे=chandur railway,चांदूर=chandur,मोर्शी=morshi,वरुड ऑरेंज सिटी=warud orange city,बेनोडा=benoda,तळणी=talni,मालखेड=malkhed,तिमटाळा=timtala
यवतमाळ|ngp|वणी=wani,कळंब=kalamb,पिंपळखुटी=pimpalkhuti
वर्धा|ngp|वर्धा=wardha,सेवाग्राम=sevagram,हिंगणघाट=hinganghat,पुलगाव=pulgaon,सिंदी=sindi,सेलू रोड=seloo road,देवळी=deoli,तुळजापूर=tuljapur,दहेगाव=dahegaon,सोनेगाव=sonegaon,वाघोली=wagholi,भिडी=bhidi
नागपूर|ngp|नागपूर=nagpur,अजनी=ajni,खापरी=khapri,गुमगाव=gumgaon,बुटीबोरी=butibori,बोरखेडी=borkhedi,गोधनी=godhani,कळमेश्वर=kalmeshwar,काटोल=katol,नरखेड=narkhed,मोवाड=mowad,भरतवाडा=bharatwada
नागपूर|nag|इतवारी=itwari,नेताजी सुभाषचंद्र बोस इतवारी=nscb itwari,कामठी=kamptee,कन्हान=kanhan,रामटेक=ramtek,कळमना=kalamna,सावनेर=saoner,पाटणसावंगी=patansaongi,तारसा=tharsa,केळवद=kelod
चंद्रपूर|ngp|चंद्रपूर=chandrapur,बल्लारशाह=ballarshah,बल्हारशाह=balharshah,भांदक=bhandak,माजरी=majri,वरोरा=warora,ताडाळी=tadali,बाबूपेठ=babupeth,चिकणी रोड=chikni road
चंद्रपूर|nag|चांदा फोर्ट=chanda fort,मूल मारोडा=mul maroda,सिंदेवाही=sindewahi,ब्रह्मपुरी=bramhapuri,नागभीड=nagbhir,तळोधी रोड=talodhi road,केळझर=kelzar
चंद्रपूर|sc|माणिकगड=manikgarh,विरूर=wirur
भंडारा|nag|भंडारा रोड=bhandara road,तुमसर रोड=tumsar road,तुमसर टाऊन=tumsar town,गोंडउमरी=gond umri,गोबरवाही=gobarwahi
गोंदिया|nag|गोंदिया=gondia,तिरोडा=tirora,आमगाव=amgaon,सालेकसा=salekasa,अर्जुनी=arjuni,दरेकसा=darekasa,गंगाझरी=gangajhari,मुंडीकोटा=mundikota,हिरडामाळी=hirdamali
गडचिरोली|nag|वडसा=wadsa,देसाईगंज=desaiganj`;

export const STATIONS = ROWS.split('\n').flatMap((l) => { const [region, org, names] = l.split('|'); return names.split(',').map((x) => { const [name, en] = x.split('='); return { region, org, name, en }; }); });
const bare = (t) => t.toLowerCase().replace(/(रेल्वे)?\s*(स्थानक|स्टेशन)\s*$|\s*(railway)?\s*station\s*$|\s*(जंक्शन|junction|jn)\.?\s*$/g, '').replace(/[\s.\-]/g, '');
const key = (t) => fold(bare(t));
const INDEX = new Map();
for (const s of STATIONS) for (const k of new Set([key(s.name), key(s.en)])) INDEX.set(k, [...(INDEX.get(k) ?? []), s]);

/** नावाशी तंतोतंत जुळणारी स्थानकं. अर्धवट नावावरून अंदाज नाही. */
export function stationsNamed(text) {
  const all = INDEX.get(key(text ?? '')) ?? [], same = all.filter((s) => [s.name, s.en].some((n) => bare(n) === bare(text))); // अजनी (नागपूर) आणि अंजनी (रत्नागिरी) वेगळी
  return same.length ? same : all;
}
export const fullName = (s) => (/टर्मिनस$|सीएसएमटी$/.test(s.name) ? s.name : `${s.name} स्थानक`);
const flat = (t) => fold(t).replace(/[\s.\-]/g, '');
const LIST = [...new Map(STATIONS.map((s) => [fullName(s), { name: fullName(s), region: s.region, keys: [flat(fullName(s)), flat(s.en)] }])).values()];
/** सुचवलेली स्थानकं, जास्तीत जास्त चार. नावाची सुरुवात जुळणारी आधी, मग लहान नावं. */
export function searchStations(text, max = 4) {
  const q = key(text ?? ''); if (!q) return [];
  const rank = (s) => (bare(s.name) === bare(text) ? -1 : s.keys.some((k) => k.startsWith(q)) ? 0 : 1);
  return LIST.filter((s) => s.keys.some((k) => k.includes(q))).sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length).slice(0, max);
}
