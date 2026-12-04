"use client";

import { useEffect, useRef, useState } from "react";

const questions = [
  { category: "자기소개", question: "Tell me about yourself.", korean: "자기소개를 해 주세요.", guide: "현재 역할 → 관련 경험 → 지원 직무와 연결", sample: "I'm a detail-oriented professional with experience in solving customer problems. In my previous role, I learned to communicate clearly under pressure. I'm excited to bring that skill to this position." },
  { category: "지원 동기", question: "Why do you want to work here?", korean: "왜 이 회사에서 일하고 싶나요?", guide: "회사에 끌린 이유 → 내 경험 → 기여할 부분", sample: "I'm drawn to your focus on improving the customer experience. My background in process improvement has taught me how to turn feedback into practical changes. I'd love to contribute that perspective here." },
  { category: "강점", question: "What is your greatest strength?", korean: "가장 큰 강점은 무엇인가요?", guide: "강점 하나 → 실제 사례 → 업무와 연결", sample: "My greatest strength is staying calm when priorities change. During a busy project, I reorganized our tasks and kept the team updated. We met the deadline without sacrificing quality." },
  { category: "문제 해결", question: "Tell me about a challenge you faced at work.", korean: "업무 중 겪은 어려움과 해결 과정을 말해 주세요.", guide: "상황 → 맡은 일 → 행동 → 결과", sample: "Our team faced a tight deadline after the project scope changed. I broke the work into smaller tasks and checked in with each teammate daily. We delivered on time and improved our process for future projects." },
  { category: "협업", question: "Describe a time you worked with a difficult teammate.", korean: "협업이 어려웠던 동료와 일한 경험을 말해 주세요.", guide: "갈등을 중립적으로 설명 → 대화와 행동 → 결과", sample: "A teammate and I had different views on priorities. I asked to understand their concerns, then we agreed on a shared timeline. That helped us finish the work and communicate better." },
  { category: "마무리", question: "Do you have any questions for us?", korean: "저희에게 궁금한 점이 있나요?", guide: "업무 기대치·팀 협업·성공 기준 중 하나 질문", sample: "Yes. What would success look like for someone in this role during the first six months?" },
];

type SpeechResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: SpeechResult) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

