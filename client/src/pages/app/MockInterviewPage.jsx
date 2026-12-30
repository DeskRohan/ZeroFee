import { useState } from 'react';
import { Mic, RotateCcw, Send, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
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

export default function MockInterviewPage() {
  const { addToast } = useToast();
  const [topic, setTopic] = useState('DSA');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [nextQuestion, setNextQuestion] = useState(null);
  const [isComplete, setIsComplete] = useState(false);

  const startInterview = async () => {
    setLoading(true);
    try {
      const res = await api.post('/interview/start', { topic, difficulty });
      setQuestion(res.data.question);
      setQuestionNumber(1);
      setAnswer('');
      setFeedback(null);
      setNextQuestion(null);
      setIsComplete(false);
      setStarted(true);
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to start interview', 'error');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/interview/respond', {
        topic,
        difficulty,
        question,
        answer,
        questionNumber,
      });
      setFeedback({ score: res.data.score, text: res.data.feedback });
      setNextQuestion(res.data.nextQuestion);
      setIsComplete(Boolean(res.data.isComplete));
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to evaluate answer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const goNext = () => {
    if (!nextQuestion) return;
    setQuestion(nextQuestion);
    setQuestionNumber((n) => n + 1);
    setAnswer('');
    setFeedback(null);
    setNextQuestion(null);
  };

  const reset = () => {
    setStarted(false);
    setQuestion('');
    setAnswer('');
    setFeedback(null);
    setNextQuestion(null);
    setIsComplete(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-[10px] [corner-shape:squircle] bg-[#2F6BFF]/10 px-3 py-1 text-xs font-semibold text-[#2F6BFF]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          AI Mock Interview
        </div>
        <h1 className="text-2xl font-bold text-[#14142B] sm:text-3xl">Practice Technical Interviews</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Get instant AI feedback and scoring on your answers across CS, DSA, and Full-Stack topics.
        </p>
      </div>

      {!started ? (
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

          <Button onClick={startInterview} disabled={loading} className="w-full">
            <Mic className="mr-2 h-4 w-4" aria-hidden="true" />
            {loading ? 'Starting Interview...' : 'Start Mock Interview'}
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="neutral">{topic}</Badge>
                <Badge variant="neutral">{difficulty}</Badge>
              </div>
              <span className="text-xs font-semibold text-[#6B7280]">Question {questionNumber} / 5</span>
            </div>

            <p className="text-base font-semibold leading-relaxed text-[#14142B]">{question}</p>

            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={Boolean(feedback) || loading}
              placeholder="Type your answer clearly, including approach and complexity if applicable..."
              className="min-h-[140px] w-full rounded-[16px] [corner-shape:squircle] border border-[#E5E7EB] p-3.5 text-sm focus:border-[#2F6BFF] focus:outline-none"
            />

            {!feedback ? (
              <div className="flex items-center justify-between gap-3">
                <Button variant="secondary" onClick={reset} disabled={loading}>
                  <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Restart
                </Button>
                <Button onClick={submitAnswer} disabled={loading || !answer.trim()}>
                  <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {loading ? 'Evaluating...' : 'Submit Answer'}
                </Button>
              </div>
            ) : (
              <div className="space-y-4 rounded-[16px] [corner-shape:squircle] border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2F6BFF]">AI Feedback</span>
                  <Badge variant="success">Score: {feedback.score} / 10</Badge>
                </div>
                <p className="text-sm leading-relaxed text-[#374151]">{feedback.text}</p>
                <div className="flex justify-end gap-2">
                  {isComplete || !nextQuestion ? (
                    <Button onClick={reset}>Finish &amp; Start New</Button>
                  ) : (
                    <Button onClick={goNext}>Next Question</Button>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
