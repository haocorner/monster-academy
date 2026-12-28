"use strict";
/* ═══════════ 英語：依課本版本跟著學校進度（2026-12-28）═══════════
   單元順序與週次整理自彰化縣、屏東縣、嘉義縣各校公開的課程計畫（康軒 Wonder World、翰林 Here We Go、何嘉仁 Super Fun，3–6 年級）；
   只用單元名稱、週次和教到的句型、單字主題名稱，不使用出版社的課文或題目。複習週、節慶週算在前一個單元。
   南一查不到公開的國小英語課程計畫，選南一、其他或沒選時，看三家課本的共同進度（77 號檔）。1、2 年級英文不是部定課程，不分進度。
   單元寫法：[單元名稱, 第幾週開始, "句型和單字主題代碼"]；代碼名稱在 EN_THEMES。
   一題會有哪些主題由 __enThemes 判斷：p＝句型（沒教過就不能出），v＝單字主題。 */
window.EN_THEMES={
  letter:"字母與發音",greet:"名字與打招呼",age:"年齡與數字",feel:"心情與感覺",look:"外型",what:"這是什麼",toy:"玩具",stat:"文具",color:"顏色",
  animal:"動物",can:"會做的事",family:"家人",job:"職業",weather:"天氣",time:"幾點鐘",pos:"東西在哪裡",room:"家裡的房間",doing:"正在做什麼",
  food:"食物與飲料",want:"想要什麼",fruit:"水果",like:"喜歡什麼",these:"一個和很多個",day:"星期",subj:"科目",have:"有沒有",place:"社區場所",
  going:"要去哪裡",trans:"交通工具",cloth:"衣物",price:"多少錢",whose:"這是誰的",country:"國家",body:"身體",sick:"生病了",would:"點餐",
  routine:"每天的作息",hobby:"休閒活動",dream:"長大想做什麼",was:"昨天在哪裡",past:"過去做的事",season:"季節",many:"有幾個",third:"他和她的動詞加 s",
  adv:"進階文法",more:"常用說法"};
