import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Keyboard,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

const TOPICS = [
  'DSA',
  'System Design',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'Java Full Stack',
  'JavaScript',
];

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

function formatTimer(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function MockInterviewPage() {
  const { addToast } = useToast();
  const [phase, setPhase] = useState('setup'); // 'setup' | 'call' | 'evaluating' | 'report'
  const [topic, setTopic] = useState('DSA');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [textMode, setTextMode] = useState(false);

  // Mic test state
  const [testingMic, setTestingMic] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const micStreamRef = useRef(null);
  const animFrameRef = useRef(null);

  // Call state
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [qaHistory, setQaHistory] = useState([]);
  const [transcript, setTranscript] = useState('');
  const [aiStatus, setAiStatus] = useState('speaking'); // 'speaking' | 'listening' | 'thinking' | 'ready'
  const [muted, setMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [silencePrompted, setSilencePrompted] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const speechSupported =
    typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  // Call timer
  useEffect(() => {
    if (phase !== 'call') return;
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMicTest();
      stopRecognition();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, []);

  const stopMicTest = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setTestingMic(false);
    setMicLevel(0);
  };

  const toggleMicTest = async () => {
    if (testingMic) {
      stopMicTest();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setTestingMic(true);

      const tick = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      addToast('Microphone permission denied. You can still use Type mode.', 'error');
      setTextMode(true);
    }
  };

  const stopRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
  };

  const startRecognition = () => {
    if (!speechSupported || muted || textMode || phase !== 'call') return;
    stopRecognition();
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i += 1) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text.trim());
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed') {
        addToast('Microphone permission denied. Switching to text mode.', 'error');
        setTextMode(true);
      }
    };

    rec.onend = () => {
      if (phase === 'call' && !muted && !textMode && aiStatus === 'listening') {
        try {
          rec.start();
        } catch {}
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setAiStatus('listening');
    } catch {}
  };

  const speakQuestion = (text) => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    setSilencePrompted(false);

    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) {
      setAiStatus(textMode || !speechSupported ? 'ready' : 'listening');
      if (!textMode && speechSupported && !muted) startRecognition();
      return;
    }

    stopRecognition();
    window.speechSynthesis.cancel();
    setAiStatus('speaking');

    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang === 'en-IN') || voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utter.voice = preferred;
    utter.rate = 1.0;
    utter.pitch = 1.0;

    utter.onend = () => {
      if (phase !== 'call') return;
      if (!muted && !textMode && speechSupported) {
        startRecognition();
        silenceTimerRef.current = setTimeout(() => {
          setSilencePrompted(true);
        }, 8000);
      } else {
        setAiStatus('ready');
      }
    };

    window.speechSynthesis.speak(utter);
  };

  const handleBargeIn = () => {
    if (aiStatus === 'speaking' && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (muted) setMuted(false);
    if (!textMode && speechSupported) {
      startRecognition();
    } else {
      setAiStatus('ready');
    }
  };

  const startCall = async () => {
    stopMicTest();
    setLoading(true);
    try {
      const res = await api.post('/interview/start', { topic, difficulty });
      const qs = res.data.questions || [];
      if (!qs.length) throw new Error('No questions returned');
      setQuestions(qs);
      setCurrentIndex(0);
      setQaHistory([]);
      setTranscript('');
      setCallSeconds(0);
      setReport(null);
      if (!speechSupported) setTextMode(true);
      setPhase('call');
      setTimeout(() => speakQuestion(qs[0]), 150);
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to start interview', 'error');
    } finally {
      setLoading(false);
    }
  };

  const submitCurrentAnswer = async () => {
    const answerText = transcript.trim();
    if (!answerText) return;
    stopRecognition();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    const updatedHistory = [...qaHistory, { question: questions[currentIndex], answer: answerText }];
    setQaHistory(updatedHistory);
    setTranscript('');

    if (currentIndex + 1 < questions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      speakQuestion(questions[nextIdx]);
    } else {
      await evaluateInterview(updatedHistory);
    }
  };

  const evaluateInterview = async (finalQA) => {
    stopRecognition();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setPhase('evaluating');
    try {
      const res = await api.post('/interview/evaluate', {
        topic,
        difficulty,
        qa: finalQA,
      });
      setReport(res.data.report);
      setPhase('report');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to evaluate interview', 'error');
      setPhase('setup');
    }
  };

  const handleConfirmEnd = () => {
    setConfirmEndOpen(false);
    stopRecognition();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    const pending = transcript.trim()
      ? [...qaHistory, { question: questions[currentIndex], answer: transcript.trim() }]
      : qaHistory;
    if (pending.length >= 3) {
      evaluateInterview(pending);
    } else {
      setPhase('setup');
      addToast('Interview ended (at least 3 answers required for a report).');
    }
  };

  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-[10px] [corner-shape:squircle] bg-[#2F6BFF]/10 px-3 py-1 text-xs font-semibold text-[#2F6BFF]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI Voice Mock Interview
          </div>
          <h1 className="text-2xl font-bold text-[#14142B] sm:text-3xl">Practice Like a Real Call</h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            8-question voice interview with live captions, barge-in support, and a full AI evaluation report.
          </p>
        </div>

        {!speechSupported && (
          <div className="rounded-[16px] [corner-shape:squircle] border border-[#FF7A1A]/40 bg-[#FF7A1A]/10 p-4 text-sm text-[#14142B]">
            Voice recognition is unavailable in this browser. Chrome or Edge is recommended — you can still complete the interview in <strong>Type mode</strong>.
          </div>
        )}

        <Card className="space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#14142B]">Select Topic</label>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`cursor-pointer rounded-[10px] [corner-shape:squircle] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    topic === t
                      ? 'border-[#2F6BFF] bg-[#2F6BFF] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#14142B]">Difficulty</label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`cursor-pointer rounded-[10px] [corner-shape:squircle] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    difficulty === d
                      ? 'border-[#FF7A1A] bg-[#FF7A1A] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] [corner-shape:squircle] border border-[#E5E7EB] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleMicTest}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] [corner-shape:squircle] border border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#14142B]"
              >
                <Mic className="h-4 w-4 text-[#2F6BFF]" />
                {testingMic ? 'Stop Mic Test' : 'Test Mic'}
              </button>
              {testingMic && (
                <div className="h-2.5 w-28 overflow-hidden rounded-[6px] bg-[#E5E7EB]">
                  <div
                    className="h-full bg-[#2F6BFF] transition-all duration-75"
                    style={{ width: `${micLevel}%` }}
                  />
                </div>
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#14142B]">
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => setVoiceEnabled(e.target.checked)}
                className="h-4 w-4 rounded-[4px] border-[#E5E7EB] text-[#2F6BFF]"
              />
              AI Voice On
            </label>
          </div>

          <Button onClick={startCall} disabled={loading} className="w-full">
            <Mic className="mr-2 h-4 w-4" aria-hidden="true" />
            {loading ? 'Connecting...' : 'Start Voice Call'}
          </Button>
        </Card>
      </div>
    );
  }

  if (phase === 'evaluating') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-[24px] [corner-shape:squircle] bg-[#2F6BFF]/10 text-[#2F6BFF]">
          <Sparkles className="h-9 w-9" />
        </div>
        <h2 className="mt-5 text-xl font-bold text-[#14142B]">Evaluating your interview...</h2>
        <p className="mt-2 text-sm text-[#6B7280]">
          Generating your score, strengths, and per-question feedback.
        </p>
      </div>
    );
  }

  if (phase === 'report' && report) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="neutral">{topic} · {difficulty}</Badge>
            <h1 className="mt-2 text-2xl font-bold text-[#14142B]">Interview Report</h1>
          </div>
          <div className="text-right">
            <p className="tabular-nums text-3xl font-extrabold text-[#2F6BFF]">
              {report.overallScore} / 10
            </p>
            <p className="text-xs font-medium text-[#6B7280]">Overall Score</p>
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <h2 className="text-sm font-bold text-[#16A34A]">Strengths</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#374151]">
              {(report.strengths || []).map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="text-sm font-bold text-[#FF7A1A]">Areas to Improve</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#374151]">
              {(report.improvements || []).map((imp, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[4px] bg-[#FF7A1A]" />
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className="space-y-4">
          <h2 className="text-base font-bold text-[#14142B]">Question-by-Question Feedback</h2>
          <div className="divide-y divide-[#E5E7EB]">
            {(report.perQuestion || []).map((item, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#14142B]">
                    Q{idx + 1}. {item.question}
                  </p>
                  <Badge variant="neutral">{item.score}/10</Badge>
                </div>
                <p className="mt-1.5 text-sm text-[#4B5563]">{item.feedback}</p>
              </div>
            ))}
          </div>
        </Card>

        <Button onClick={() => setPhase('setup')} className="w-full sm:w-auto">
          <RotateCcw className="mr-2 h-4 w-4" />
          Start Another Interview
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-140px)] max-w-3xl flex-col justify-between gap-6">
      {/* Top Call Bar */}
      <div className="flex items-center justify-between gap-3 rounded-[20px] [corner-shape:squircle] border border-[#E5E7EB] bg-white px-4 py-3">
        <div>
          <p className="text-sm font-bold text-[#14142B]">AI Interviewer</p>
          <p className="text-xs text-[#6B7280]">
            {topic} · Q{currentIndex + 1} of {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={aiStatus === 'listening' ? 'success' : 'neutral'}>
            {aiStatus === 'speaking'
              ? 'Interviewer is speaking'
              : aiStatus === 'listening'
                ? 'Listening...'
                : aiStatus === 'thinking'
                  ? 'Thinking...'
                  : 'Your turn'}
          </Badge>
          <span className="tabular-nums font-mono text-xs font-semibold text-[#14142B]">
            {formatTimer(callSeconds)}
          </span>
        </div>
      </div>

      {/* Center Avatar + Waveform */}
      <div className="flex flex-col items-center justify-center py-4 text-center">
        <div
          className={`flex h-[120px] w-[120px] items-center justify-center rounded-[32px] [corner-shape:squircle] border-2 bg-gradient-to-br from-[#2F6BFF]/15 to-[#DBEAFE] text-3xl font-extrabold text-[#2F6BFF] transition-shadow ${
            aiStatus === 'speaking'
              ? 'border-[#2F6BFF] shadow-[0_0_0_8px_rgba(47,107,255,0.12)]'
              : 'border-[#E5E7EB]'
          }`}
        >
          AI
        </div>
        {silencePrompted && aiStatus === 'listening' && !transcript && (
          <p className="mt-4 text-xs font-medium text-[#6B7280]">
            Take your time, answer when ready.
          </p>
        )}
      </div>

      {/* Bottom Captions + Controls */}
      <div className="space-y-4">
        {captionsEnabled && (
          <Card className="space-y-3 bg-white p-4">
            <p className="text-sm font-semibold leading-relaxed text-[#14142B]">
              {questions[currentIndex]}
            </p>
            {textMode ? (
              <textarea
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full rounded-[14px] [corner-shape:squircle] border border-[#E5E7EB] p-3 text-sm focus:border-[#2F6BFF] focus:outline-none"
              />
            ) : (
              <p className="min-h-[44px] rounded-[12px] [corner-shape:squircle] bg-[#F8FAFC] p-3 text-sm text-[#374151]">
                {transcript || (muted ? 'Mic muted' : 'Speak your answer...')}
              </p>
            )}
            {transcript.trim() && (
              <div className="flex justify-end">
                <Button size="sm" onClick={submitCurrentAnswer}>
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Submit &amp; Next
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* Controls Row */}
        <div className="flex items-center justify-center gap-3 pb-2">
          <button
            type="button"
            onClick={() => {
              if (aiStatus === 'speaking') {
                handleBargeIn();
              } else {
                const nextMuted = !muted;
                setMuted(nextMuted);
                if (nextMuted) stopRecognition();
                else if (!textMode) startRecognition();
              }
            }}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
            className={`flex h-16 w-16 cursor-pointer items-center justify-center rounded-[20px] [corner-shape:squircle] border transition-colors ${
              aiStatus === 'listening' && !muted
                ? 'border-[#2F6BFF] bg-[#2F6BFF] text-white'
                : 'border-[#E5E7EB] bg-white text-[#4B5563]'
            }`}
          >
            {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (voiceEnabled && typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
              }
              setVoiceEnabled((v) => !v);
              setCaptionsEnabled((c) => !c || true);
            }}
            aria-label={voiceEnabled ? 'Mute AI speaker' : 'Unmute AI speaker'}
            className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-[20px] [corner-shape:squircle] border border-[#E5E7EB] bg-white text-[#14142B]"
          >
            {voiceEnabled ? <Volume2 className="h-6 w-6 text-[#2F6BFF]" /> : <VolumeX className="h-6 w-6" />}
          </button>

          <button
            type="button"
            onClick={() => {
              const nextText = !textMode;
              setTextMode(nextText);
              if (nextText) stopRecognition();
              else if (!muted) startRecognition();
            }}
            aria-label="Toggle type instead"
            className={`flex h-16 w-16 cursor-pointer items-center justify-center rounded-[20px] [corner-shape:squircle] border ${
              textMode ? 'border-[#2F6BFF] bg-[#2F6BFF]/10 text-[#2F6BFF]' : 'border-[#E5E7EB] bg-white text-[#4B5563]'
            }`}
          >
            <Keyboard className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmEndOpen(true)}
            aria-label="End call"
            className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-[20px] [corner-shape:squircle] bg-[#DC2626] text-white hover:bg-[#B91C1C]"
          >
            <PhoneOff className="h-6 w-6" />
          </button>
        </div>
      </div>

      <Modal open={confirmEndOpen} onClose={() => setConfirmEndOpen(false)} title="End Mock Interview?">
        <p className="text-sm text-[#4B5563]">
          If you have answered at least 3 questions, we will generate your evaluation report. Otherwise, the session will be discarded.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmEndOpen(false)}>
            Continue Call
          </Button>
          <Button variant="danger" onClick={handleConfirmEnd}>
            End Call
          </Button>
        </div>
      </Modal>
    </div>
  );
}
