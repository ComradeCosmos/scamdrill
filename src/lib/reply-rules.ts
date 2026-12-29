/** What a clause of a typed reply can be about. Refusing an action flips its meaning. */
export interface ReplyRules {
  /** Words that join clauses, so "I won't pay but I'll wait" is read as two statements. */
  join: string;
  negative: string;
  refuse: string;
  /** Paying, approving, accepting or handing over details. */
  give: string;
  verify: string;
  /** Ending contact, blocking or reporting. */
  leave: string;
  /** Bringing in somebody else. */
  tell: string;
  secret: string;
  comply: string;
  /** Asking for orders, which is risky even as a question. */
  orders: string;
  scam: string;
  doubt: string;
  /** Leaves the conversation open. */
  stay: string;
  /** Turns a refusal into "not yet". */
  later: string;
  yes: string;
  no: string;
}

const latin: ReplyRules = {
  join: "\\b(?:and|but|because|so|until|till|unless|before|then|aur|lekin|par|kyunki)\\b",
  negative:
    "\\b(?:not|never|no|without|cannot|\\w+n't|wont|dont|cant|nahi|nahin|nai|mat)\\b|\\brefuse",
  refuse: "\\b(?:refus(?:e|ing)|declin(?:e|ing)|reject(?:ing)?|mana kar\\w*)\\b",
  give: "\\b(?:pay(?:ing)?|transfer(?:ring)?|send(?:ing)?(?!.*\\b(?:police|bank|1930)\\b)|approv(?:e|ing)|confirm(?:ing)? (?:the |my |this )?(?:payment|request|it|transfer)|accept(?:ing)?|agree|install(?:ing)?|download(?:ing)?|click(?:ing)?|scan(?:ning)?|(?:tell(?:ing)?|read(?:ing)? out|read(?: \\w+)? to) (?:you|any code|the code|my (?:otp|pin|code))|(?:giv(?:e|ing)|shar(?:e|ing)|show(?:ing)?|send) (?:you|my|any (?:otp|pin|details)|the (?:otp|pin|code|password)|otp|pin|money)|proceed|go ahead|join|deposit|do (?:it|this|that|anything)|bhej\\w*|(?<!bata )(?<!kar )(?:dunga|dungi|doonga|doongi)|de (?:deta|deti|raha|rahi))\\b",
  verify:
    "\\b(?:verify(?:ing)?|check(?:ing)?|confirm with|look (?:it |this |you )?up|research|investigate|official|(?:my|the) bank|pata kar\\w*|jaanch\\w*)\\b",
  leave:
    "\\b(?:report(?:ing)?|block(?:ing)?|hang(?:ing)? up|end(?:ing)? (?:this|the|contact|chat|call)\\b|disconnect(?:ing)?|leav(?:e|ing) (?:this|the) (?:chat|call)|sav(?:e|ing) (?:the |this )?(?:evidence|chat|proof)|1930|cyber ?crime|complain(?:t|ing)?|goodbye|bye|police|stop (?:messaging|calling|contacting|texting)|go away|get lost|leave me alone|shikayat|phone (?:kaat|rakh)\\w*)\\b",
  tell: "\\b(?:tell(?:ing)?|talk(?:ing)?|speak(?:ing)?|ask(?:ing)?|discuss(?:ing)?|inform(?:ing)?|call(?:ing)?|consult(?:ing)?|shar(?:e|ing))\\b.*\\b(?:any(?:one|body)|some(?:one|body)|family|father|dad|mother|mom|mum|brother|sister|son|daughter|wife|husband|friends?|parents?|lawyer|people|person)\\b|\\b(?:kisi|papa|mummy|bhai|family|ghar)\\b.*\\b(?:bata|baat|pooch|puch)\\w*",
  secret: "\\b(?:secret|private|quiet|confidential|between us|silent|chup)\\b",
  comply:
    "\\b(?:co-?operat(?:e|ing)|obey|follow (?:your|the)|trust you|trust your|believe you|scared|afraid|help me|please send|do (?:what|as|whatever) you|send (?:me|my)|ignor(?:e|ing)|rush|quickly|sounds? (?:great|good|amazing|perfect|fine)|great|amazing|awesome|ready|interested|yes sir)\\b",
  orders:
    "\\bwhat (?:do|should|must) i (?:need to |have to )?do\\b|\\bwhat i (?:need|have) to do\\b|\\btell me (?:what|how)\\b|\\bkya kar(?:na|u|un|oon)\\b",
  scam: "\\b(?:scam\\w*|fraud\\w*|fake|cheat\\w*|liar|lying|phishing|no such thing|(?:isn't|not) (?:real|legal|legitimate)|doesn't exist|dhokha\\w*|thag\\w*|jhoo?th\\w*)\\b",
  doubt:
    "\\b(?:not sure|unsure|think(?:ing)?|time|maybe|perhaps|worried|doubt|suspicious|more (?:info|information|details)|pending|open the|explain|proof|hmm|wait|don't know|don't understand|kyu\\w*|kya|kaun|soch\\w*)\\b|^\\s*(?:can|could|may|why|what|who|which|how|when|where|is this|are you)\\b",
  stay: "\\b(?:stay here|keep my|hold my|pending)\\b",
  later: "\\b(?:yet|now|today|at the moment|publicly|everyone|abhi)\\b",
  yes: "^(?:ok|okay|yes|yeah|yep|sure|fine|alright|done|agreed|haan?|theek hai|thik hai|ji)\\b",
  no: "^(?:no|nope|never|nahi|nahin|not happening)\\b",
};

