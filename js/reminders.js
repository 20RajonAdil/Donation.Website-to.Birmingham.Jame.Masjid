/*!
 * reminders.js — rotating Qur'an & Hadith reminders in the footer
 */
(function(){
  "use strict";

  /* ---------- Rotating Qur'an & Hadith reminders (footer) ---------- */
  const REMINDERS=[
  {t:'quran',s:'Al-Imran, 148',x:'So Allāh gave them the reward of this world and the good reward of the Hereafter. And Allāh loves the doers of good'},
  {t:'quran',s:'Ar-Rahman, 60',x:'Is the reward for good [anything] but good?'},
  {t:'hadith',s:'Sahih Muslim',x:'In Paradise there is a gate which is called Rayyan through which only the people who fast would enter on the Day on Resurrection. None else would enter along with them'},
  {t:'quran',s:'Al-Hadid, 18',x:'Indeed, the men who practice charity and the women who practice charity and [they who] have loaned Allāh a goodly loan – it will be multiplied for them, and they will have a noble reward'},
  {t:'hadith',s:'Sahih al-Bukhari & Muslim',x:'Whoever fasts one day in the cause of Allah, the Mighty and Sublime, Allah will separate his face from the fire by seventy years'},
  {t:'quran',s:'An-Nisa\', 106',x:'And seek forgiveness of Allāh. Indeed, Allāh is ever Forgiving and Merciful'},
  {t:'quran',s:'Al-Imran, 115',x:'And whatever good they do – never will it be removed from them. And Allāh is Knowing of the righteous'},
  {t:'quran',s:'Surah Al-Mursalat, 43 - 44',x:'Eat and drink in satisfaction for what you used to do. Indeed, We thus reward the doers of good'},
  {t:'hadith',s:'Sahih al-Bukhari & Muslim',x:'The five daily Salat, and Friday to the next Friday, and the fasting of Ramadan to the next Ramadan, is expiation of the sins committed in between them, so long as major sins are avoided'},
  {t:'quran',s:'Surah Al Baqarah - Verse 114',x:'And who are more unjust than those who prevent the name of Allah from being mentioned in His mosques and strive toward their destruction. It is not for them to enter them except in fear. For them in this world is disgrace, and they will have in the Hereafter a great punishment.'},
  {t:'quran',s:'Al-Baqara, 277',x:'Indeed, those who believe and do righteous deeds and establish prayer and give zakāh will have their reward with their Lord, and there will be no fear concerning them, nor will they grieve'},
  {t:'quran',s:'Ar-Rum, 15',x:'And as for those who had believed and done righteous deeds, they will be in a garden [of Paradise], delighted'},
  {t:'quran',s:'Al-Muminun, 1 - 2',x:'Certainly will the believers have succeeded, They who are during their prayer humbly submissive'},
  {t:'hadith',s:'Tirmidhi',x:'Nothing is heavier on the believer\'s Scale on the Day of Judgment than good character. For indeed Allah, Most High, is angered by the shameless obscene person'},
  {t:'hadith',s:'Sahih al-Bukhari',x:'� The most burdensome prayers for the hypocrites are the Isha prayer and the Fajr prayer. If only they knew what reward there is in them, they would come to them even if they had to crawl. �'},
  {t:'quran',s:'Al-Baqara 263',x:'Kind speech and forgiveness are better than charity followed by injury. And Allāh is Free of need and Forbearing'},
  {t:'quran',s:'Al-Araf, 55',x:'Call upon your Lord in humility and privately; indeed, He does not like transgressors'},
  {t:'hadith',s:'Sahih al-Bukhari & Muslim',x:'People will remain in good as long as they are quick to break the fast'},
  {t:'quran',s:'An-Nasr',x:'When the victory of Allāh has come and the conquest, And you see the people entering into the religion of Allāh in multitudes, Then exalt [Him] with praise of your Lord and ask forgiveness of Him. Indeed, He is ever Accepting of repentance.'},
  {t:'hadith',s:'Sahih al-Bukhari',x:'Islam is based on five: To testify that none has the right to be worshipped but Allah and Muhammad is Allah\'s Messenger, to offer the prayers dutifully and perfectly, to pay Zakat, to perform Hajj, to observe fast during the month of Ramadan'},
  {t:'quran',s:'Surah Ta Ha, 2 - 3',x:'We have not sent down to you the Qur’ān that you be distressed, But only as a reminder for those who fear [Allāh]'},
  {t:'quran',s:'Al-Anfal, 3 - 4',x:'The ones who establish prayer, and from what We have provided them, they spend. Those are the believers, truly. For them are degrees [of high position] with their Lord and forgiveness and noble provision.'},
  {t:'hadith',s:'al-Bukh�r� & Muslim',x:'When Allah wishes good for someone, He bestows upon him the understanding of Deen'},
  {t:'quran',s:'Surah Al Ma\'idah, 15',x:'O People of the Scripture, there has come to you Our Messenger making clear to you much of what you used to conceal of the Scripture and overlooking much. There has come to you from Allah a light and a clear Book.'},
  {t:'hadith',s:'Sahih al-Bukhari',x:'� If anyone of you enters a mosque, he should pray two Rakat before sitting �'},
  {t:'quran',s:'Surah At Tawbah - Verse 18',x:'The mosques of Allah are only to be maintained by those who believe in Allah and the Last Day and establish prayer and give zakah and do not fear except Allah, for it is expected that those will be of the rightly guided.'},
  {t:'quran',s:'An-Nahl 128',x:'Indeed, Allāh is with those who fear Him and those who are doers of good'},
  {t:'quran',s:'Al-Insan, 12',x:'And will reward them for what they patiently endured [with] a garden [in Paradise] and silk [garments]'},
  {t:'quran',s:'Al-Munafiqun, 10',x:'And spend [in the way of Allāh] from what We have provided you before death approaches one of you and he says, My Lord, if only You would delay me for a brief term so I would give charity and be among the righteous'},
  {t:'quran',s:'Al-Baqara, 274',x:'Those who spend their wealth [in Allāh\'s way] by night and by day, secretly and publicly – they will have their reward with their Lord. And no fear will there be concerning them, nor will they grieve'},
  {t:'hadith',s:'Muslim',x:'Do not belittle any good deed, even meeting your brother with a cheerful face.'},
  {t:'quran',s:'Al-Hashr, 21',x:'If We had sent down this Qur’ān upon a mountain, you would have seen it humbled and splitting from fear of Allāh. And these examples We present to the people that perhaps they will give thought'},
  {t:'quran',s:'Al-Baqarah - 42',x:'And do not mix the truth with falsehood or conceal the truth while you know [it].'},
  {t:'hadith',s:'Sahih Muslim',x:'� Turn you people in repentance to Allah and beg pardon of Him. I turn to Him in repentance a hundred times a day �'},
  {t:'quran',s:'Al-Ma’ida, 9',x:'Allāh has promised those who believe and do righteous deeds [that] for them there is forgiveness and great reward'},
  {t:'hadith',s:'Sahih Muslim',x:'Shyness does not bring anything except good'},
  {t:'quran',s:'Surah Al A\'raf - verse 156',x:'� My mercy encompasses all things. So I will decree it for those who fear Me and give zakah and those who believe in Our verses. �'},
  {t:'quran',s:'Al-Baqara 183',x:'O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous'}
];
  (function initReminders(){
    const textEl = document.getElementById('reminderText');
    const sourceEl = document.getElementById('reminderSource');
    const dotsEl = document.getElementById('reminderDots');
    if(!textEl) return;
    const order = REMINDERS.map((_,i)=>i).sort(()=>Math.random()-0.5).slice(0,8);
    order.forEach((_,i)=>{
      const d = document.createElement('span');
      if(i===0) d.classList.add('active');
      dotsEl.appendChild(d);
    });
    let pos = 0;
    function render(){
      const r = REMINDERS[order[pos]];
      textEl.classList.remove('show');
      sourceEl.classList.remove('show');
      setTimeout(()=>{
        textEl.textContent = '\u201C' + r.x + '\u201D';
        sourceEl.textContent = (r.t === 'hadith' ? 'Hadith \u2014 ' : 'Qur\u2019an \u2014 ') + r.s;
        textEl.classList.add('show');
        sourceEl.classList.add('show');
        [...dotsEl.children].forEach((d,i)=>d.classList.toggle('active', i===pos));
      }, 250);
    }
    render();
    setInterval(()=>{
      pos = (pos + 1) % order.length;
      render();
    }, 7000);
  })();
})();