export default function Home() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(0);
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const current = questions[index];

  useEffect(() => {
    try {
      const entries = JSON.parse(localStorage.getItem("interview-english-answers") || "{}");
      setAnswer(entries[index] || "");
      setSaved(Object.keys(entries).filter((key) => entries[key]?.trim()).length);
    } catch { setAnswer(""); }
    setShowSample(false);
    setMessage("");
    return () => { recognition.current?.stop(); recognition.current = null; };
  }, [index]);

  function save(value: string) {
    setAnswer(value);
    try {
      const entries = JSON.parse(localStorage.getItem("interview-english-answers") || "{}");
      entries[index] = value;
      localStorage.setItem("interview-english-answers", JSON.stringify(entries));
      setSaved(Object.keys(entries).filter((key) => entries[key]?.trim()).length);
    } catch { setMessage("이 브라우저에서는 답변을 저장할 수 없습니다."); }
  }

  function speak() {
    if (!("speechSynthesis" in window)) { setMessage("이 브라우저는 질문 읽기를 지원하지 않습니다."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(current.question);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function toggleListening() {
    if (listening) { recognition.current?.stop(); return; }
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) { setMessage("이 브라우저는 음성 인식을 지원하지 않습니다. Chrome 또는 Edge에서 열어 주세요."); return; }
    const instance = new Recognition();
    recognition.current = instance;
    instance.lang = "en-US";
    instance.interimResults = false;
    instance.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0]?.transcript || "").join(" ").trim();
      if (transcript) save(answer ? `${answer.trim()} ${transcript}` : transcript);
      setMessage("말한 내용을 답변 칸에 옮겼어요. 인식 결과를 확인해 주세요.");
    };
    instance.onerror = () => { setMessage("음성을 인식하지 못했습니다. 마이크 권한을 확인하고 다시 시도해 주세요."); setListening(false); };
    instance.onend = () => setListening(false);
    try { instance.start(); setListening(true); setMessage("영어로 답해 보세요. 말하기가 끝나면 자동으로 멈춥니다."); }
    catch { setListening(false); setMessage("마이크를 시작하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
  }

  return <main>
    <section className="hero" id="top">
      <div className="hero-art" aria-hidden="true"><span className="orb orb-one"/><span className="orb orb-two"/><span className="orb orb-three"/></div>
      <header className="topbar container"><a className="brand" href="#top">Interview<span>English</span><i>✦</i></a><nav aria-label="주 메뉴"><a href="#method">연습 방법</a><a href="#practice" className="nav-cta">연습 시작</a></nav></header>
      <div className="hero-copy container"><p className="hero-kicker">SPEAK YOUR NEXT OPPORTUNITY</p><p className="hero-intro">면접장의 첫 문장부터 마지막 질문까지.<br/>준비한 생각을 영어로 자연스럽게 꺼내는 연습.</p><h1>Interview<br/><span>English Lab.</span></h1><div className="hero-bottom"><span>영어 면접, 자신 있게 시작하세요.</span><a href="#practice">지금 연습하기 <b>↗</b></a></div></div>
    </section>

    <section className="intro container" id="method"><p className="overline">A BETTER WAY TO PRACTICE</p><h2>읽는 연습을 넘어,<br/>실제로 <em>말하는 연습.</em></h2><p className="intro-lead">자주 나오는 취업 면접 질문을 듣고, 직접 답한 뒤, 나만의 문장으로 다듬어 보세요.</p><div className="feature-grid"><article className="feature-card"><span className="feature-icon">◉</span><small>01 / LISTEN</small><h3>질문을 듣고</h3><p>실제 면접처럼 영어 질문을 소리로 먼저 익힙니다.</p></article><article className="feature-card feature-highlight"><span className="feature-icon">✦</span><small>02 / SPEAK</small><h3>영어로 답하고</h3><p>마이크를 켜고 생각을 소리 내어 말해 보세요.</p></article><article className="feature-card"><span className="feature-icon">⌘</span><small>03 / REFINE</small><h3>내 답변을 다듬고</h3><p>인식된 문장을 확인하고 나만의 표현으로 수정합니다.</p></article></div></section>

    <section className="dark-band"><div className="container band-inner"><div><p className="overline">PRACTICE MAKES PROGRESS</p><h2>한 번 더 말할수록,<br/>한 문장 더 자연스럽게.</h2></div><div className="progress-card"><span>MY PRACTICE</span><strong>{saved}<small> / {questions.length}</small></strong><p>답변이 저장된 질문</p><div className="progress-track"><i style={{width: `${saved / questions.length * 100}%`}}/></div></div></div></section>

    <section className="practice container" id="practice"><div className="section-head"><div><p className="overline">YOUR INTERVIEW STUDIO</p><h2>이제, 당신의 차례입니다.</h2><p>질문을 고르고, 듣고, 말해 보세요.</p></div><span className="count">{String(index + 1).padStart(2,"0")} / {String(questions.length).padStart(2,"0")}</span></div>
      <div className="workspace"><aside className="question-list" aria-label="질문 목록">{questions.map((item, i) => <button key={item.question} className={i === index ? "question-tab active" : "question-tab"} onClick={() => setIndex(i)}><span>{item.category}</span><small>{item.question}</small><b aria-hidden="true">↗</b></button>)}</aside>
        <div className="exercise"><div className="card-top"><span className="pill">{current.category}</span><span className="time-hint">권장 답변 · 60~90초</span></div><h3>{current.question}</h3><p className="translation">{current.korean}</p><div className="question-actions"><button className="secondary" onClick={speak}>◖)) 질문 듣기</button><button className={listening ? "record recording" : "record"} onClick={toggleListening} aria-pressed={listening}>{listening ? "■ 말하기 끝내기" : "● 영어로 답하기"}</button></div><div className="divider"/><label htmlFor="answer">내 답변</label><p className="field-help">말하기 결과를 확인하거나 직접 수정할 수 있어요. 이 브라우저에 자동 저장됩니다.</p><textarea id="answer" rows={6} value={answer} onChange={(event) => save(event.target.value)} placeholder="I am a..."/><p className="message" role="status">{message || "팁: 완벽한 문장보다 자연스럽게 끝까지 말하는 데 집중해 보세요."}</p><div className="guide"><span className="guide-title">ANSWER FRAMEWORK</span><p>{current.guide}</p></div><button className="sample-toggle" onClick={() => setShowSample(!showSample)} aria-expanded={showSample}>{showSample ? "예시 답변 숨기기 −" : "예시 답변 보기 +"}</button>{showSample && <div className="sample"><p>{current.sample}</p><small>예시는 참고용입니다. 본인의 실제 경험으로 바꿔 답해 보세요.</small></div>}<div className="bottom-actions"><button className="text-button" onClick={() => save("")}>답변 지우기</button><button className="next" onClick={() => setIndex((index + 1) % questions.length)}>{index === questions.length - 1 ? "처음 질문으로" : "다음 질문"}</button></div></div></div>
    </section><footer><div className="container"><p>다음 기회를 여는 말하기 연습.</p><strong>Interview<br/>English Lab.</strong><div className="footer-bottom"><span>© Interview English Lab</span><a href="#top">맨 위로 ↑</a></div></div></footer>
  </main>;
}