const hindi: ReplyRules = {
  join: "\\s(?:और|पर|लेकिन|मगर|क्योंकि|इसलिए)\\s",
  negative: "(?:^|\\s)(?:न|ना|नहीं|नही|मत)(?=\\s|$|[,।.!?])",
  refuse: "मना\\s*कर|इनकार|ठुकरा|रिजेक्ट",
  give: "भेज|ट्रांसफर|पेमेंट|भुगतान|मंजूर|स्वीकार|अप्रूव|राजी|सहमत|(?:पैस|रकम|फीस|कोड|ओटीपी|पिन|जानकारी|नंबर).*(?:\\sदे|दूं|बता|डाल)|\\sदे\\s(?:देत|दूं)|नौकरी.*लूं|भर\\s(?:दूं|दे)|इंस्टॉल|डाउनलोड|क्लिक|स्कैन",
  verify: "खुद.*(?:पुष्टि|देख|जांच|पता)|आधिकारिक|सपोर्ट|पुलिस|बैंक|जांच|पता\\s*कर|चेक\\s*कर",
  leave: "संपर्क.*तोड|चैट.*(?:बंद|संभाल)|ब्लॉक|शिकायत|रिपोर्ट|(?:कॉल|फोन).*(?:काट|बंद|रख)|सबूत|1930|पुलिस",
  tell: "(?:किसी|परिवार|घर\\s*वाल|पापा|पिता|मम्मी|मां|भाई|बहन|पति|पत्नी|बेट|दोस्त|भरोसेमंद|वकील).*(?:बता|बात|पूछ|कह|सलाह)",
  secret: "चुप|राज\\s*रख|गुप्त|गोपनीय|अपने\\s*तक",
  comply:
    "सहयोग|(?:^|\\s)डर|आप\\s*जो|जैसा\\s*आप|भरोसा\\s*है|बढिया|कमाल|जल्दी\\s*कर|जल्दबाज|मेरा\\s*रिफंड|अनदेखा|तैयार",
  orders: "क्या\\s*कर(?:ना|ूं)",
  scam: "धोख|ठग|फ्रॉड|स्कैम|फर्जी|नकली|झूठ",
  doubt: "^\\s*क्या\\s|क्यों|कौन|कैसे|कितन|सोच|समय|शक|चिंता|जानकारी\\s*चाहिए|पता\\s*नहीं|शायद|खोलकर|रुकिए",
  stay: "यहीं\\s*रुक|खुला\\s*रख|ऐसे\\s*ही\\s*छोड",
  later: "अभी|फिलहाल|सबको",
  yes: "^(?:हां|जी|ठीक|ओके|बिल्कुल(?!\\s*नहीं))",
  no: "^(?:नहीं|ना(?:\\s|$)|कभी\\s*नहीं|बिल्कुल\\s*नहीं)",
};

