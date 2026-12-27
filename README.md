# एक तक्रार

मराठी वापराबाबत तक्रारीचा मेल तयार करून देणारं पोर्टल. सध्या फक्त मुंबईसाठी. स्वायत्त महाराष्ट्रचा उपक्रम; सरकारी पोर्टल नाही.

## चालवणं
```
npm install
npm run dev
npm test
```
`.env.local` नसेल तर ॲप **नमुना मोडमध्ये** चालतं: लॉगिन नाही, माहिती साठवली जात नाही.

## लॉगिन आणि डेटाबेस जोडणं
1. **Supabase:** नवीन project बनवा. SQL Editor मध्ये `supabase/migrations` मधल्या फाइल क्रमाने चालवा.
2. **Google Cloud:** OAuth consent screen भरा, मग "Web application" प्रकारचं OAuth client बनवा. Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. **Supabase > Authentication > Providers > Google:** Client ID आणि Secret तिथेच टाका. ते repo मध्ये किंवा चॅटमध्ये टाकू नका.
4. **Supabase > Authentication > URL Configuration:** Site URL आणि Redirect URLs मध्ये साइटचा पत्ता आणि `http://localhost:3000` टाका.
5. `.env.example` ची प्रत `.env.local` नावाने करा आणि URL व anon key भरा. Hosting वर हीच दोन environment variables द्या.

`service_role` key कधीही वापरू नका; ॲपला ती लागत नाही.

## रचना
- `lib/directory.js`: अधिकृत ईमेल, स्रोत आणि तपासणीची तारीख
- `lib/complaint.js`: पत्राचा मजकूर, कोणाकडे पाठवायचं, तपासण्या
- `components/Portal.jsx`: सर्व स्क्रीन
- `supabase/migrations`: टेबल, सुरक्षा नियम, २४ तासांत ५ नोंदींची मर्यादा

## लोकांसाठी खुलं करण्यापूर्वी
- [ ] तिन्ही पत्रांतला कायद्याचा मजकूर वकिलाकडून तपासणे
- [ ] P/East वॉर्डचा ईमेल फोनवर विचारणे (डायरीत P/North चाच छापला आहे)
- [ ] खासगी, CBSE आणि माध्यमिक शाळांसाठी योग्य अधिकारी ठरवणे
- [ ] `app/gopniyata/page.js` मध्ये संपर्क ईमेल भरणे
- [ ] MARG ची लिंक भारतातून उघडून तपासणे

आठवण Google Calendar मधून ठेवली जाते. `complaint_contacts` टेबल SMS/WhatsApp साठी राखीव आहे; सध्या ॲप मोबाईल नंबर मागत नाही.
