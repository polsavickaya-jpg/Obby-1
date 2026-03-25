let currentSlide = 1;
const totalSlides = 22; // В ОББИ ТЕПЕРЬ 22 СЛАЙДА

function showSlide(n) {
    const targetSlide = document.getElementById(`slide-${n}`);

    if (!targetSlide) {
        console.error(`Ошибка: Слайд ${n} не найден. Проверьте HTML код!`);
        return;
    }

    document.querySelectorAll('.slide').forEach(slide => {
        slide.classList.remove('active');
        slide.scrollTop = 0; 
    });

    targetSlide.classList.add('active');

    document.getElementById('prev-btn').disabled = n === 1;
    document.getElementById('next-btn').disabled = n === totalSlides;

    document.getElementById('progress-bar').style.width = `${((n - 1) / (totalSlides - 1)) * 100}%`;

    // Якорь у нас теперь на слайде 6
    if (n !== 6) {
        document.getElementById('demo-block-falling').classList.remove('drop');
    }
}

function changeSlide(direction) {
    currentSlide += direction;
    if (currentSlide < 1) currentSlide = 1;
    if (currentSlide > totalSlides) currentSlide = totalSlides;
    showSlide(currentSlide);
}

function runAnchorSimulation() {
    const fallingBlock = document.getElementById('demo-block-falling');
    fallingBlock.classList.add('drop');
    setTimeout(() => {
        fallingBlock.classList.remove('drop');
    }, 2000);
}

// -----------------------------------------
// МИНИ-ИГРА "СОЕДИНИ СВОЙСТВА"
// -----------------------------------------
let selectedEn = null;
let selectedRu = null;

const propertyPairs = {
    "BrickColor": "Цвет",
    "Transparency": "Прозрачность",
    "CanCollide": "Коллизия (Плотность)",
    "Material": "Материал"
};

function selectMatch(btn, type) {
    if (btn.classList.contains('matched')) return;

    if (type === 'en') {
        if (selectedEn) selectedEn.classList.remove('selected');
        selectedEn = btn;
    } else {
        if (selectedRu) selectedRu.classList.remove('selected');
        selectedRu = btn;
    }

    btn.classList.add('selected');

    if (selectedEn && selectedRu) {
        checkMatch();
    }
}

function checkMatch() {
    const enVal = selectedEn.dataset.val;
    const ruVal = selectedRu.dataset.val;

    if (propertyPairs[enVal] === ruVal) {
        selectedEn.classList.remove('selected');
        selectedRu.classList.remove('selected');
        selectedEn.classList.add('matched');
        selectedRu.classList.add('matched');
        selectedEn = null;
        selectedRu = null;
        checkAllMatched();
    } else {
        selectedEn.classList.add('error');
        selectedRu.classList.add('error');

        setTimeout(() => {
            selectedEn.classList.remove('selected', 'error');
            selectedRu.classList.remove('selected', 'error');
            selectedEn = null;
            selectedRu = null;
        }, 800);
    }
}

function checkAllMatched() {
    const matched = document.querySelectorAll('.match-btn.matched');
    if (matched.length === 8) { 
        const feedback = document.getElementById('match-feedback');
        feedback.innerText = "✅ Гениально! Ты выучил все основные свойства!";
        feedback.style.color = "#2ecc71";
    }
}

// -----------------------------------------
// УНИВЕРСАЛЬНЫЙ КОНСТРУКТОР
// -----------------------------------------
function addWordTo(btnElement, answerBoxId, bankBoxId) {
    const answerBox = document.getElementById(answerBoxId);
    const clonedBtn = btnElement.cloneNode(true);
    clonedBtn.classList.add('in-code');

    clonedBtn.onclick = function() {
        answerBox.removeChild(this);
        btnElement.style.display = 'inline-block'; 
    };

    answerBox.appendChild(clonedBtn);
    btnElement.style.display = 'none'; 
}