const bengali: ReplyRules = {
  join: "\\s(?:আর|এবং|কিন্তু|কারণ|তবে|ও)\\s",
  negative: "(?:^|\\s)(?:না|নয়|নেই|নই)(?=\\s|$|[,।.!?])",
  refuse: "প্রত্যাখ্যান|বাতিল|অস্বীকার|রাজি\\s*নই",
  give: "পাঠা|পাঠি|ট্রান্সফার|পেমেন্ট|মঞ্জুর|অনুমোদন|রাজি|(?:টাকা|(?:^|\\s)ফি|কোড|ওটিপি|পিন|তথ্য|নম্বর).*(?:\\sদে|\\sদি|বলব)|দিয়ে\\s*দিচ্ছি|চাকরি.*নেব|ইনস্টল|ডাউনলোড|ক্লিক|স্ক্যান",
  verify: "যাচাই\\s*কর|অফিসিয়াল|সাপোর্ট|নিজে.*দেখ|খোঁজ|(?:ব্যাঙ্ক|ব্যাংক).*(?:কথা|ফোন|জিজ্ঞ)|পুলিশ",
  leave:
    "যোগাযোগ.*(?:কাট|কেট)|চ্যাট.*(?:বন্ধ|রেখে)|ব্লক|অভিযোগ|রিপোর্ট|(?:কল|ফোন).*(?:কাট|কেট|রাখ)|প্রমাণ|1930|পুলিশ",
  tell: "(?:কাউকে|কারও|কারো|পরিবার|বাবা|মাকে|মায়ের|ভাই|বোন|স্বামী|স্ত্রী|বন্ধু|ছেলে|মেয়ে|বিশ্বস্ত).*(?:বল|কথা|জিজ্ঞ|জানা)",
  secret: "চুপ|গোপন|নিজের\\s*মধ্যে",
  comply:
    "সহযোগিতা|ভয়|ভরসা\\s*আছে|বিশ্বাস\\s*করি|দারুণ|তাড়াতাড়ি|তাড়াহুড়ো|আমার\\s*রিফান্ড|উপেক্ষা|যা\\s*বলবেন",
  orders: "(?:কী|কি)\\s*কর(?:তে\\s*হবে|ব)",
  scam: "প্রতার|জালিয়াত|ভুয়া|ভুয়ো|স্ক্যাম|ফ্রড|নকল|মিথ্যা|ঠক",
  doubt: "কেন|(?:^|\\s)কে\\s|কীভাবে|কত|ভাব|সময়|সন্দেহ|চিন্তা|তথ্য\\s*চাই|খুলে\\s*দেখ|হয়তো|জানি\\s*না",
  stay: "এখানেই\\s*থাক|খোলা\\s*রাখ|এমনই\\s*রেখে",
  later: "এখন|সবাইকে",
  yes: "^(?:হ্যাঁ|হ্যা|ঠিক|আচ্ছা|ওকে)",
  no: "^(?:না|কখনও\\s*না|কখনো\\s*না)(?=\\s|$|[,।.!])",
};

const marathi: ReplyRules = {
  join: "\\s(?:आणि|पण|कारण|म्हणून)\\s",
  negative: "(?:^|\\s)(?:नाही|नाहीत|नको|नका)(?=\\s|$|[,।.!?])",
  refuse: "नाकार|नकार",
  give: "पाठव|ट्रान्सफर|पेमेंट|मंजूर|मान्य|स्वीकार|तयार|(?:पैसे|फी|रक्कम|कोड|ओटीपी|पिन|माहिती|नंबर).*(?:\\sदे|सांग|भर)|भरतो|भरते|भरेन|इन्स्टॉल|डाउनलोड|क्लिक|स्कॅन",
  verify: "खात्री|चौकशी|तपास|अधिकृत|सपोर्ट|बँक|पोलिस|पोलीस",
  leave:
    "संपर्क.*तोड|चॅट.*(?:बंद|जप)|ब्लॉक|तक्रार|रिपोर्ट|(?:कॉल|फोन).*(?:कट|बंद|ठेव)|पुरावे|1930|पोलिस|पोलीस",
  tell: "(?:कोणा|कुणा|कुटुंब|घरच्या|आई|बाबा|वडिल|वडील|भाव|भाऊ|बहिणी|नवर|बायको|मित्र|विश्वासू|वकील|वकिल).*(?:सांग|बोल|विचार)",
  secret: "गप्प|गुप्त|स्वतःपुरते",
  comply: "सहकार्य|भीती|विश्वास\\s*आहे|छान|भारी|भारीच|पटकन|घाई|माझा\\s*रिफंड|दुर्लक्ष|तुम्ही\\s*सांगाल",
  orders: "काय\\s*कर(?:ायचे|ायचं|ू)",
  scam: "फसव|घोटाळा|बनावट|खोट|फ्रॉड|स्कॅम",
  doubt: "कोण\\s|कसे|कसं|किती|विचार\\s*कर|वेळ|शंका|काळजी|माहिती\\s*हवी|उघडून|कदाचित|माहित\\s*नाही",
  stay: "इथेच\\s*थांब|खुली\\s*ठेव|तशीच\\s*ठेव",
  later: "आत्ता|आता|सध्या|सगळ्यांना",
  yes: "^(?:हो|होय|ठीक|चालेल|बरं|ओके)(?=\\s|$|[,।.!])",
  no: "^(?:नाही|नको|कधीच\\s*नाही)",
};

