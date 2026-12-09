import Link from 'next/link';
import { NAME, CONTACT_EMAIL, pageMeta, href } from '@/lib/site';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return lang === 'hi'
    ? pageMeta({ lang, title: 'हमारे बारे में', description: `${NAME} क्या है, खबरें कैसे चुनी और लिखी जाती हैं, और इस साइट पर AI का इस्तेमाल कैसे होता है।`, path: '/about' })
    : pageMeta({ lang, title: 'About and editorial policy', description: `What ${NAME} is, how news is chosen and written, and how AI is used on this site.`, path: '/about' });
}

export default async function About({ params }) {
  const { lang } = await params;
  const mail = CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  if (lang === 'hi') return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">{NAME} के बारे में</h1>
      <p>{NAME} आर्टिफिशियल इंटेलिजेंस (AI) की खबरों को आसान हिंदी और अंग्रेज़ी में समझाता है, भारत के आम लोगों के लिए। यह एक मुफ़्त जन-जागरूकता प्रोजेक्ट है: कोई विज्ञापन नहीं, कोई पेवॉल नहीं, और हम पाठकों का डेटा कभी नहीं बेचते।</p>
      <p>AI बहुत तेज़ी से बदल रहा है, और इसकी ज़्यादातर खबरें विशेषज्ञों या निवेशकों के लिए अंग्रेज़ी में लिखी जाती हैं। हम बाकी सबके लिए लिखते हैं: छात्र, माता-पिता, बुज़ुर्ग, नौकरी करने वाले, किसान, दुकानदार और छोटे कारोबारी।</p>

      <h2>हमारा मकसद</h2>
      <p>भारत के हर व्यक्ति को AI इतना समझाना कि वह इसका सुरक्षित इस्तेमाल कर सके, AI से होने वाली ठगी और झूठी खबरों को पहचान सके, और अपनी भाषा में सही जानकारी पा सके।</p>

      <h2>खबरें कैसे चुनी और लिखी जाती हैं</h2>
      <ul>
        <li>हम भरोसेमंद स्रोतों पर नज़र रखते हैं: भारत के प्रमुख अख़बार और न्यूज़ वेबसाइट (हिंदी और अंग्रेज़ी), और दुनिया की बड़ी टेक्नोलॉजी खबरें।</li>
        <li>हर नई खबर को एक AI मॉडल (Anthropic का Claude) की मदद से जांचा जाता है: क्या यह AI के बारे में है, क्या आम पाठक के काम की है, और क्या यह पहले छप चुकी किसी खबर को दोहराती है।</li>
        <li>सारांश और “आपके लिए क्यों ज़रूरी” वाला हिस्सा स्रोत की अपनी रिपोर्ट के आधार पर, हमारे अपने शब्दों में लिखा जाता है। हम लेख कॉपी नहीं करते।</li>
        <li>हर खबर के साथ उसके असली स्रोत का लिंक होता है। पूरी जानकारी के लिए हमेशा असली खबर पढ़ें।</li>
      </ul>

      <h2>इस साइट पर AI का इस्तेमाल</h2>
      <ul>
        <li><strong>खबरें</strong> AI की मदद से अपने-आप चुनी और लिखी जाती हैं, और एक व्यक्ति नियमित रूप से उनकी जांच करता है।</li>
        <li><strong>गाइड</strong> (सीखें और ठगी से बचें) AI की मदद से तैयार की जाती हैं और किसी व्यक्ति के पढ़ने और हिंदी जांचने के बाद ही छपती हैं।</li>
      </ul>
      <p>AI से गलती हो सकती है। अगर आपको कोई गलती दिखे, तो हमें बताएं; हम उसे ठीक करेंगे। देखें हमारे <Link href={href(lang, '/standards')}>संपादकीय नियम और सुधार की नीति</Link>।</p>

      <h2>पैसा और स्वतंत्रता</h2>
      <p>{NAME} को अभी इसके संस्थापक चलाते हैं और इसका ख़र्च उठाते हैं। हम विज्ञापन नहीं दिखाते और किसी खबर के लिए पैसे नहीं लेते।</p>

      {mail && <><h2>संपर्क</h2><p>सुधार, सवाल या सुझाव: {mail}</p></>}

      <h2>सलाह नहीं</h2>
      <p>{NAME} पर दी गई जानकारी आम जानकारी है, यह कानूनी, आर्थिक, मेडिकल या किसी पेशेवर सलाह का विकल्प नहीं है।</p>
    </article>
  );
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">About {NAME}</h1>
      <p>{NAME} explains artificial intelligence news in plain Hindi and English for people in India. It is a free public-education project: no ads, no paywall, and we never sell reader data.</p>
      <p>AI is changing quickly, and most coverage is written in English for experts or investors. We write for everyone else: students, parents, older people, workers, farmers, shopkeepers and small business owners.</p>

      <h2>Our mission</h2>
      <p>To help everyone in India understand AI well enough to use it safely, spot AI scams and misinformation, and find reliable information in their own language.</p>

      <h2>How stories are chosen and written</h2>
      <ul>
        <li>We follow reliable sources: major Indian newspapers and news sites in Hindi and English, and leading global technology news.</li>
        <li>Each new story is reviewed with the help of an AI model (Claude, by Anthropic). It decides whether the story is about AI, whether it is useful to a general reader, and whether it repeats a story already covered.</li>
        <li>The summary and the “Why it matters” note are written from the source’s own reporting, in our own words. We do not copy articles.</li>
        <li>Every story links to its original source. Read the original for the full picture.</li>
      </ul>

      <h2>Use of AI on this site</h2>
      <ul>
        <li><strong>News</strong> is found and written automatically with AI assistance, and checked regularly by a person.</li>
        <li><strong>Guides</strong> (Learn and Scam shield) are drafted with AI assistance and published only after a person has read them and checked the Hindi.</li>
      </ul>
      <p>AI can make mistakes. If you spot an error, please tell us and we will correct it. See our <Link href={href(lang, '/standards')}>editorial standards and corrections policy</Link>.</p>

      <h2>Funding and independence</h2>
      <p>{NAME} is currently run and paid for by its founder. We show no ads and take no payment for coverage.</p>

      {mail && <><h2>Contact</h2><p>Corrections, questions or suggestions: {mail}</p></>}

      <h2>Not advice</h2>
      <p>Content on {NAME} is general information, not legal, financial, medical or professional advice.</p>
    </article>
  );
}
