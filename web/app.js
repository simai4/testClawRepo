const form = document.getElementById('calculator-form');
const resultEl = document.getElementById('result');
const messageEl = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  messageEl.textContent = 'Calculating...';
  resultEl.textContent = '—';

  const payload = {
    a: Number(document.getElementById('a').value),
    b: Number(document.getElementById('b').value),
    operation: document.getElementById('operation').value,
  };

  try {
    const response = await fetch('/api/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Calculation failed');
    }

    resultEl.textContent = data.result;
    messageEl.textContent = 'Done.';
  } catch (error) {
    messageEl.textContent = error.message;
  }
});
