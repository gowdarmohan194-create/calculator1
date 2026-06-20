export function initCalculator() {
  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");

  let currentValue = "0";
  let previousValue = "";
  let operator = null;
  let shouldResetDisplay = false;

  function updateDisplay() {
    resultEl.textContent = formatDisplay(currentValue);
    resultEl.classList.toggle("error", currentValue === "Error");
    expressionEl.textContent = buildExpression();
  }

  function formatDisplay(value) {
    if (value === "Error") return "Error";
    const num = parseFloat(value);
    if (isNaN(num)) return "0";
    if (value.endsWith(".") && value.split(".")[1] === "") return value;
    const str = num.toString();
    if (str.length > 12) {
      return num.toExponential(6);
    }
    return str;
  }

  function buildExpression() {
    if (!operator) return "";
    const opSymbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[operator];
    return `${formatDisplay(previousValue)} ${opSymbol}`;
  }

  function inputNumber(digit) {
    if (shouldResetDisplay) {
      currentValue = digit === "." ? "0." : digit;
      shouldResetDisplay = false;
    } else if (digit === ".") {
      if (!currentValue.includes(".")) {
        currentValue += ".";
      }
    } else if (currentValue === "0") {
      currentValue = digit;
    } else {
      currentValue += digit;
    }
    updateDisplay();
  }

  function inputOperator(op) {
    if (operator && !shouldResetDisplay) {
      calculate();
      if (currentValue === "Error") return;
    }

    previousValue = currentValue;
    operator = op;
    shouldResetDisplay = true;
    document.querySelectorAll(".btn-operator").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === op);
    });
    updateDisplay();
  }

  function calculate() {
    if (!operator || previousValue === "") return;

    const a = parseFloat(previousValue);
    const b = parseFloat(currentValue);

    if (isNaN(a) || isNaN(b)) {
      currentValue = "Error";
      resetOperator();
      updateDisplay();
      return;
    }

    let result;
    switch (operator) {
      case "+":
        result = a + b;
        break;
      case "-":
        result = a - b;
        break;
      case "*":
        result = a * b;
        break;
      case "/":
        if (b === 0) {
          currentValue = "Error";
          resetOperator();
          updateDisplay();
          return;
        }
        result = a / b;
        break;
    }

    currentValue = String(parseFloat(result.toPrecision(12)));
    resetOperator();
    shouldResetDisplay = true;
    updateDisplay();
  }

  function resetOperator() {
    operator = null;
    previousValue = "";
    document.querySelectorAll(".btn-operator").forEach((btn) => {
      btn.classList.remove("active");
    });
  }

  function clear() {
    currentValue = "0";
    previousValue = "";
    operator = null;
    shouldResetDisplay = false;
    resetOperator();
    updateDisplay();
  }

  function toggleSign() {
    if (currentValue === "0" || currentValue === "Error") return;
    currentValue = currentValue.startsWith("-")
      ? currentValue.slice(1)
      : "-" + currentValue;
    updateDisplay();
  }

  function percent() {
    if (currentValue === "Error") return;
    currentValue = String(parseFloat(currentValue) / 100);
    updateDisplay();
  }

  document.querySelector(".buttons").addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;

    if (btn.dataset.value !== undefined && !btn.dataset.action) {
      inputNumber(btn.dataset.value);
      return;
    }

    switch (btn.dataset.action) {
      case "clear":
        clear();
        break;
      case "toggle-sign":
        toggleSign();
        break;
      case "percent":
        percent();
        break;
      case "operator":
        inputOperator(btn.dataset.value);
        break;
      case "equals":
        calculate();
        break;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9") {
      inputNumber(e.key);
    } else if (e.key === ".") {
      inputNumber(".");
    } else if (e.key === "+" || e.key === "-" || e.key === "*" || e.key === "/") {
      e.preventDefault();
      inputOperator(e.key);
    } else if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      calculate();
    } else if (e.key === "Escape") {
      clear();
    } else if (e.key === "Backspace") {
      if (currentValue.length > 1) {
        currentValue = currentValue.slice(0, -1);
      } else {
        currentValue = "0";
      }
      updateDisplay();
    }
  });

  updateDisplay();
}
