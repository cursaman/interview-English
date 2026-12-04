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

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">ie.</span><span>Interview English Lab</span></div><span className="top-note">취업 영어 면접 · 말하기 연습</span></header>
    <section className="hero"><div><span className="eyebrow">PRACTICE WITH CONFIDENCE</span><h1>영어 면접,<br/><em>입 밖으로</em> 연습하세요.</h1><p>실전 질문을 듣고 직접 답해 보세요. 말한 내용은 글로 확인하고, 내 답변으로 다듬을 수 있습니다.</p></div><div className="hero-stat"><span>오늘의 연습</span><strong>{saved}<small> / {questions.length}</small></strong><span>답변 저장됨</span></div></section>
    <section className="practice"><div className="section-head"><div><span className="eyebrow">QUESTION BANK</span><h2>면접 질문 연습</h2></div><span className="count">{String(index + 1).padStart(2,"0")} / {String(questions.length).padStart(2,"0")}</span></div>
      <div className="workspace"><aside className="question-list" aria-label="질문 목록">{questions.map((item, i) => <button key={item.question} className={i === index ? "question-tab active" : "question-tab"} onClick={() => setIndex(i)}><span>{item.category}</span><small>{item.question}</small></button>)}</aside>
        <div className="exercise"><div className="card-top"><span className="pill">{current.category}</span><span className="time-hint">권장 답변 · 60~90초</span></div><h3>{current.question}</h3><p className="translation">{current.korean}</p><div className="question-actions"><button className="secondary" onClick={speak}>🔊 질문 듣기</button><button className={listening ? "record recording" : "record"} onClick={toggleListening} aria-pressed={listening}>{listening ? "■ 말하기 끝내기" : "● 영어로 답하기"}</button></div><div className="divider"/><label htmlFor="answer">내 답변</label><p className="field-help">말하기 결과를 확인하거나 직접 수정할 수 있어요. 이 브라우저에 자동 저장됩니다.</p><textarea id="answer" rows={6} value={answer} onChange={(event) => save(event.target.value)} placeholder="I am a..."/><p className="message" role="status">{message || "팁: 완벽한 문장보다 자연스럽게 끝까지 말하는 데 집중해 보세요."}</p><div className="guide"><span className="guide-title">답변 구성 힌트</span><p>{current.guide}</p></div><button className="sample-toggle" onClick={() => setShowSample(!showSample)} aria-expanded={showSample}>{showSample ? "예시 답변 숨기기 −" : "예시 답변 보기 +"}</button>{showSample && <div className="sample"><p>{current.sample}</p><small>예시는 참고용입니다. 본인의 실제 경험으로 바꿔 답해 보세요.</small></div>}<div className="bottom-actions"><button className="text-button" onClick={() => save("")}>답변 지우기</button><button className="next" onClick={() => setIndex((index + 1) % questions.length)}>{index === questions.length - 1 ? "처음 질문으로" : "다음 질문"}</button></div></div></div>
    </section><footer>Interview English Lab <span>작은 연습이 큰 자신감이 됩니다.</span></footer>
  </main>;
}
