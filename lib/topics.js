// Fixed news topics, so the topic filter stays short and consistent. Claude picks from NEWS_TOPICS
// (English keys, stored with each story); readers see the label in their language.
export const NEWS_TOPICS = [
  'Scams & safety', 'Jobs', 'Education', 'Policy & law', 'Privacy', 'Health', 'Farming',
  'Business', 'Tools & apps', 'Chatbots', 'Creative & media', 'Research',
];

const HI = {
  'Scams & safety': 'ठगी और सुरक्षा',
  Jobs: 'नौकरी',
  Education: 'पढ़ाई',
  'Policy & law': 'नीति और कानून',
  Privacy: 'प्राइवेसी',
  Health: 'सेहत',
  Farming: 'खेती',
  Business: 'कारोबार',
  'Tools & apps': 'टूल और ऐप',
  Chatbots: 'चैटबॉट',
  'Creative & media': 'क्रिएटिव और मीडिया',
  Research: 'रिसर्च',
};

export const topicLabel = (topic, lang) => (lang === 'hi' ? HI[topic] || topic : topic);
export const normalizeTopics = (labels = []) => [...new Set(labels.filter((l) => NEWS_TOPICS.includes(l)))];
