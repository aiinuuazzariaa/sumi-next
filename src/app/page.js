'use client';
import { useState, useEffect } from 'react';
import Chart from 'chart.js/auto';

export default function HomePage() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [step, setStep] = useState('survey');

  // Fetch questions
  useEffect(() => {
    fetch('/questions.json')
      .then(res => res.json())
      .then(setQuestions);
  }, []);

  // Chart rendering (selalu dipanggil, tapi hanya aktif kalau step === 'result')
  useEffect(() => {
    if (step !== 'result') return;
    const ctx = document.getElementById('pieChart');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Agree', 'Undecided', 'Disagree'],
        datasets: [{
          data: [
            answers.filter(a => a === 'Agree').length,
            answers.filter(a => a === 'Undecided').length,
            answers.filter(a => a === 'Disagree').length
          ],
          backgroundColor: ['#ff8000', '#ffd6a0', '#222'],
        }]
      },
      options: { plugins: { legend: { position: 'bottom' } } }
    });
  }, [step, answers]); // Depend on step & answers

  function handleChange(i, value) {
    const updated = [...answers];
    updated[i] = value;
    setAnswers(updated);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (answers.length !== questions.length || answers.includes(undefined)) {
      alert('All questions must be answered!');
      return;
    }

    // Uncomment if you want to save to backend
    try {
      await fetch('/api/answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      });
    } catch (err) {
      alert('Failed to save to database!');
    }

    setStep('result');
  }

  if (!questions.length) return <div>Loading questions...</div>;

  if (step === 'survey') {
    return (
      <div className="container">
        <h2>Software Usability Measurement Inventory (SUMI) Questionnaire</h2>
        <form onSubmit={handleSubmit}>
          {questions.map((q, i) => (
            <div key={i} className="question">
              <div>{i + 1}. {q}</div>
              <div className="options">
                {['Agree', 'Undecided', 'Disagree'].map(opt => (
                  <label key={opt}>
                    <input
                      type="radio"
                      name={`q${i}`}
                      value={opt}
                      checked={answers[i] === opt}
                      onChange={() => handleChange(i, opt)}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button type="submit">Submit</button>
        </form>
      </div>
    );
  }

  const agree = answers.filter(a => a === 'Agree').length;
  const undecided = answers.filter(a => a === 'Undecided').length;
  const disagree = answers.filter(a => a === 'Disagree').length;

  return (
    <div className="container">
      <h2>SUMI Results</h2>
      <canvas id="pieChart" width="320" height="320"></canvas>
      <div>
        <b>Agree:</b> {agree}<br />
        <b>Undecided:</b> {undecided}<br />
        <b>Disagree:</b> {disagree}
      </div>
      <button onClick={() => window.location.reload()}>
        Fill in New Respondents
      </button>
    </div>
  );
}
