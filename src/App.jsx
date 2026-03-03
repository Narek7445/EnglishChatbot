import { useMemo, useState } from 'react';

const levelConfig = {
  A1: {
    label: 'A1 (Սկսնակ)',
    focus: 'հիմնական բառապաշար, պարզ ներկա ժամանակ, ամենօրյա իրավիճակներ'
  },
  A2: {
    label: 'A2 (Տարրական)',
    focus: 'անցյալ/ապագա պարզ ժամանակներ, կարճ երկխոսություններ'
  },
  B1: {
    label: 'B1 (Միջին)',
    focus: 'երկար նախադասություններ, կարծիք արտահայտել, everyday idioms'
  },
  B2: {
    label: 'B2 (Միջինից բարձր)',
    focus: 'բարդ քերականություն, քննարկումներ, conditionals'
  },
  C1: {
    label: 'C1 (Առաջադեմ)',
    focus: 'ակադեմիական ոճ, նրբերանգներ, advanced phrasal verbs'
  },
  C2: {
    label: 'C2 (Վարպետ)',
    focus: 'գրեթե բնիկ մակարդակ, ոճերի փոխարկում, complex nuance'
  }
};

const starters = [
  'Բարև, պատրաստ եմ օգնել քեզ անգլերենի ուսուցման մեջ 🇦🇲➡️🇬🇧',
  'Գրիր նախադասություն հայերեն կամ անգլերեն, ես կուղղեմ և կբացատրեմ։',
  'Կարող եմ նաև տալ փոքր վարժություններ քո մակարդակով։'
];

const lessonPrompts = {
  A1: 'Փորձիր գրել 3 պարզ նախադասություն Present Simple-ով (I/You/He).',
  A2: 'Գրիր 2 նախադասություն Past Simple-ով և 2 Future Simple-ով։',
  B1: 'Գրիր կարճ կարծիք (4-5 նախադասություն) "Why learning English is important" թեմայով։',
  B2: 'Ստեղծիր 3 նախադասություն՝ using if-clauses (type 1 or 2).',
  C1: 'Գրիր 5-6 նախադասություն formal tone-ով՝ remote work-ի առավելությունների մասին։',
  C2: 'Փոխարկիր հետևյալ միտքը 2 ոճով՝ formal և conversational։'
};

const containsArmenian = (text) => /[\u0531-\u058F]/u.test(text);

const normalize = (text) => text.trim().toLowerCase();

async function translateWithMyMemory(text, sourceLang, targetLang) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Translation API խնդիր');
  }
  const data = await response.json();
  return data?.responseData?.translatedText || text;
}

function buildTutorAnswer({ input, englishView, level }) {
  const focus = levelConfig[level].focus;
  const cleaned = normalize(englishView);

  if (cleaned.includes('exercise') || cleaned.includes('վարժություն')) {
    return `Հիանալի, անցնենք վարժության ✅\n${lessonPrompts[level]}\n\nՄակարդակիդ ֆոկուսը՝ ${focus}`;
  }

  if (cleaned.startsWith('translate') || cleaned.includes('թարգման')) {
    return `Անշուշտ, կօգնեմ թարգմանել։ Կարող ես ուղարկել բառ/նախադասություն, իսկ ես կտրամադրեմ թարգմանություն ու փոքր բացատրություն։`;
  }

  const correctionTip =
    level === 'A1' || level === 'A2'
      ? 'Խորհուրդ՝ պահիր նախադասությունները կարճ՝ Subject + Verb + Object կառուցվածքով։'
      : 'Խորհուրդ՝ փորձիր ավելացնել linking words (however, therefore, in addition)։';

  return `Հասկացա 👍\nԴու գրեցիր․ "${input}"\n\nԵս ընկալեցի անգլերեն տարբերակը՝ "${englishView}"\nՄակարդակ՝ ${levelConfig[level].label}\nՖոկուս՝ ${focus}\n\n${correctionTip}\nՑանկանու՞մ ես, որ սա վերածեմ փոքր դասի։`;
}

export default function App() {
  const [level, setLevel] = useState('A1');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState(() => [
    { role: 'bot', text: starters.join('\n') }
  ]);

  const placeholder = useMemo(
    () => `Գրիր հայերեն կամ English (${levelConfig[level].label})`,
    [level]
  );

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input.trim();
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsLoading(true);

    try {
      const armenianInput = containsArmenian(userText);
      const englishView = armenianInput
        ? await translateWithMyMemory(userText, 'hy', 'en')
        : userText;

      const armenianReply = buildTutorAnswer({
        input: userText,
        englishView,
        level
      });

      setMessages((prev) => [...prev, { role: 'bot', text: armenianReply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Ներեցիր, թարգմանության API-ն այս պահին անհասանելի է։ Փորձիր նորից մի քանի վայրկյանից։'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container">
      <section className="card">
        <h1>English Learning Chatbot</h1>
        <p className="subtitle">
          Հայերեն ուսուցիչ-բոթ, որը հասկանում է և՛ հայերեն, և՛ անգլերեն։
        </p>

        <label className="level-select">
          Մակարդակ
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {Object.entries(levelConfig).map(([value, config]) => (
              <option key={value} value={value}>
                {config.label}
              </option>
            ))}
          </select>
        </label>

        <div className="chat-box">
          {messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
              {message.text}
            </article>
          ))}
          {isLoading && <article className="message bot">Մշակում եմ…</article>}
        </div>

        <div className="composer">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder={placeholder}
          />
          <button onClick={sendMessage} disabled={isLoading}>
            Ուղարկել
          </button>
        </div>
      </section>
    </main>
  );
}