function resetBuilder(answerBoxId, bankBoxId, feedbackId) {
    document.getElementById(answerBoxId).innerHTML = '';
    document.getElementById(feedbackId).innerText = '';

    const bankBox = document.getElementById(bankBoxId);
    bankBox.querySelectorAll('.word-btn, .scratch-btn').forEach(btn => {
        btn.style.display = 'inline-block';
    });
}

function checkArray(answerBoxId, expectedArray, feedbackId) {
    const answerBox = document.getElementById(answerBoxId);
    const feedback = document.getElementById(feedbackId);

    let currentArray = [];
    answerBox.querySelectorAll('.word-btn, .scratch-btn').forEach(btn => {
        currentArray.push(btn.innerText);
    });

    let isCorrect = true;
    if (currentArray.length !== expectedArray.length) {
        isCorrect = false;
    } else {
        for (let i = 0; i < expectedArray.length; i++) {
            if (currentArray[i] !== expectedArray[i]) {
                isCorrect = false;
                break;
            }
        }
    }

    if (isCorrect) {
        feedback.innerText = "✅ Идеально! Код составлен верно!";
        feedback.style.color = "#2ecc71";
        return true;
    } else {
        feedback.innerText = "❌ Ошибка. Проверь порядок и точки!";
        feedback.style.color = "#e74c3c";
        return false;
    }
}

function checkScratchAlgorithm() {
    const expected = ["Взять пустую кружку", "Положить пакетик чая", "Налить кипяток", "Подождать 3 минуты"];
    checkArray('algo-answer-box', expected, 'algo-feedback');
}

function checkPath1() {
    const expected = ["game", ".", "Workspace", ".", "Part"];
    checkArray('path1-answer-box', expected, 'path1-feedback');
}

function checkProps() {
    const exp1 = ["game", ".", "Workspace", ".", "Part", ".", "Transparency", "=", "1"];
    const exp2 = ["game", ".", "Workspace", ".", "Part", ".", "BrickColor", "=", "BrickColor.Random()"];

    checkArray('prop1-answer-box', exp1, 'prop1-feedback');
    checkArray('prop2-answer-box', exp2, 'prop2-feedback');
}

function resetProps() {
    resetBuilder('prop1-answer-box', 'prop1-word-bank', 'prop1-feedback');
    resetBuilder('prop2-answer-box', 'prop2-word-bank', 'prop2-feedback');
}

// -----------------------------------------
// ТЕСТЫ И ОПРОСЫ
// -----------------------------------------
function selectAnswer(btn, group, isCorrect) {
    const parent = btn.parentElement;
    parent.querySelectorAll('.quiz-item, .quiz-item-wide').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    btn.dataset.correct = isCorrect;
}

function checkAllAnswers(feedbackId) {
    const feedback = document.getElementById(feedbackId);
    if (!feedback) return;
    const slide = feedback.closest('.slide');
    const grids = slide.querySelectorAll('.quiz-grid, .quiz-column');

    let correctCount = 0;
    let totalQuestions = grids.length;

    grids.forEach(grid => {
        const selected = grid.querySelector('.selected');
        if (selected && selected.dataset.correct === 'true') {
            correctCount++;
        }
    });

    if (correctCount === totalQuestions) {
        feedback.innerText = "✅ Все ответы верны! Ты молодец!";
        feedback.style.color = "#2ecc71";
    } else {
        feedback.innerText = `❌ Правильно ${correctCount} из ${totalQuestions}. Попробуй найти ошибки!`;
        feedback.style.color = "#e74c3c";
    }
}

function selectFeedback(btn, group) {
    const parent = btn.parentElement;
    parent.querySelectorAll('.quiz-item-wide').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

// ОЦЕНКА СМАЙЛИКАМИ
function selectEmoji(btn) {
    const parent = btn.parentElement;
    parent.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function sendFeedback() {
    document.getElementById('survey-feedback').innerText = "Спасибо за твой ответ! Твое мнение очень важно. 💙";
}

showSlide(currentSlide);