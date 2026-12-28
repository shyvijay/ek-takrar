# एक तक्रार

नागरी सेवा आणि मराठी वापराबाबत तक्रारीचा मेल तयार करून देणारं पोर्टल. संपूर्ण महाराष्ट्रासाठी. स्वायत्त महाराष्ट्रचा उपक्रम; सरकारी पोर्टल नाही.

## चालवणं
```
npm install
npm run dev
npm test
```
`.env.local` नसेल तर ॲप **नमुना मोडमध्ये** चालतं: लॉगिन नाही, नोंदी फक्त त्या ब्राउझरमध्ये राहतात.

## लॉगिन आणि डेटाबेस जोडणं
1. **Supabase:** नवीन project बनवा. SQL Editor मध्ये `supabase/migrations` मधल्या फाइल क्रमाने चालवा.
2. **Google Cloud:** OAuth consent screen भरा, मग "Web application" प्रकारचं OAuth client बनवा. Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. **Supabase > Authentication > Providers > Google:** Client ID आणि Secret तिथेच टाका. ते repo मध्ये किंवा चॅटमध्ये टाकू नका.
4. **Supabase > Authentication > URL Configuration:** Site URL आणि Redirect URLs मध्ये साइटचा पत्ता आणि `http://localhost:3000` टाका.
5. `.env.example` ची प्रत `.env.local` नावाने करा आणि URL व anon key भरा. Hosting वर हीच दोन environment variables द्या.

`service_role` key कधीही वापरू नका; ॲपला ती लागत नाही.

## चाचणी मोड
`/?test=1` उघडलं की त्या टॅबमध्ये मेल विभागाकडे न जाता स्वतःच्या ईमेलवर जातो. बंद करायला `/?test=0`. साध्या पत्त्यावर तक्रारी खऱ्या विभागाकडे जातात.

## रचना
- `lib/topics.js`: सेवेचे विषय (कचरा, वीज, ...), विभाग आणि तयार मजकूर
- `lib/directory.js`: अधिकृत ईमेल, स्रोत आणि तपासणीची तारीख
- `lib/state.js`: मुंबईबाहेरचे ३४ जिल्हे, २८ महापालिका, जिल्हा परिषदा आणि पोलीस
- `lib/complaint.js`: पत्राचा मजकूर, कोणाकडे पाठवायचं, तपासण्या
- `lib/central.js`: रेल्वे, बँक आणि पोस्ट (फक्त मराठी वापराच्या तक्रारी), नियम आणि ईमेल
  जिल्हानिहाय रेल्वे विभाग `RAIL_MAP` मध्ये; डेटा: [RailGrid India](https://github.com/134shubhamyadav/railgrid-india), [DataMeet](https://github.com/datameet/railways)
- `lib/stations.js`: स्थानकाच्या नावावरून जिल्हा आणि रेल्वे विभाग आपोआप
- `lib/find.js`, `components/Finder.jsx`: जिल्हा, शहर, वॉर्ड अशा लांब याद्यांसाठी शोध; एका वेळी चारच पर्याय
- `lib/wording.js`: पत्र आणि पोस्टसाठी एकाच अर्थाची वेगवेगळी वाक्यं; ठिकाण, तारीख आणि नियम बदलत नाहीत
- `lib/post.js`: X साठी जाहीर पोस्टचा मजकूर, खात्री झालेली X खाती
- `components/Portal.jsx`: सर्व स्क्रीन
- `supabase/migrations`: टेबल, सुरक्षा नियम, २४ तासांत ५ नोंदींची मर्यादा

## लोकांसाठी खुलं करण्यापूर्वी
- [ ] तिन्ही पत्रांतला कायद्याचा मजकूर वकिलाकडून तपासणे
- [ ] P/East वॉर्डचा ईमेल फोनवर विचारणे (डायरीत P/North चाच छापला आहे)
- [ ] खासगी, CBSE आणि माध्यमिक शाळांसाठी योग्य अधिकारी ठरवणे
- [ ] Google Cloud मध्ये OAuth app "Publish" करणे
- [ ] महाराष्ट्र डाक परिमंडळ, कोकण रेल्वे आणि इतर बँकांचे अधिकृत ईमेल मिळवून `lib/central.js` मध्ये भरणे
- [ ] MARG ची लिंक भारतातून उघडून तपासणे

आठवण Google Calendar मधून ठेवली जाते. `complaint_contacts` टेबल SMS/WhatsApp साठी राखीव आहे; सध्या ॲप मोबाईल नंबर मागत नाही.

## फोटो
फोटो `supabase/functions/photo` मधून `photos` साठवणीत जातो आणि मेलमध्ये `/p/<नाव>.jpg` ही लिंक येते (`vercel.json` ती वळवतं). ९० दिवसांनी रोजचं काम जुने फोटो काढतं. फंक्शन `verify_jwt = false` ठेवून deploy करा; तपासणी फंक्शनमध्येच आहे. वेगळ्या project साठी `vercel.json` आणि migration मधला पत्ता बदला.
