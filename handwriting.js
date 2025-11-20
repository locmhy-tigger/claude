// Handwriting Canvas Manager
class HandwritingCanvas {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.strokes = [];
        this.currentStroke = [];

        this.setupCanvas();
        this.setupEventListeners();
    }

    setupCanvas() {
        // Set canvas size
        const container = this.canvas.parentElement;
        this.canvas.width = Math.min(container.clientWidth - 40, 800);
        this.canvas.height = 400;

        // Set drawing styles
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        // Fill background
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.canvas.dispatchEvent(mouseEvent);
        });

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.canvas.dispatchEvent(mouseEvent);
        });

        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const mouseEvent = new MouseEvent('mouseup', {});
            this.canvas.dispatchEvent(mouseEvent);
        });
    }

    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.lastX = e.clientX - rect.left;
        this.lastY = e.clientY - rect.top;

        this.currentStroke = [{x: this.lastX, y: this.lastY}];
    }

    draw(e) {
        if (!this.isDrawing) return;

        const rect = this.canvas.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;

        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(currentX, currentY);
        this.ctx.stroke();

        this.currentStroke.push({x: currentX, y: currentY});

        this.lastX = currentX;
        this.lastY = currentY;
    }

    stopDrawing() {
        if (this.isDrawing && this.currentStroke.length > 0) {
            this.strokes.push([...this.currentStroke]);
        }
        this.isDrawing = false;
        this.currentStroke = [];
    }

    clear() {
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.strokes = [];
        this.currentStroke = [];
    }

    isEmpty() {
        return this.strokes.length === 0;
    }

    getImageData() {
        return this.canvas.toDataURL('image/png');
    }

    // Basic OCR-like text extraction from canvas
    // This is a simplified version - in production, you'd use a proper OCR API
    async recognizeText() {
        if (this.isEmpty()) {
            return '';
        }

        // For a real implementation, you would:
        // 1. Send the image to an OCR API (Google Vision, Tesseract.js, etc.)
        // 2. Get back the recognized text
        // 3. Process it to match formula patterns

        // For now, we'll return a placeholder that triggers the pattern matching
        return this.getImageData();
    }
}

// Formula Recognition and Comparison
class FormulaRecognizer {
    constructor() {
        // Common symbol mappings for handwriting recognition
        this.symbolMap = {
            '×': '*',
            '÷': '/',
            '²': '^2',
            '³': '^3',
            '√': 'sqrt',
            'λ': 'lambda',
            'θ': 'theta',
            'π': 'pi',
            'Δ': 'delta',
            'α': 'alpha',
            'β': 'beta',
            'γ': 'gamma'
        };
    }

    // Normalize formula string for comparison
    normalizeFormula(formula) {
        if (!formula) return '';

        let normalized = formula.toLowerCase().trim();

        // Remove all whitespace
        normalized = normalized.replace(/\s+/g, '');

        // Replace common symbol variations
        Object.keys(this.symbolMap).forEach(symbol => {
            normalized = normalized.replace(new RegExp(symbol, 'g'), this.symbolMap[symbol]);
        });

        // Handle multiplication signs
        normalized = normalized.replace(/×/g, '*');
        normalized = normalized.replace(/·/g, '*');

        // Handle division signs
        normalized = normalized.replace(/÷/g, '/');

        return normalized;
    }

    // Compare two formulas
    compareFormulas(userFormula, correctFormula, variants = []) {
        const normalizedUser = this.normalizeFormula(userFormula);
        const normalizedCorrect = this.normalizeFormula(correctFormula);

        // Direct match
        if (normalizedUser === normalizedCorrect) {
            return { match: true, confidence: 1.0 };
        }

        // Check against variants
        for (let variant of variants) {
            if (normalizedUser === this.normalizeFormula(variant)) {
                return { match: true, confidence: 0.95 };
            }
        }

        // Calculate similarity score
        const similarity = this.calculateSimilarity(normalizedUser, normalizedCorrect);

        return {
            match: similarity > 0.8,
            confidence: similarity
        };
    }

    // Calculate similarity between two strings (Levenshtein distance based)
    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;

        if (longer.length === 0) return 1.0;

        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    // Levenshtein distance algorithm
    levenshteinDistance(str1, str2) {
        const matrix = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }

    // Extract formula components (basic pattern matching)
    extractComponents(formula) {
        const components = {
            variables: [],
            operators: [],
            numbers: [],
            functions: []
        };

        // Extract variables (single letters)
        const variables = formula.match(/[a-z]/gi);
        if (variables) components.variables = [...new Set(variables)];

        // Extract operators
        const operators = formula.match(/[+\-*/^=]/g);
        if (operators) components.operators = operators;

        // Extract numbers
        const numbers = formula.match(/\d+(\.\d+)?/g);
        if (numbers) components.numbers = numbers;

        return components;
    }
}
