import { NAME, CONTACT_EMAIL, pageMeta } from '@/lib/site';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return lang === 'hi'
    ? pageMeta({ lang, title: 'संपादकीय नियम और सुधार', description: `${NAME} तथ्यों की जांच कैसे करता है, AI का इस्तेमाल कैसे करता है और गलतियां कैसे सुधारता है।`, path: '/standards' })
    : pageMeta({ lang, title: 'Editorial standards and corrections', description: `How ${NAME} checks facts, uses AI, stays independent and corrects mistakes.`, path: '/standards' });
}

export default async function Standards({ params }) {
  const { lang } = await params;
  const mail = (subject) => CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}>{CONTACT_EMAIL}</a>;
  if (lang === 'hi') return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">संपादकीय नियम और सुधार</h1>
      <p className="lede">हमारा लक्ष्य है कि भारत के लोग AI को सही-सही समझें। आपका भरोसा पाने और बनाए रखने के लिए हम ये नियम मानते हैं।</p>
      <h2>सही जानकारी और स्रोत</h2>
      <ul>
        <li>हर खबर अपने असली स्रोत से लिंक होती है, और उसमें सिर्फ़ वही तथ्य होते हैं जो उस स्रोत में छपे हैं।</li>
        <li>हम सरकारी स्रोतों, शोध संस्थानों और जाने-माने समाचार संगठनों को प्राथमिकता देते हैं।</li>
        <li>गाइड में ऐसे आंकड़े, कीमतें और कानूनी बारीकियां नहीं लिखी जातीं जो जल्दी पुरानी हो जाएं। हेल्पलाइन नंबर और सरकारी पोर्टल सिर्फ़ जांचने के बाद लिखे जाते हैं।</li>
      </ul>
      <h2>आसान भाषा और निष्पक्षता</h2>
      <ul>
        <li>हम आम लोगों के लिए लिखते हैं: छोटे वाक्य, रोज़मर्रा की हिंदी, और हर मुश्किल शब्द का मतलब।</li>
        <li>हम न बढ़ा-चढ़ाकर लिखते हैं, न डराते हैं। फ़ायदे और ख़तरे दोनों बताते हैं।</li>
        <li>हम राजनीति में किसी का पक्ष नहीं लेते।</li>
      </ul>
      <h2>AI का इस्तेमाल</h2>
      <p>हम खबरें खोजने, उनका सारांश लिखने और गाइड तैयार करने में AI की मदद लेते हैं, और एक व्यक्ति साइट की देखरेख करता है। गाइड छपने से पहले कोई व्यक्ति उन्हें पढ़ता है और हिंदी जांचता है।</p>
      <h2 id="corrections">सुधार</h2>
      <p>गलती हमसे भी हो सकती है और AI से भी। गलती होने पर हम उसे ठीक करते हैं।</p>
      <ul>
        <li><strong>गलती कैसे बताएं:</strong> {mail('Correction') || 'हमें'} पर पेज का लिंक और गलती लिखकर भेजें। कोई स्रोत हो तो वह भी भेजें।</li>
        <li><strong>हम क्या करते हैं:</strong> हर शिकायत को आम तौर पर कुछ दिनों में देखा जाता है। गलती सही निकली तो पेज ठीक किया जाता है।</li>
        <li><strong>सुधार कैसे दिखता है:</strong> अगर सुधार से बात का मतलब बदलता है, तो पेज पर नोट लगाया जाता है कि क्या बदला और कब। छोटी-मोटी गलतियां बिना नोट के ठीक की जाती हैं।</li>
      </ul>
      <h2 id="grievance">शिकायत</h2>
      <p>किसी भी सामग्री के बारे में शिकायत {mail('Grievance') || 'हमें ईमेल से'} भेजें। हम शिकायत मिलने की पुष्टि करेंगे और जल्द से जल्द जवाब देंगे।</p>
    </article>
  );
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">Editorial standards and corrections</h1>
      <p className="lede">Our goal is to help people in India understand AI accurately. These are the rules we follow to earn and keep your trust.</p>
      <h2>Accuracy and sources</h2>
      <ul>
        <li>Every news summary links to its original source, and only uses facts reported in that source.</li>
        <li>We prefer official sources, research institutions and established news organisations.</li>
        <li>Guides avoid statistics, prices and legal details that go out of date quickly. Helpline numbers and government portals are included only after they are checked.</li>
      </ul>
      <h2>Plain language and fairness</h2>
      <ul>
        <li>We write for people who are not technical: short sentences, everyday words, and every term explained.</li>
        <li>We avoid hype and fear, and describe both benefits and risks.</li>
        <li>We do not take sides in politics.</li>
      </ul>
      <h2>How we use AI</h2>
      <p>We use AI tools to find and summarise news and to draft guides, and a person oversees the site. Guides are read by a person, who also checks the Hindi, before they are published.</p>
      <h2 id="corrections">Corrections</h2>
      <p>We make mistakes, and AI tools can too. When we get something wrong, we fix it.</p>
      <ul>
        <li><strong>How to report an error:</strong> email {mail('Correction') || 'us'} with the page link and what is wrong. A source helps.</li>
        <li><strong>What we do:</strong> we review every report, usually within a few days. If something is wrong, we correct the page.</li>
        <li><strong>How corrections are shown:</strong> when a correction changes the meaning, we add a note on that page saying what changed and when. Small fixes such as typos are corrected without a note.</li>
      </ul>
      <h2 id="grievance">Grievances</h2>
      <p>Send any complaint about our content to {mail('Grievance') || 'us by email'}. We will acknowledge it and reply as soon as we can.</p>
    </article>
  );
}
