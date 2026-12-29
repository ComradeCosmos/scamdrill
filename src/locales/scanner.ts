/** Titles and explanations produced by the message checker: [Hindi, Gujarati]. */
export const scannerText: Record<string, readonly [string, string]> = {
  "Link goes to a raw number address": [
    "लिंक सिर्फ़ नंबरों वाले पते पर जाता है",
    "લિંક ફક્ત નંબરવાળા સરનામે જાય છે",
  ],
  "Real companies use named websites. A numeric address hides who runs the site.": [
    "असली कंपनियाँ नाम वाली वेबसाइट इस्तेमाल करती हैं। नंबर वाला पता छिपाता है कि साइट किसकी है।",
    "સાચી કંપનીઓ નામવાળી વેબસાઇટ વાપરે છે. નંબરવાળું સરનામું છુપાવે છે કે સાઇટ કોની છે.",
  ],
  "Link hides its real destination": ["लिंक अपनी असली जगह छिपाता है", "લિંક તેનું સાચું સ્થાન છુપાવે છે"],
  "Everything before the @ is decoration. This link really opens {host}.": [
    "@ से पहले का हिस्सा सिर्फ़ दिखावा है। यह लिंक असल में {host} खोलता है।",
    "@ પહેલાંનો ભાગ ફક્ત દેખાડો છે. આ લિંક ખરેખર {host} ખોલે છે.",
  ],
  "Link uses look-alike characters": ["लिंक में मिलते-जुलते अक्षर हैं", "લિંકમાં મળતા આવતા અક્ષરો છે"],
  "Letters from other alphabets can imitate a familiar name. Type the address yourself instead.": [
    "दूसरी लिपि के अक्षर जाने-पहचाने नाम की नकल कर सकते हैं। पता खुद टाइप कीजिए।",
    "બીજી લિપિના અક્ષરો જાણીતા નામની નકલ કરી શકે છે. સરનામું જાતે ટાઇપ કરો.",
  ],
  "Link imitates {brand}": ["लिंक {brand} की नकल करता है", "લિંક {brand}ની નકલ કરે છે"],
  "It uses the name, but {domain} is not on our list of {brand} websites. Open the official app or type the address yourself.":
    [
      "इसमें नाम तो है, पर {domain} हमारी {brand} वेबसाइटों की सूची में नहीं है। आधिकारिक ऐप खोलिए या पता खुद टाइप कीजिए।",
      "તેમાં નામ તો છે, પણ {domain} અમારી {brand} વેબસાઇટની યાદીમાં નથી. સત્તાવાર એપ ખોલો અથવા સરનામું જાતે ટાઇપ કરો.",
    ],
  "It uses a misspelling of the name, but {domain} is not on our list of {brand} websites. Open the official app or type the address yourself.":
    [
      "इसमें नाम की गलत वर्तनी है। {domain} हमारी {brand} वेबसाइटों की सूची में नहीं है। आधिकारिक ऐप खोलिए या पता खुद टाइप कीजिए।",
      "તેમાં નામની ખોટી જોડણી છે. {domain} અમારી {brand} વેબસાઇટની યાદીમાં નથી. સત્તાવાર એપ ખોલો અથવા સરનામું જાતે ટાઇપ કરો.",
    ],
  "Shortened link": ["छोटा किया हुआ लिंक", "ટૂંકી કરેલી લિંક"],
  "A short link hides where it leads until you open it.": [
    "छोटा लिंक खोलने तक यह छिपाता है कि वह कहाँ जाएगा।",
    "ટૂંકી લિંક ખોલો નહીં ત્યાં સુધી ક્યાં જશે એ છુપાવે છે.",
  ],
  "Unusual web ending ({ending})": [
    "वेबसाइट का असामान्य अंत ({ending})",
    "વેબસાઇટનો અસામાન્ય અંત ({ending})",
  ],
  "Cheap endings like this are often used for short-lived scam sites.": [
    "ऐसे सस्ते नाम अक्सर कुछ दिन चलने वाली ठगी की साइटों में इस्तेमाल होते हैं।",
    "આવાં સસ્તાં નામ ઘણીવાર થોડા દિવસ ચાલતી ઠગાઈની સાઇટમાં વપરાય છે.",
  ],
  "Link downloads an Android app": [
    "लिंक एक Android ऐप डाउनलोड करता है",
    "લિંક એક Android એપ ડાઉનલોડ કરે છે",
  ],
  "Apps from messages can read your SMS and OTPs. Install only from the Play Store.": [
    "मैसेज से आए ऐप आपके SMS और OTP पढ़ सकते हैं। ऐप सिर्फ़ Play Store से लीजिए।",
    "મેસેજમાંથી આવેલી એપ તમારા SMS અને OTP વાંચી શકે છે. એપ ફક્ત Play Store પરથી લો.",
  ],
  "Link is not encrypted": ["लिंक सुरक्षित (एन्क्रिप्टेड) नहीं है", "લિંક સુરક્ષિત (એન્ક્રિપ્ટેડ) નથી"],
  "The address starts with http, not https. Do not enter details on it.": [
    "पता https से नहीं, http से शुरू होता है। इस पर अपनी जानकारी न भरें।",
    "સરનામું httpsથી નહીં, httpથી શરૂ થાય છે. તેના પર તમારી માહિતી ન ભરો.",
  ],
  "Claims a “digital arrest”": ["“डिजिटल अरेस्ट” का दावा", "“ડિજિટલ અરેસ્ટ”નો દાવો"],
  "No Indian police force arrests people over a call or chat. This is always a scam.": [
    "भारत की कोई पुलिस कॉल या चैट पर गिरफ़्तार नहीं करती। यह हमेशा ठगी है।",
    "ભારતની કોઈ પોલીસ કોલ કે ચેટ પર ધરપકડ કરતી નથી. આ હંમેશા ઠગાઈ છે.",
  ],
  "Asks you to approve something to receive money": [
    "पैसे पाने के लिए कुछ मंज़ूर करने को कहता है",
    "પૈસા મેળવવા કંઈક મંજૂર કરવાનું કહે છે",
  ],
  "You never need a UPI PIN, QR scan or approval to receive money. Those only send it.": [
    "पैसे पाने के लिए UPI पिन, QR स्कैन या मंज़ूरी कभी नहीं चाहिए। इनसे सिर्फ़ पैसे जाते हैं।",
    "પૈસા મેળવવા UPI પિન, QR સ્કેન કે મંજૂરીની ક્યારેય જરૂર નથી. તેનાથી ફક્ત પૈસા જાય છે.",
  ],
  "Mentions a screen-sharing app": ["स्क्रीन शेयर करने वाले ऐप का ज़िक्र", "સ્ક્રીન શેર કરતી એપનો ઉલ્લેખ"],
  "Screen sharing lets a stranger see your OTPs and control your phone.": [
    "स्क्रीन शेयर करने से अनजान व्यक्ति आपके OTP देख सकता है और फ़ोन चला सकता है।",
    "સ્ક્રીન શેર કરવાથી અજાણી વ્યક્તિ તમારા OTP જોઈ શકે છે અને ફોન ચલાવી શકે છે.",
  ],
  "Asks you to install an app": ["ऐप इंस्टॉल करने को कहता है", "એપ ઇન્સ્ટોલ કરવાનું કહે છે"],
  "Install apps only from the official store, after searching for them yourself.": [
    "ऐप सिर्फ़ आधिकारिक स्टोर से, खुद ढूँढकर इंस्टॉल कीजिए।",
    "એપ ફક્ત સત્તાવાર સ્ટોર પરથી, જાતે શોધીને ઇન્સ્ટોલ કરો.",
  ],
  "Asks for a fee up front": ["पहले फीस माँगता है", "પહેલાં ફી માંગે છે"],
  "Paying first to unlock a job, prize, loan or parcel is a classic scam pattern.": [
    "नौकरी, इनाम, लोन या पार्सल के लिए पहले पैसे माँगना ठगी का पुराना तरीका है।",
    "નોકરી, ઇનામ, લોન કે પાર્સલ માટે પહેલાં પૈસા માંગવા એ ઠગાઈની જૂની રીત છે.",
  ],
  "Asks you to move money to a “safe” account": [
    "पैसे किसी “सुरक्षित” खाते में डालने को कहता है",
    "પૈસા કોઈ “સુરક્ષિત” ખાતામાં નાખવાનું કહે છે",
  ],
  "No bank or agency asks you to transfer money to protect or verify it.": [
    "कोई बैंक या एजेंसी सुरक्षा या जाँच के लिए पैसे ट्रांसफर नहीं करवाती।",
    "કોઈ બેંક કે એજન્સી સુરક્ષા કે ચકાસણી માટે પૈસા ટ્રાન્સફર કરાવતી નથી.",
  ],
  "Offers unexpected money or a prize": ["अचानक पैसे या इनाम का लालच", "અચાનક પૈસા કે ઇનામની લાલચ"],
  "A surprise reward is bait to stop you from checking.": [
    "अचानक मिला इनाम आपको जाँच करने से रोकने का चारा है।",
    "અચાનક મળેલું ઇનામ તમને તપાસ કરતાં રોકવાની લાલચ છે.",
  ],
  "Promises easy or guaranteed income": ["आसान या पक्की कमाई का वादा", "સહેલી કે પાકી કમાણીનું વચન"],
  "High pay for little work, or guaranteed returns, is how job and investment scams start.": [
    "कम काम में मोटी कमाई या पक्के मुनाफ़े से ही नौकरी और निवेश की ठगी शुरू होती है।",
    "ઓછા કામમાં મોટી કમાણી કે પાકા નફાથી જ નોકરી અને રોકાણની ઠગાઈ શરૂ થાય છે.",
  ],
  "Creates a rush": ["जल्दबाज़ी करवाता है", "ઉતાવળ કરાવે છે"],
  "A short deadline is there to stop you from checking with someone.": [
    "कम समय इसलिए दिया जाता है ताकि आप किसी से पूछ न सकें।",
    "ઓછો સમય એટલે અપાય છે કે તમે કોઈને પૂછી ન શકો.",
  ],
  "Threatens to cut something off": ["कोई सेवा बंद करने की धमकी", "કોઈ સેવા બંધ કરવાની ધમકી"],
  "Fear of losing an account or service pushes people to act before verifying.": [
    "खाता या सेवा खोने के डर से लोग बिना जाँचे कदम उठा लेते हैं।",
    "ખાતું કે સેવા ગુમાવવાના ડરથી લોકો તપાસ્યા વગર પગલું ભરે છે.",
  ],
  "Threatens legal trouble": ["कानूनी कार्रवाई की धमकी", "કાનૂની કાર્યવાહીની ધમકી"],
  "Police and courts do not settle cases over chat. Verify at a station or on an official number.":
    [
      "पुलिस और अदालत चैट पर मामले नहीं निपटाते। थाने में या आधिकारिक नंबर पर पुष्टि कीजिए।",
      "પોલીસ અને કોર્ટ ચેટ પર કેસ પતાવતા નથી. પોલીસ સ્ટેશનમાં કે સત્તાવાર નંબર પર ખાતરી કરો.",
    ],
  "Asks you to return a “mistaken” payment": [
    "गलती से भेजे पैसे लौटाने को कहता है",
    "ભૂલથી મોકલેલા પૈસા પાછા માંગે છે",
  ],
  "Check your own bank statement first. If money really arrived, let your bank reverse it.": [
    "पहले अपना बैंक स्टेटमेंट देखें। पैसे सच में आए हों, तो वापसी बैंक के ज़रिए ही करें।",
    "પહેલા તમારું બેંક સ્ટેટમેન્ટ જુઓ. પૈસા ખરેખર આવ્યા હોય, તો બેંક મારફતે જ પાછા કરો.",
  ],
  "Promises money that is too good to be true": [
    "यकीन से परे कमाई या इनाम का वादा",
    "માની ન શકાય એવી કમાણી કે ઇનામનું વચન",
  ],
  "Strangers do not give away prizes, sure profits or pay for likes. What you pay first is what they take.":
    [
      "अनजान लोग इनाम, पक्का मुनाफा या लाइक के पैसे नहीं देते। आप पहले जो देते हैं, वही वे ले जाते हैं।",
      "અજાણ્યા લોકો ઇનામ, પાકો નફો કે લાઇકના પૈસા આપતા નથી. તમે પહેલા જે ચૂકવો છો, તે જ તેઓ લઈ જાય છે.",
    ],
  "Says a relative urgently needs money": [
    "कहता है कि किसी अपने को तुरंत पैसे चाहिए",
    "કહે છે કે કોઈ સ્વજનને તાત્કાલિક પૈસા જોઈએ છે",
  ],
  "Scammers pretend to be family in trouble. Call the person on the number you already have.": [
    "ठग मुसीबत में फंसे रिश्तेदार बन जाते हैं। उस व्यक्ति को उसी नंबर पर कॉल करें जो आपके पास पहले से है।",
    "ઠગો મુશ્કેલીમાં ફસાયેલા સ્વજન બને છે. તમારી પાસે પહેલેથી છે એ નંબર પર તે વ્યક્તિને કોલ કરો.",
  ],
  "Tells you to stay on the call": ["कॉल पर बने रहने को कहता है", "કોલ પર જ રહેવા કહે છે"],
  "Keeping you on the line stops you from checking with anyone. You can always hang up.": [
    "आपको कॉल पर रोककर वे किसी से पूछने नहीं देते। आप कभी भी कॉल काट सकते हैं।",
    "તમને કોલ પર રોકી રાખીને તેઓ કોઈને પૂછવા દેતા નથી. તમે ગમે ત્યારે કોલ કાપી શકો છો.",
  ],
  "Asks for card or bank details": ["कार्ड या बैंक की जानकारी मांगता है", "કાર્ડ કે બેંકની વિગતો માંગે છે"],
  "Open the company’s own app to check. Do not enter details from a message.": [
    "जांचने के लिए कंपनी का अपना ऐप खोलें। मैसेज से जाकर जानकारी न भरें।",
    "તપાસવા માટે કંપનીની પોતાની એપ ખોલો. મેસેજમાંથી જઈને વિગતો ન ભરો.",
  ],
  "Uses an official name": ["सरकारी नाम का इस्तेमाल", "સરકારી નામનો ઉપયોગ"],
  "Anyone can type an official title. Contact the agency yourself to check.": [
    "सरकारी पद कोई भी लिख सकता है। खुद उस विभाग से संपर्क करके जाँचिए।",
    "સરકારી હોદ્દો કોઈ પણ લખી શકે છે. જાતે એ વિભાગનો સંપર્ક કરીને તપાસો.",
  ],
  "Tells you to keep it secret": ["बात छिपाने को कहता है", "વાત છુપાવવાનું કહે છે"],
  "Secrecy cuts you off from people who would spot the scam. Tell someone you trust.": [
    "बात छिपाने से आप उन लोगों से दूर हो जाते हैं जो ठगी पहचान लेते। किसी भरोसेमंद को बताइए।",
    "વાત છુપાવવાથી તમે એ લોકોથી દૂર થઈ જાઓ છો જે ઠગાઈ ઓળખી શકે. ભરોસાપાત્ર વ્યક્તિને કહો.",
  ],
  "Asks you to update KYC or ID": ["KYC या पहचान अपडेट करने को कहता है", "KYC કે ઓળખ અપડેટ કરવાનું કહે છે"],
  "Do KYC only inside your bank’s app or at a branch, never through a message.": [
    "KYC सिर्फ़ बैंक के ऐप में या शाखा में कीजिए, मैसेज से कभी नहीं।",
    "KYC ફક્ત બેંકની એપમાં કે શાખામાં કરો, મેસેજથી ક્યારેય નહીં.",
  ],
  "Asks for an OTP, PIN or password": ["OTP, पिन या पासवर्ड माँगता है", "OTP, પિન કે પાસવર્ડ માંગે છે"],
  "Nobody genuine needs these from you. Sharing one can empty your account.": [
    "कोई भी असली व्यक्ति आपसे ये नहीं माँगता। बताने से आपका खाता खाली हो सकता है।",
    "કોઈ પણ સાચી વ્યક્તિ તમારી પાસે આ માંગતી નથી. આપવાથી તમારું ખાતું ખાલી થઈ શકે છે.",
  ],
};
