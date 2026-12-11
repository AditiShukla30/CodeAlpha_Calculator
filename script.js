
const screen = document.getElementById("screen");
const previous = document.getElementById("previous");
const buttons = document.querySelectorAll("button");

let expression = "";
let justCalculated = false;

// Update calculator display

function updateDisplay() {
    screen.value = expression || "0";
}

// Handle button clicks

buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (value !== undefined) {

            if (justCalculated) {
                if (/[0-9.]/.test(value)) {
                    expression = "";
                }
                justCalculated = false;
            }

            if (/[0-9.]/.test(value) && value !== ".") {
                expression += value;
            }
            else if (value === ".") {
                const currentNumber = expression.split(/[+\-*/]/).pop();

                if (!currentNumber.includes(".")) {
                    expression += ".";
                }
            }
            else {
                if (expression === "" && value === "-") {
                    expression = "-";
                }
                else if (/[+\-*/]$/.test(expression)) {
                    expression = expression.slice(0, -1) + value;
                }
                else if (expression !== "") {
                    expression += value;
                }
            }

            updateDisplay();
        }

        // Clear everything

        if (action === "clear") {
            expression = "";
            previous.textContent = "";
            justCalculated = false;
            updateDisplay();
        }

        // Delete last character

        if (action === "delete") {
            expression = expression.slice(0, -1);
            justCalculated = false;
            updateDisplay();
        }

        // Percentage

        if (action === "percent") {
            if (expression !== "") {
                const number = Number(expression);

                if (Number.isFinite(number)) {
                    expression = String(number / 100);
                    updateDisplay();
                }
            }
        }

        // Positive / Negative

        if (action === "sign") {
            if (expression !== "") {
                if (expression.startsWith("-")) {
                    expression = expression.slice(1);
                } else {
                    expression = "-" + expression;
                }

                justCalculated = false;
                updateDisplay();
            }
        }

        // Calculate result

        if (action === "calculate") {
            calculate();
        }

    });

});

// Perform calculation

function calculate() {

    if (!expression || /[+\-*/.]$/.test(expression)) {
        return;
    }

    try {

        // Allow only valid mathematical expressions
        if (!/^[0-9+\-*/.() ]+$/.test(expression)) {
            throw new Error("Invalid input");
        }

        const result = Function(
            '"use strict"; return (' + expression + ')'
        )();

        if (!Number.isFinite(result)) {
            throw new Error("Math error");
        }

        previous.textContent = expression + " =";

        expression = String(
            Number(result.toPrecision(12))
        );

        justCalculated = true;
        updateDisplay();

    }
    catch (error) {
        screen.value = "Error";
        expression = "";
        justCalculated = false;
    }

}

// Keyboard support

document.addEventListener("keydown", (event) => {

    const key = event.key;

    if (/[0-9]/.test(key) || key === ".") {
        document.querySelector(
            `button[data-value="${key}"]`
        )?.click();
    }

    else if (["+", "-", "*", "/"].includes(key)) {
        document.querySelector(
            `button[data-value="${key}"]`
        )?.click();
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (key === "Backspace") {
        document.querySelector(
            '[data-action="delete"]'
        ).click();
    }

    else if (key === "Escape") {
        document.querySelector(
            '[data-action="clear"]'
        ).click();
    }

    else if (key === "%") {
        document.querySelector(
            '[data-action="percent"]'
        ).click();
    }

});
