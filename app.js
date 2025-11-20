// Main Application Logic
class PhysicsFormulaApp {
    constructor() {
        this.canvas = null;
        this.recognizer = new FormulaRecognizer();
        this.currentQuestion = null;
        this.currentCategory = null;
        this.stats = {
            totalAttempts: 0,
            correctCount: 0
        };

        this.init();
        this.loadStats();
    }

    init() {
        // Initialize canvas
        this.canvas = new HandwritingCanvas('drawingCanvas');

        // Setup event listeners
        this.setupEventListeners();

        // Load initial state
        this.updateStatsDisplay();
    }

    setupEventListeners() {
        // Category buttons
        const categoryButtons = document.querySelectorAll('.category-btn');
        categoryButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectCategory(e.target.dataset.category);
            });
        });

        // Canvas controls
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.canvas.clear();
        });

        document.getElementById('submitBtn').addEventListener('click', () => {
            this.submitAnswer();
        });

        document.getElementById('hintBtn').addEventListener('click', () => {
            this.showHint();
        });
    }

    selectCategory(category) {
        // Update active category button
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');

        this.currentCategory = category;
        this.loadNewQuestion(category);
    }

    loadNewQuestion(category) {
        // Get a random formula from the category
        this.currentQuestion = getRandomFormula(category);

        if (!this.currentQuestion) {
            alert('此類別暫無題目');
            return;
        }

        // Display the question
        const questionDisplay = document.getElementById('questionDisplay');
        questionDisplay.innerHTML = `
            <div class="question-text">
                <strong>題目:</strong> ${this.currentQuestion.question}
            </div>
            <div style="margin-top: 10px; color: #666;">
                <small>${this.currentQuestion.description}</small>
            </div>
            <div style="margin-top: 10px; color: #888; font-size: 0.9em;">
                <strong>符號說明:</strong> ${this.currentQuestion.symbols}
            </div>
        `;

        // Clear canvas, input, and hide result
        this.canvas.clear();
        document.getElementById('formulaInput').value = '';
        this.hideResult();
        this.hideHint();
    }

    showHint() {
        const hintElement = document.getElementById('formulaHint');
        if (!this.currentQuestion) return;

        hintElement.innerHTML = `
            <p><strong>提示:</strong> ${this.currentQuestion.hint}</p>
        `;
        hintElement.classList.add('show');
    }

    hideHint() {
        const hintElement = document.getElementById('formulaHint');
        hintElement.classList.remove('show');
    }

    submitAnswer() {
        if (!this.currentQuestion) {
            alert('請先選擇一個類別開始練習');
            return;
        }

        // Get the formula from the text input
        const formulaInput = document.getElementById('formulaInput');
        const userFormula = formulaInput.value.trim();

        if (!userFormula) {
            alert('請輸入你的公式答案');
            formulaInput.focus();
            return;
        }

        this.checkAnswer(userFormula);
    }

    checkAnswer(userFormula) {
        if (!userFormula || userFormula.trim() === '') {
            alert('請輸入公式');
            return;
        }

        // Compare with correct answer
        const result = this.recognizer.compareFormulas(
            userFormula,
            this.currentQuestion.formula,
            this.currentQuestion.variants
        );

        // Update statistics
        this.stats.totalAttempts++;
        if (result.match) {
            this.stats.correctCount++;
        }
        this.saveStats();
        this.updateStatsDisplay();

        // Show result
        this.showResult(result.match, userFormula, result.confidence);
    }

    showResult(isCorrect, userAnswer, confidence) {
        const resultSection = document.getElementById('resultSection');
        resultSection.className = 'section result-section show';

        if (isCorrect) {
            resultSection.classList.add('result-correct');
            resultSection.innerHTML = `
                <div class="result-title">✅ 正確!</div>
                <div class="result-content">
                    <p><strong>你的答案:</strong></p>
                    <div class="formula-display">${this.escapeHtml(userAnswer)}</div>
                    <p><strong>標準答案:</strong></p>
                    <div class="formula-display">${this.escapeHtml(this.currentQuestion.formula)}</div>
                    <p style="color: #28a745; margin-top: 10px;">
                        相似度: ${(confidence * 100).toFixed(0)}%
                    </p>
                    <button class="btn next-btn" onclick="app.nextQuestion()">下一題</button>
                </div>
            `;
        } else {
            resultSection.classList.add('result-incorrect');
            resultSection.innerHTML = `
                <div class="result-title">❌ 不正確</div>
                <div class="result-content">
                    <p><strong>你的答案:</strong></p>
                    <div class="formula-display">${this.escapeHtml(userAnswer)}</div>
                    <p><strong>正確答案:</strong></p>
                    <div class="formula-display">${this.escapeHtml(this.currentQuestion.formula)}</div>
                    <p style="color: #666; margin-top: 10px;">
                        ${this.currentQuestion.hint}
                    </p>
                    <p style="color: #dc3545; margin-top: 10px;">
                        相似度: ${(confidence * 100).toFixed(0)}%
                    </p>
                    <button class="btn next-btn" onclick="app.tryAgain()">再試一次</button>
                    <button class="btn next-btn" onclick="app.nextQuestion()">下一題</button>
                </div>
            `;
        }
    }

    hideResult() {
        const resultSection = document.getElementById('resultSection');
        resultSection.className = 'section result-section';
        resultSection.innerHTML = '';
    }

    tryAgain() {
        this.canvas.clear();
        document.getElementById('formulaInput').value = '';
        this.hideResult();
    }

    nextQuestion() {
        if (this.currentCategory) {
            this.loadNewQuestion(this.currentCategory);
        } else {
            alert('請先選擇一個類別');
        }
    }

    updateStatsDisplay() {
        document.getElementById('totalAttempts').textContent = this.stats.totalAttempts;
        document.getElementById('correctCount').textContent = this.stats.correctCount;

        const accuracy = this.stats.totalAttempts > 0
            ? ((this.stats.correctCount / this.stats.totalAttempts) * 100).toFixed(1)
            : 0;
        document.getElementById('accuracy').textContent = accuracy + '%';
    }

    saveStats() {
        localStorage.setItem('physicsFormulaStats', JSON.stringify(this.stats));
    }

    loadStats() {
        const saved = localStorage.getItem('physicsFormulaStats');
        if (saved) {
            this.stats = JSON.parse(saved);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new PhysicsFormulaApp();
});
