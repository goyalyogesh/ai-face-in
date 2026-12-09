import { NAME, GA_ID, CONTACT_EMAIL, pageMeta } from '@/lib/site';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return lang === 'hi'
    ? pageMeta({ lang, title: 'प्राइवेसी नीति', description: `${NAME} पाठकों की जानकारी, कुकी और एनालिटिक्स को कैसे संभालता है।`, path: '/privacy' })
    : pageMeta({ lang, title: 'Privacy policy', description: `How ${NAME} handles information about visitors, cookies and analytics.`, path: '/privacy' });
}

export default async function Privacy({ params }) {
  const { lang } = await params;
  const mail = CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  if (lang === 'hi') return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">प्राइवेसी नीति</h1>
      <p>अंतिम अपडेट: 8 दिसंबर 2026</p>
      <p>{NAME} (aiface.in) एक मुफ़्त, गैर-व्यावसायिक शैक्षिक वेबसाइट है। हम आपकी निजी जानकारी न बेचते हैं, न किराए पर देते हैं, न किसी से साझा करते हैं। हम विज्ञापन नहीं दिखाते और आपसे अकाउंट नहीं बनवाते।</p>
      <h2>हम क्या जानकारी रखते हैं</h2>
      <ul>
        <li><strong>सर्वर लॉग।</strong> ज़्यादातर वेबसाइटों की तरह, हमारी होस्टिंग कंपनी (Hostinger) साइट चलाने और सुरक्षित रखने के लिए सामान्य तकनीकी लॉग रखती है, जैसे IP पता, ब्राउज़र और देखे गए पेज।</li>
        {GA_ID ? (
          <li><strong>एनालिटिक्स, सिर्फ़ आपकी सहमति से।</strong> अगर आप कुकी नोटिस पर “ठीक है” दबाते हैं, तो हम Google Analytics से गिनते हैं कि कितने लोग आए और कौन-से पेज पढ़े गए। इसमें कुकी लगती हैं और आपके डिवाइस, ब्राउज़र, अनुमानित जगह और देखे गए पेज जैसी जानकारी जाती है। Google यह काम हमारे लिए करता है, संभव है भारत के बाहर। “नहीं” दबाने पर एनालिटिक्स कुकी नहीं लगतीं। आप हर पेज के नीचे “कुकी विकल्प” से अपना फ़ैसला कभी भी बदल सकते हैं।</li>
        ) : (
          <li><strong>कोई एनालिटिक्स कुकी नहीं।</strong> अभी हम एनालिटिक्स या ट्रैकिंग कुकी का इस्तेमाल नहीं करते।</li>
        )}
        <li><strong>शेयर बटन।</strong> “WhatsApp पर भेजें” दबाने पर आप सीधे WhatsApp पर जाते हैं। हम कोई बाहरी शेयर स्क्रिप्ट नहीं लगाते।</li>
      </ul>
      <h2>दूसरी वेबसाइटों के लिंक</h2>
      <p>हर खबर अपने असली स्रोत से लिंक होती है। वहां जाने पर उस वेबसाइट की अपनी प्राइवेसी नीति लागू होती है।</p>
      <h2>सामग्री कैसे बनती है</h2>
      <p>सारांश सार्वजनिक खबरों से, एक AI मॉडल (Anthropic का Claude) की मदद से लिखे जाते हैं। </p>
      <h2>फ़ैक्ट चेक टूल</h2>
      <p>फ़ैक्ट चेक में आप जो दावा लिखते हैं, वह जांच के लिए Anthropic (Claude) को भेजा जाता है, जो वेब पर खोज करता है। दावा और उसका जवाब हमारे सर्वर पर 24 घंटे तक रखे जाते हैं, ताकि वही दावा दोबारा पूछे जाने पर तुरंत जवाब मिल सके; उसके बाद हटा दिए जाते हैं। ज़्यादा इस्तेमाल रोकने के लिए आपका IP पता एक घंटे तक गिना जाता है। अगर "मैं इंसान हूं" जांच चालू है, तो Cloudflare Turnstile आपके ब्राउज़र की जांच करता है। फ़ैक्ट चेक में अपना नाम, फ़ोन नंबर या कोई निजी जानकारी न लिखें। इसके अलावा पाठकों की कोई जानकारी AI मॉडल को नहीं भेजी जाती।</p>
      <h2>आपके अधिकार</h2>
      <p>भारत के डेटा संरक्षण कानून (डिजिटल पर्सनल डेटा प्रोटेक्शन एक्ट, 2023) के तहत आप पूछ सकते हैं कि हमारे पास आपकी कौन-सी निजी जानकारी है, और उसे ठीक करने या हटाने को कह सकते हैं।{mail && <> ईमेल करें: {mail}</>}</p>
      <h2>बदलाव</h2>
      <p>यह नीति बदलने पर हम ऊपर की तारीख बदल देंगे।</p>
    </article>
  );
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">Privacy policy</h1>
      <p>Last updated: 8 December 2026</p>
      <p>{NAME} (aiface.in) is a free, non-commercial educational website. We do not sell, rent or share personal information, show advertising, or ask you to create an account.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Server logs.</strong> Like most websites, our hosting provider (Hostinger) keeps standard technical logs, such as IP address, browser type and pages requested, to run and secure the service.</li>
        {GA_ID ? (
          <li><strong>Analytics, only with your consent.</strong> If you click Accept on the cookie notice, we use Google Analytics to count visits and see which pages are read. It sets cookies and collects information such as your device, browser, approximate location and the pages you visit. Google processes this for us, possibly outside India. If you decline, analytics cookies are not set. You can change your choice at any time with the “Cookie choices” link at the bottom of every page.</li>
        ) : (
          <li><strong>No analytics cookies.</strong> We do not currently use analytics or tracking cookies.</li>
        )}
        <li><strong>Share buttons.</strong> “Share on WhatsApp” simply opens WhatsApp. We load no third-party sharing scripts.</li>
      </ul>
      <h2>Links to other websites</h2>
      <p>Each story links to its original source. Those websites have their own privacy policies, which apply once you leave {NAME}.</p>
      <h2>How content is produced</h2>
      <p>Summaries are written with the help of an AI model (Claude, by Anthropic) from publicly available news. </p>
      <h2>Fact-check tool</h2>
      <p>The claim you type into the fact-checker is sent to Anthropic (Claude), which searches the web to check it. The claim and its answer are kept on our server for up to 24 hours, so a repeated claim can be answered at once, and then deleted. Your IP address is counted for one hour to limit heavy use. If the "I am human" check is turned on, Cloudflare Turnstile checks your browser. Please do not type your name, phone number or other personal details. Apart from this, no information about visitors is sent to the AI model.</p>
      <h2>Your rights</h2>
      <p>Under India’s data protection law (the Digital Personal Data Protection Act, 2023) you can ask what personal information we hold about you and ask us to correct or erase it.{mail && <> Email {mail}.</>}</p>
      <h2>Changes</h2>
      <p>If this policy changes, we will update the date at the top of this page.</p>
    </article>
  );
}