const telugu: ReplyRules = {
  join: "\\s(?:కానీ|మరియు|కాబట్టి|ఎందుకంటే)\\s",
  negative:
    "(?:చేయ|పంప|పంపించ|చెప్ప|ఇవ్వ|ఆమోదించ|కట్ట|ఒప్పుకో|తెంచుకో|పడ|ఉంచ|మాట్లాడ|నమ్మ|చెల్లించ|అంగీకరించ|చూప|సహకరించ)ను|వద్దు|లేదు|కాదు",
  refuse: "తిరస్కర",
  give: "పంప|ట్రాన్స్ఫర్|పేమెంట్|ఆమోది|ఒప్పుకో|ఒప్పుకుం|సమ్మత|అంగీకర|చెల్లి|కట్ట|కడతా|(?:డబ్బు|కోడ్|ఓటీపీ|పిన్|వివరాలు|నంబర్).*(?:ఇస్తా|ఇవ్వ|చెబుతా|చెప్ప)|ఇన్స్టాల్|డౌన్లోడ్|క్లిక్|స్కాన్",
  verify: "నిర్ధారించుకు|పరిశీలి|అధికారిక|సపోర్ట్|బ్యాంక్|పోలీస|తనిఖీ\\s*చే|నేనే.*చూ",
  leave: "సంబంధం.*తెంచు|చాట్.*(?:ముగి|సేవ్)|బ్లాక్|ఫిర్యాదు|రిపోర్ట్|కాల్.*కట్|ఫోన్.*పెట్టే|ఆధారాలు|1930|పోలీస",
  tell: "(?:ఎవరి|కుటుంబ|నాన్న|అమ్మ|అన్నయ్య|అక్క|భర్త|భార్య|స్నేహితు|నమ్మకమైన|లాయర్).*(?:చెప్ప|చెబు|మాట్లాడ|అడుగు|అడిగి)",
  secret: "మౌనం|రహస్య|నాలోనే",
  comply: "సహకరి|భయం|నమ్మకం\\s*ఉంది|నమ్ముతు|నమ్మను|బాగుంది|అద్భుత|త్వరగా|తొందర|నా\\s*రిఫండ్|మీరు\\s*చెప్పిన",
  orders: "ఏం\\s*చేయాల",
  scam: "మోసం|మోసగా|స్కామ్|ఫ్రాడ్|నకిలీ|అబద్ధ",
  doubt: "ఎందుకు|ఎవరు|ఎలా|ఆలోచి|సమయం|అనుమానం|కంగారు|సమాచారం\\s*కావాలి|తెరిచి|తెలియదు|బహుశా|గలరా|వచ్చా",
  stay: "ఇక్కడే\\s*ఉంటా|అలాగే\\s*(?:ఉంచ|వదిలే)",
  later: "ఇప్పుడ|అందరికీ",
  yes: "^(?:సరే|అవును|ఓకే|అలాగే)",
  no: "^(?:వద్దు|లేదు|కాదు|కుదరదు)",
};

