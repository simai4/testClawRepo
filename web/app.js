const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const messageEl = document.getElementById('message');
const buttons = document.querySelectorAll('[data-action]');

const state = {
  current: '0',
  first: null,
  operation: null,
  overwrite: false,
};

function formatOperation(op) {
  return { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' }[op] || op;
}

function updateDisplay() {
  expressionEl.textContent = state.first !== null && state.operation
    ? `${state.first} ${formatOperation(state.operation)}`
    : '\u00A0';
  resultEl.textContent = state.current;
}

function setMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.classList.toggle('error', isError);
}

function inputDigit(digit) {
  if (state.overwrite || state.current === '0') {
    state.current = digit;
    state.overwrite = false;
  } else {
    state.current += digit;
  }
  setMessage('Ready');
  updateDisplay();
}

function inputDecimal() {
  if (state.overwrite) {
    state.current = '0.';
    state.overwrite = false;
  } else if (!state.current.includes('.')) {
    state.current += '.';
  }
  updateDisplay();
}

function backspace() {
  if (state.overwrite) return;
  state.current = state.current.length > 1 ? state.current.slice(0, -1) : '0';
  if (state.current === '-' || state.current === '') state.current = '0';
  updateDisplay();
}

function clearAll() {
  state.current = '0';
  state.first = null;
  state.operation = null;
  state.overwrite = false;
  setMessage('Ready');
  updateDisplay();
}

function toggleSign() {
  if (state.current === '0') return;
  state.current = state.current.startsWith('-') ? state.current.slice(1) : `-${state.current}`;
  updateDisplay();
}

function chooseOperation(op) {
  state.first = state.current;
  state.operation = op;
  state.overwrite = true;
  setMessage('Backend will calculate after you press =');
  updateDisplay();
}

async function calculate() {
  if (state.first === null || !state.operation) {
    setMessage('Choose an operation first', true);
    return;
  }

  const payload = {
    a: Number(state.first),
    b: Number(state.current),
    operation: state.operation,
  };

  expressionEl.textContent = `${state.first} ${formatOperation(state.operation)} ${state.current} =`;
  resultEl.textContent = '…';
  setMessage('Calculating on backend...');

  try {
    const response = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Calculation failed');
    }

    state.current = String(data.result);
    state.first = null;
    state.operation = null;
    state.overwrite = true;
    setMessage('Done');
    updateDisplay();
  } catch (error) {
    resultEl.textContent = 'Error';
    setMessage(error.message, true);
  }
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const { action, value } = button.dataset;

    switch (action) {
      case 'digit':
        inputDigit(value);
        break;
      case 'decimal':
        inputDecimal();
        break;
      case 'backspace':
        backspace();
        break;
      case 'clear-all':
        clearAll();
        break;
      case 'toggle-sign':
        toggleSign();
        break;
      case 'operation':
        chooseOperation(value);
        break;
      case 'percent':
        chooseOperation('%');
        break;
      case 'calculate':
        calculate();
        break;
      default:
        break;
    }
  });
});

window.addEventListener('keydown', (event) => {
  if (/^[0-9]$/.test(event.key)) inputDigit(event.key);
  else if (event.key === '.') inputDecimal();
  else if (event.key === 'Backspace') backspace();
  else if (event.key === 'Escape') clearAll();
  else if (['+', '-', '*', '/'].includes(event.key)) chooseOperation(event.key);
  else if (event.key === '%') chooseOperation('%');
  else if (event.key === 'Enter' || event.key === '=') {
    event.preventDefault();
    calculate();
  }
});

updateDisplay();
