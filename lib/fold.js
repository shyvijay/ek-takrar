/** शोधासाठी शुद्धलेखनातले छोटे फरक दुर्लक्षित: ह्रस्व/दीर्घ, अनुस्वार, ण/न, ळ/ल, श/ष/स. दिसणारं नाव कधीच बदलत नाही. */
export const fold = (t) => t.toLowerCase().normalize('NFD').replace(/[\u200b-\u200d\u093c]/g, '').replace(/[नमणङञ]्(?=[क-ह])/g, '').replace(/[ंँ]/g, '')
  .replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ई/g, 'इ').replace(/ऊ/g, 'उ').replace(/ण/g, 'न').replace(/ळ/g, 'ल').replace(/[शष]/g, 'स').replace(/ॉ/g, 'ा').replace(/ऑ/g, 'आ').replace(/ॅ/g, '').replace(/ॲ/g, 'अ');
/** fold + मोकळ्या जागा आणि विरामचिन्हं काढून: दोन नावं जुळतात का ते बघायला */
export const flat = (t) => fold(t).replace(/[\s.,\-/()]/g, '');