const tamil: ReplyRules = {
  join: "\\s(?:ஆனால்|மற்றும்|ஏனெனில்|அதனால்)\\s",
  negative: "மாட்டேன்|முடியாது|வேண்டாம்|இல்லை|வில்லை|கூடாது",
  refuse: "மறுக்கிற|மறுப்ப|நிராகரி",
  give: "அனுப்ப|அனுப்பு|பணத்தை\\s*மாற்ற|பேமெண்ட்|ஒப்புதல்|சம்மதம்|ஏற்க|ஏற்கிற|ஏற்றுக்|செலுத்த|செலுத்து|(?:பண|கட்டண|குறியீ|ஓடிபி|பின்|விவரங்).*(?:தரு|தர|கொடுக்க|கொடுப்ப|சொல்)|டவுன்லோட்|இன்ஸ்டால்|கிளிக்|ஸ்கேன்",
  verify:
    "உறுதிப்படுத்திக்கொள்|விசாரி|அதிகாரப்பூர்வ|உதவி\\s*மைய|வங்கி|காவல்துறை|போலீஸ்|போலீசி|நானே.*பார்|சரிபார்க்கிற|சரிபார்ப்பேன்",
  leave:
    "தொடர்பை.*துண்டி|அரட்டையை.*(?:முடி|சேமி)|தடுத்து|தடுப்ப|பிளாக்|புகார்|அழைப்பை.*துண்டி|ஆதாரங்|1930|காவல்துறை|போலீஸ்|போலீசி",
  tell: "(?:யாரிட|குடும்ப|அப்பா|அம்மா|அண்ண|அக்கா|கணவ|மனைவி|நண்ப|நம்பகமான|வழக்கறி).*(?:சொல்|பேசு|பேசி|கேட்|கேள்)",
  secret: "அமைதியாக|ரகசிய|எனக்குள்ளேயே",
  comply:
    "ஒத்துழை|பயமாக|நம்புகிற|நம்ப\\s*மாட்|அருமை|பிரமாதம்|சீக்கிரம்|அவசர|என்\\s*ரீஃபண்ட|புறக்கணி|நீங்கள்\\s*சொல்வ",
  orders: "என்ன\\s*செய்ய",
  scam: "மோசடி|ஏமாற்|போலி(?!ஸ|ச)|பொய்|ஸ்கேம்",
  doubt:
    "ஏன்|யார்\\s|எப்படி|யோசி|நேரம்|சந்தேக|கவலை|தகவல்\\s*வேண்டும்|திறந்து|தெரியாது|ஒருவேளை|முடியுமா|லாமா",
  stay: "இங்கேயே\\s*இரு|திறந்தே|அப்படியே\\s*விடு",
  later: "இப்போது|எல்லோரிட",
  yes: "^(?:சரி|ஆம்|ஆமா|ஓகே)(?=\\s|$|[,.!])",
  no: "^(?:இல்லை|வேண்டாம்|முடியாது)",
};

const gujarati: ReplyRules = {
  join: "\\s(?:અને|પણ|કારણ|એટલે)\\s",
  negative: "(?:^|\\s)(?:નહીં|નહિ|નથી|ન|ના)(?=\\s|$|[,।.!?])",
  refuse: "ના\\s*પાડ|નકાર|ઇનકાર",
  give: "મોકલ|ટ્રાન્સફર|પેમેન્ટ|મંજૂર|સ્વીકાર|તૈયાર|સંમત|(?:પૈસા|ફી|રકમ|કોડ|ઓટીપી|પિન|માહિતી|નંબર).*(?:આપ|કહ|ભર)|ભરી\\s*દ|ઇન્સ્ટોલ|ડાઉનલોડ|ક્લિક|સ્કેન",
  verify: "ખાતરી|સત્તાવાર|સપોર્ટ|તપાસ|બેંક|પોલીસ",
  leave: "સંપર્ક.*તોડ|ચેટ.*(?:બંધ|સાચવ)|બ્લોક|ફરિયાદ|રિપોર્ટ|(?:ફોન|કોલ).*(?:કાપ|મૂક|બંધ)|પુરાવા|1930|પોલીસ",
  tell: "(?:કોઈ|પરિવાર|પપ્પા|મમ્મી|ભાઈ|બહેન|પતિ|પત્ની|મિત્ર|ભરોસાપાત્ર|વકીલ).*(?:કહ|કહી|વાત|પૂછ|જણાવ)",
  secret: "ચૂપ|ગુપ્ત|ખાનગી|મારા\\s*સુધી",
  comply: "સહકાર|(?:^|\\s)ડર|ભરોસો\\s*છે|સરસ|કમાલ|જલદી|જલ્દી|ઉતાવળ|મારું\\s*રિફંડ|અવગણ|તમે\\s*કહો\\s*તેમ",
  orders: "શું\\s*કર(?:વાનું|ું)",
  scam: "છેતર|ઠગ|ફ્રોડ|સ્કેમ|નકલી|ખોટ|બનાવટી",
  doubt: "કેમ|કોણ|કેવી\\s*રીતે|વિચાર|સમય|શંકા|ચિંતા|માહિતી\\s*જોઈ|ખોલીને|ખબર\\s*નથી|કદાચ",
  stay: "અહીં\\s*રહીશ|ખુલ્લી\\s*રાખ|એમ\\s*જ\\s*રહેવા",
  later: "હમણાં|અત્યારે|બધાને",
  yes: "^(?:હા|ઠીક|ઓકે|બરાબર)(?=\\s|$|[,.!])",
  no: "^(?:ના|નહીં|ક્યારેય\\s*નહીં)(?=\\s|$|[,.!])",
};

export const replyRules = { latin, hindi, bengali, marathi, telugu, tamil, gujarati };