window.EN_BASE=["letter","greet"]; /* 三年級一開始就會用到，都算教過 */
(function(){
var RAW={
"康軒":{
  3:[[["The Birthday Party（年齡）",1,"age"],["Poor Kevin（心情）",5,"feel"],["At B&J's Toys（玩具）",11,"what toy"],["Baby Dragon's Toys（顏色）",15,"color"]],
     [["Funny Animals（動物）",1,"animal"],["Teamwork（會做的事）",6,"can"],["The Monster Parade（家人）",11,"family"],["Jello's Family（職業）",16,"job"]]],
  4:[[["The Big Wind（天氣）",1,"weather"],["Going Back Home（幾點鐘）",5,"time"],["Be Honest（文具）",11,"stat"],["Earthquake Drill（位置）",15,"pos"]],
     [["A Dollhouse for Jello（房間）",1,"room"],["A Video Call from Boka（正在做什麼）",6,"doing"],["Let's Have Lunch!（午餐）",11,"food want"],["At the Zoo（喜歡的動物）",15,"like animal"]]],
  5:[[["The Best Drink（飲料）",1,"food like third"],["Let's Make Fruit Salad（水果）",5,"fruit many third"],["A Fun Day（星期）",11,"day"],["My Favorite Subject（科目）",15,"subj"]],
     [["A Surprise for Jello（社區場所）",1,"place going"],["City Adventure（交通工具）",6,"trans"],["Clothes Shopping for a Wedding（衣物價錢）",11,"cloth price"],["Whose Backpack Is It?（誰的東西）",15,"whose"]]],
  6:[[["Whale Watching（國家）",1,"country"],["Having a Cold（生病）",6,"sick body"],["From Farm to Table（點餐）",11,"would food"],["A Call in the Morning（作息）",15,"routine"]],
     [["The Farewell（昨晚在哪裡）",1,"was"],["Friends Forever（昨天在哪裡）",5,"was place"],["A New Friend（休閒活動）",10,"hobby"],["Kevin's Dream Job（夢想職業）",14,"dream job"]]]},
"翰林":{
  3:[[["What's Your Name?（名字）",1,"greet"],["How Old Are You?（年齡）",7,"age"],["What's This?（文具）",12,"what stat"],["What Color Is It?（顏色）",16,"color"]],
     [["Is That a Dog?（動物）",1,"animal look"],["Can You Swim?（會做的事）",6,"can"],["Who's She?（家人）",11,"family look"],["Is He a Teacher?（職業）",15,"job"]]],
  4:[[["How's the Weather?（天氣）",1,"weather"],["Are You Thirsty?（感覺）",7,"feel"],["What Are These?（很多個）",11,"these fruit food like"],["Do You Want Some Pizza?（食物）",15,"food want"]],
     [["What Time Is It?（幾點鐘）",1,"time"],["What Are You Doing?（正在做什麼）",6,"doing"],["Where Are You?（房間）",11,"room"],["Where's My Hat?（位置）",16,"pos"]]],
  5:[[["What Day Is Today?（星期）",1,"day"],["Do You Have PE Class on Monday?（科目）",7,"subj have third"],["Where Are You Going?（社區場所）",12,"place going"],["How Many Koalas Are There?（數量）",16,"many animal"]],
     [["What's Wrong?（身體部位）",1,"body sick"],["Do You Have a Headache?（生病）",6,"sick"],["What Would You Like for Dinner?（點餐）",10,"would food"],["Whose Backpack Is That?（誰的東西）",15,"whose"]]],
  6:[[["Where Are You From?（國家）",1,"country"],["How Do You Go to School?（交通工具）",7,"trans"],["What Do You Do on Weekends?（休閒活動）",12,"hobby"],["What Time Do You Get Up?（作息）",16,"routine"]],
     [["Where Were You Yesterday?（昨天在哪裡）",1,"was place"],["What Did You Do Last Night?（過去做的事）",5,"past"],["How Much Is the T-shirt?（衣物價錢）",9,"cloth price"],["What's Your Favorite Season?（季節）",12,"season weather"]]]},
"何嘉仁":{
  3:[[["What's Your Name?（名字）",1,"greet"],["How Old Are You?（年齡）",7,"age"],["I'm Tall（外型）",13,"look"],["Are You Happy?（心情）",16,"feel"]],
     [["What's This?（文具）",1,"what stat"],["What Color Is It?（顏色）",5,"color"],["Is It a Bear?（動物）",12,"animal"],["Can You Sing?（會做的事）",14,"can"]]],
  4:[[["Family（家人）",1,"family"],["Jobs（職業）",7,"job"],["Rooms & Location（房間）",14,"room"],["Animals（寵物）",17,"have animal"]],
     [["Toys（很多個玩具）",1,"these toy"],["Positions（位置）",7,"pos"],["Time（幾點鐘）",13,"time"],["Food（喜歡的食物）",16,"food like"]]],
  5:[[["What Day Is Today?（星期）",1,"day"],["What Time Do You...?（作息）",6,"routine"],["How's the Weather?（天氣）",13,"weather"],["Do You Have...Class?（科目）",16,"subj have"]],
     [["Actions（正在做什麼）",1,"doing"],["Sickness（生病）",6,"sick body"],["Places（社區場所）",13,"place going"],["Transportation（交通工具）",16,"trans"]]],
  6:[[["Countries（國家）",1,"country"],["Free Time（休閒活動）",7,"hobby"],["Healthy Eating（食物數量）",14,"many food fruit price"],["Would You Like Some...?（點餐）",17,"would food"]],
     [["Where Were You?（過去在哪裡）",1,"was"],["Museums（過去在哪裡）",6,"was place"],["Dream Jobs（夢想職業）",12,"dream job"],["Whose Is This?（誰的東西）",14,"whose"]]]}
};
var out={};
Object.keys(RAW).forEach(function(p){out[p]={};Object.keys(RAW[p]).forEach(function(g){out[p][g]={};
  RAW[p][g].forEach(function(list,s){out[p][g][s+1]=list.map(function(u,i){return{n:i+1,name:u[0],w:[u[1],i+1<list.length?list[i+1][1]-1:20],t:u[2].split(" ")}})})})});
if(typeof SUBJECT_UNITS!=="undefined")SUBJECT_UNITS["英語"]=out;

/* ── 一題用到哪些句型、哪個單字主題 ── */
var WORDS={
 age:"one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty number numbers",
 feel:"happy sad angry hungry thirsty tired sleepy excited scared bored full worried nervous feeling",
 look:"tall short big small long fat thin heavy cute pretty beautiful strong young old large little new",
 toy:"ball doll robot kite yo-yo puzzle toy toys balloon teddy blocks",
 stat:"book pencil pen eraser ruler marker bag schoolbag backpack notebook crayon crayons desk chair blackboard scissors glue paper pencils books pens rulers erasers",
 color:"red blue green yellow black white pink purple orange brown gray grey color colour colors",
 animal:"cat dog bird fish frog rabbit ox lion tiger bear monkey elephant zebra horse cow pig duck hen chicken sheep goat mouse snake turtle koala kangaroo giraffe panda bee ant butterfly spider animal animals cats dogs birds rabbits lions tigers bears monkeys elephants zebras horses cows pigs ducks whale dolphin shark fox wolf deer insect penguin owl zoo pet pets",
 can:"sing dance draw swim run jump fly climb write walk play sings",
 family:"father mother dad mom brother sister grandfather grandmother grandpa grandma uncle aunt family parents cousin son daughter baby brothers sisters",
 job:"teacher doctor nurse student cook driver farmer singer writer artist dentist engineer firefighter mailman actor actress vet pilot scientist waiter waitress worker chef police officer player job librarian manager soldier businessman reporter baker",
 weather:"sunny rainy cloudy windy hot cold warm cool snowy foggy weather rain snow wind storm typhoon sun cloud",
 time:"o'clock clock thirty forty fifty hour minute noon midnight half quarter",
 pos:"in on under behind between beside above below near next by into",
 room:"bedroom bathroom kitchen living dining room yard garage garden sofa bed door window lamp table house home stairs balcony refrigerator",
 food:"hamburger hamburgers sandwich sandwiches hot-dog pizza rice noodles soup salad bread cake cookie cookies egg eggs milk juice water tea coffee cola soda ice cream candy steak dumplings fries cheese meat beef pork vegetable vegetables breakfast lunch dinner food chocolate butter sugar salt carrot tomato potato corn donut snack restaurant-menu",
 fruit:"apple apples banana bananas orange oranges grape grapes guava guavas papaya papayas pineapple pineapples watermelon watermelons lemon lemons peach peaches mango mangoes strawberry strawberries pear pears fruit fruits cherry",
 day:"sunday monday tuesday wednesday thursday friday saturday weekend week today",
 subj:"math music art pe science english chinese social-studies subject history",
 place:"park library hospital bank bookstore museum supermarket bakery post office restaurant school station store market theater movie temple church bus-stop farm beach airport hotel mall shop police-station gym factory pool",
 trans:"bus train car bike bicycle taxi mrt metro scooter plane airplane boat ship motorcycle truck subway",
 cloth:"dress skirt sweater t-shirt shirt pants shorts sneakers socks coat jacket hat cap shoes jeans gloves scarf uniform glasses clothes boots",
 country:"australia canada france india japan taiwan uk usa america korea spain italy germany england china country thailand brazil",
 body:"eye eyes ear ears nose mouth hand hands arm arms leg legs foot feet head face hair tooth teeth knee shoulder finger toe body neck back stomach",
 sick:"cough fever headache stomachache toothache sore throat runny sick medicine ill flu hurt hurts",
 routine:"breakfast-time homework shower usually always often sometimes never",
 hobby:"hiking camping shopping swimming jogging basketball baseball soccer tennis badminton guitar piano movies tv hobby hobbies weekend-fun fishing",
 season:"spring summer fall autumn winter season seasons",
 greet:"hello hi goodbye bye thanks thank welcome morning afternoon evening night name please sorry"
};
var W={};Object.keys(WORDS).forEach(function(t){WORDS[t].split(" ").forEach(function(w){if(!W[w])W[w]=t})});
/* 中文題幹問單字時，只有答案有英文；句型看題幹和正解的英文合起來。順序不影響，符合的都算 */
var PAST="went saw ate came took made had got ran swam drank bought gave wrote slept told said found lost won met felt brought thought caught taught flew drew sang began broke built fell forgot heard kept knew rode sent sat spoke stood wore woke spent grew did didn't".split(" "),P={};
PAST.forEach(function(w){P[w]=1});
var ED=/\b(?!(?:bed|red|need|seed|feed|speed|weed|tired|bored|excited|interested|worried|scared|surprised|hundred|used|united|ted|fred|shed|sled|indeed|naked|crowded|married|closed|recycled|crooked)\b)[a-z]{2,}ed\b/;
var RULES=[
 ["adv",/\b(than|bigger|taller|smaller|faster|older|younger|better|best|worse|worst|more \w+ than|as \w+ as|most|\w{3,}(?:gg|ll|rt|st|ng|nd|ck|av|ss|ow|ap|in|at|ld)i?est)\b/],
 ["adv",/\b(have|has|had|haven't|hasn't) (?:\w+ )?(?:been|seen|gone|done|eaten|finished|lived|visited|read|had|learned|written|\w{3,}ed)\b|\b(ever|already|since)\b/],
 ["adv",/\b(will|won't|would rather|used to|going to (?:be|do|go|have|play|visit|eat|see|buy|make|watch|study|rain|take|help|clean|cook|read|swim)|had better|might|if|unless|although|though|however|whether|while|too \w+ to|neither|either|instead)\b|\b(?:boy|girl|man|woman|people|person|book|one) (?:who|which|that) \w+/],
 ["more",/\b(because|must|should|shouldn't|could|until|enough|before|after|why|let's)\b/],
 ["adv",/\b(is|are|was|were|be|been) (?:\w+ )?(?:made|written|built|taken|given|spoken|broken|used|called|recycled|eaten|\w{3,}ed) (?:by|of|in|from)\b/],
 ["was",/\b(was|were|wasn't|weren't)\b/],
 ["doing",/\b(am|is|are|i'm|he's|she's|it's|we're|they're|you're|isn't|aren't|not) (?:\w+ )?(?!(?:king|sing|bring|spring|ring|going|interesting|boring|living|morning|evening|nothing|something|amazing|exciting|thing|string|wing|during|swing|dining|being)\b)[a-z]{2,}ing\b|\bdoing\b/],
 ["going",/\bwhere (?:are|is) \w+ going\b|\bgoing to (?:the|school|a)\b/],
 ["trans",/\bhow (?:do|does|can|did) \w+ (?:go|get|come)\b|\bby (?:bus|train|car|bike|taxi|mrt|metro|plane|scooter)\b|\bon foot\b/],
 ["price",/\bhow much (?:is|are|does)\b|\bdollars?\b|\bcosts?\b/],
 ["whose",/\bwhose\b|\b(mine|yours|hers|ours|theirs)\b/],
 ["country",/\bwhere (?:are|is) \w+ from\b|\b(?:come|comes|am|is|are|i'm|he's|she's) from\b/],
 ["sick",/\bwhat's wrong\b|\bwhat's the matter\b|\b(?:have|has) an? (?:\w+ )?(?:cold|fever|cough|headache|stomachache|toothache|runny|sore)\b/],
 ["would",/\bwould (?:you|he|she|they) like\b|\b(?:i|he|she|we|they)(?:'d| would) like\b/],
 ["routine",/\bwhat time (?:do|does)\b|\b(?:get|gets|wake|wakes) up\b|\b(?:go|goes) to bed\b|\btakes? a (?:shower|bath)\b/],
 ["hobby",/\bfree time\b|(?<!would |'d )\blikes? to\b|\bwhat do you do on\b|\bgo (?:hiking|camping|shopping|swimming|jogging|fishing)\b/],
 ["dream",/\bwants? to be\b|\bbe an? \w+ when\b/],
 ["want",/\b(?:do|does) \w+ want\b|\bwants? (?:some|a|an|two|to)\b/],
 ["season",/\bfavou?rite season\b/],
 ["many",/\bhow many\b|\bthere (?:is|are)\b|\bis there\b|\bare there\b/],
 ["third",/\b(?:does|doesn't)\b|\b(?:he|she|it|mom|dad|mother|father|sister|brother|tom|amy|ben|mary|lisa|john) (?:likes|goes|has|plays|eats|wants|needs|gets|reads|drinks|watches|lives|works|runs|walks|studies|does|makes|takes|comes|sings|swims|teaches|helps)\b/],
 ["like",/\bdo you like\b|\bi (?:don't )?like\b|\b(?:we|they) like\b/],
 ["have",/\bdo (?:you|we|they) have\b/],
 ["day",/\bwhat day\b|\bis today\b/],
 ["time",/\bwhat time is it\b|\bo'clock\b/],
 ["these",/\bwhat are (?:these|those)\b|\b(?:these|those) are\b|\bare (?:these|those)\b/],
 ["pos",/\bwhere(?:'s| is| are) (?:the|my|your)\b|\b(?:in|on|under|behind|by|near|next to|beside) the (?:box|chair|desk|table|bed|bag|sofa|door|tree|window)\b/],
 ["room",/\bwhere are you\b(?! going| from)|\b(?:bedroom|bathroom|kitchen|living room|dining room)\b/],
 ["weather",/\bhow(?:'s| is) the weather\b/],
 ["job",/\bis (?:he|she) an?\b|\b(?:are you an?|i'm an?|i am an?|he is an?|she is an?|he's an?|she's an?) (?:teacher|doctor|nurse|student|cook|driver)\b/],
 ["family",/\bwho(?:'s| is) (?:he|she|this|that)\b/],
 ["can",/\bcan (?:you|i|he|she|it|they|we)\b|\b(?:i|he|she|it|we|they|you) (?:can|can't|cannot)\b|\bcan ___/],
 ["color",/\bwhat colou?r\b/],
 ["what",/\bwhat(?:'s| is) (?:this|that|it)\b/],
 ["feel",/\b(?:am|are|is|i'm|you're|he's|she's|we're|they're|feel|feels) (?:not |very |so )?(?:happy|sad|angry|hungry|thirsty|tired|sleepy|full)\b|\bare you (?:happy|sad|angry|hungry|thirsty|tired|ok)\b|\bhow do you feel\b/],
 ["look",/\b(?:he|she|it)(?:'s| is) (?:tall|short|big|small|thin|fat)\b/],
 ["age",/\bhow old\b|\byears old\b/],
 ["greet",/\bwhat(?:'s| is) your name\b|\bmy name\b|\bhow are you\b|\bnice to meet you\b|\bgood (?:morning|afternoon|evening|night)\b|\b(?:thank you|thanks|you're welcome|goodbye|see you)\b/]
];
/* 高年級才會用到的句型規則外，題幹用中文講的文法詞 */
var ZH=[["adv",/比較級|最高級|完成式|被動|未來式|假設|關係代名詞/],["past",/過去式|過去分詞/],["doing",/進行式/],["third",/第三人稱|三單/],["these",/複數形/],["letter",/字母|大寫|小寫|發音|母音|子音|開頭的音|缺了哪|空格要填哪個字母/]];
function themes(stem,ans){
  var st=String(stem||""),full=(st.replace(/[（(][^A-Za-z（()）]*[)）]/g," ").replace(/[_＿]+/g," "+(/[A-Za-z]/.test(ans||"")?ans:"")+" ")+" . "+(/[A-Za-z]/.test(ans||"")?ans:"")).replace(/[’‘]/g,"'").toLowerCase().replace(/\s+/g," ");
  var p={},v="",en=(full.match(/[a-z][a-z'-]*/g)||[]);
  RULES.forEach(function(r){if(r[1].test(full))p[r[0]]=1});
  if(/\bleft (?:the|home|for|my|his|her|school)\b/.test(full)&&!/turn left/.test(full))p.past=1;
  if(en.some(function(w){return P[w]})&&!p.adv)p.past=1;
  if(ED.test(full)&&!p.adv)p.past=1;
  ZH.forEach(function(r){if(r[1].test(st))p[r[0]]=1});
  /* 單字主題：先看正解的英文，再看題幹裡出現最多的主題 */
  function pick(text,need){
    var n={},best="";
    text=String(text||"").replace(/happy birthday|speaks? (?:english|chinese)|chinese new year|happy new year|warm up|good morning|at home/gi," ");
    (text.replace(/[’‘]/g,"'").toLowerCase().match(/[a-z][a-z'-]*/g)||[]).forEach(function(w){var t=W[w]||W[w.replace(/s$/,"")];if(t&&t!=="pos")n[t]=(n[t]||0)+1});
    Object.keys(n).forEach(function(t){if(!best||n[t]>n[best])best=t});
    return n[best]>=(need||1)?best:"";
  }
  v=pick(ans)||pick(st,(st.match(/[A-Za-z]+/g)||[]).length>18?2:1); /* 長短文裡只出現一次的單字不算主題 */
  if(!v){var a=String(ans||"").toLowerCase().trim();if(W[a]==="pos")p.pos=1}
  return{p:Object.keys(p),v:v};
}
window.__enThemes=themes;
})();
