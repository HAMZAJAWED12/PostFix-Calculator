// Import the readline module to create a command-line interface
const readline = require("readline");

// Stack class to manage operands and intermediate results
class Stack {
    constructor() {
        this.items = [];
    }

    // Add an item to the stack
    push(item) {
        this.items.push(item);
    }

    // Remove and return the top item from the stack
    pop() {
        if (this.items.length === 0) {
            throw new Error("Stack is empty");
        }
        return this.items.pop();
    }

    // Return the top item without removing it
    peek() {
        if (this.items.length === 0) {
            return null;
        } else {
            return this.items[this.items.length - 1];
        }
    }

    // Check if the stack is empty
    isEmpty() {
        return this.items.length === 0;
    }

    // Clear all items from the stack
    clear() {
        this.items = [];
    }
}

// PostfixCalculator class to evaluate postfix expressions and handle variable assignments
class PostfixCalculator {
    constructor() {
        this.stack = new Stack();        // Stack to evaluate expressions
        this.hashTable = {};             // Hash table to store variable values
    }

    // Check if the token is an arithmetic operator
    isOperator(token) {
        return token === "+" || token === "-" || token === "*" || token === "/";
    }

    // Check if the token is a valid uppercase variable name
    isVariable(token) {
        return /^[A-Z]$/.test(token);
    }

    // Check if the token is a number
    isNumber(token) {
        return !isNaN(token);
    }

    // Get the value of a number or variable
    resolveValue(token) {
        if (typeof token === "number") {
            return token;
        }

        if (this.isVariable(token)) {
            if (token in this.hashTable) {
                return this.hashTable[token];
            } else {
                throw new Error("Variable " + token + " is not defined");
            }
        }

        return parseFloat(token);
    }

evaluate(expression) {
    const tokens = expression.trim().split(/\s+/); // Split input into tokens
    const tempStack = [];  // Temporary stack for evaluating the expression
    let valid = true;   // Flag to track expression validity
    
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
    
            // Push number to stack
            if (this.isNumber(token)) {
                tempStack.push(Number(token));
            }
    
            // Push variable to stack
            else if (this.isVariable(token)) {
                tempStack.push(token);
            }
    
            // Reject lowercase variables
            else if (/^[a-z]$/.test(token)) {
                console.log(" Variables must be uppercase (A–Z).");
                valid = false;
                break;
            }
    
            // Handle variable assignment
            else if (token === "=") {
                if (tempStack.length < 2) {
                    console.log(" Not enough values for assignment.");
                    valid = false;
                    break;
                }
    
                const value = tempStack.pop();
                const variable = tempStack.pop();
    
                if (!this.isVariable(variable)) {
                    console.log(" Invalid variable name.");
                    valid = false;
                    break;
                }
    
                const resolved = this.resolveValue(value);
                this.hashTable[variable] = resolved;
                console.log(" Assigned " + resolved + " to " + variable);
            }
    
            // Handle arithmetic operations
            else if (this.isOperator(token)) {
                if (tempStack.length < 2) {
                    console.log(" Invalid expression: not enough operands for '" + token + "'");
                    valid = false;
                    break;
                }
    
                const b = this.resolveValue(tempStack.pop());
                const a = this.resolveValue(tempStack.pop());
    
                let result = 0;
                if (token === "+") result = a + b;
                else if (token === "-") result = a - b;
                else if (token === "*") result = a * b;
                else if (token === "/") result = a / b;
    
                tempStack.push(result);
            }
    
            // Handle unknown tokens
            else {
                console.log(" Unknown token: " + token);
                valid = false;
                break;
            }
        }
    
        // If valid and one result left, store in real stack
        if (valid) {
            if (tempStack.length === 1) {
                this.stack.push(tempStack.pop());
                console.log("Final Result:", this.stack.peek());
            }
            // If more than one item remains, expression is invalid
            else if (tempStack.length > 1) {
                console.log("Invalid expression: too many values left in expression:", tempStack.slice().reverse());
            }
        }
    }    
}

// --- Command-Line Interface Setup ---
const calculator = new PostfixCalculator();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: " Enter Postfix++ Expression > "
});

// Welcome message and instructions
console.clear();
console.log(" Welcome to Postfix++ Calculator");
console.log(" Instructions:");
console.log("     Use space-separated postfix expressions (e.g., 3 4 +)");
console.log("     Assign with uppercase variables (e.g., A 5 =)");
console.log("     Use variables in expressions (e.g., A 2 *)");
console.log(" Type 'showvars' to view variables");
console.log(" Type 'showstack' to view stack");
console.log(" Type 'exit' to quit\n");

rl.prompt();

// Handle user input line-by-line
rl.on("line", function (line) {
    const input = line.trim().toLowerCase();

    if (input === "exit") {
        console.log(" Exiting... Goodbye!");
        rl.close();
    }
    else if (input === "showstack") {
        console.log(" Stack:", calculator.stack.items.slice().reverse()); // Top of stack first
        rl.prompt();
    }
    else if (input === "showvars") {
        console.log(" Variables:", calculator.hashTable);
        rl.prompt();
    }
    else {
        try {
            calculator.evaluate(line);
        } catch (err) {
            console.log(" Error:", err.message);
        }
        rl.prompt();
    }
});