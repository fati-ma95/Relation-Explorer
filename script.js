
// ===== ELEMENTS =====

const welcomeView = document.getElementById("welcome-view");
const pathsView = document.getElementById("paths-view");
const learningView = document.getElementById("learning-view");
const examView = document.getElementById("exam-view");

const startButton = document.querySelector(".start-button");
const backButton = document.getElementById("back-to-welcome");
const exitLearning = document.getElementById("exit-learning");
const exitExam = document.getElementById("exit-exam");
const examContent = document.getElementById("exam-content");
const examOptions = document.querySelector(".exam-options");

// ===== USER GUIDE ELEMENTS =====

const guideButton = document.querySelector(".guide-button");
const guideOverlay = document.getElementById("guide-overlay");
const closeGuide = document.getElementById("close-guide");

const hebrewGuide = document.getElementById("guide-hebrew");
const arabicGuide = document.getElementById("guide-arabic");

const hebrewButton = document.getElementById("hebrew-guide");
const arabicButton = document.getElementById("arabic-guide");

// ===== OPEN LEARNING PATHS =====

if (startButton) {
    startButton.addEventListener("click", function () {
        welcomeView.hidden = true;
        pathsView.hidden = false;
    });
}

// ===== BACK TO WELCOME =====

if (backButton) {
    backButton.addEventListener("click", function () {
        pathsView.hidden = true;
        welcomeView.hidden = false;
    });
}

// ===== PATH BUTTONS =====

const pathButtons = document.querySelectorAll(".path-button");

pathButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        const selectedPath = button.dataset.path;

        if (selectedPath === "learning") {
            pathsView.hidden = true;
            learningView.hidden = false;

        } else if (selectedPath === "exam") {
            pathsView.hidden = true;
            examView.hidden = false;

        } else if (selectedPath === "challenges") {
            alert("מעבדת האתגרים - בקרוב!");
        }

    });
});

// ===== EXIT LEARNING =====

if (exitLearning) {
    exitLearning.addEventListener("click", function () {
        closeTutor();
        learningView.hidden = true;
        pathsView.hidden = false;
    });
}

// ===== EXIT EXAM =====

if (exitExam) {
    exitExam.addEventListener("click", function () {
        examView.hidden = true;
        pathsView.hidden = false;
        examContent.hidden = true;
        examContent.innerHTML = "";

        if (examOptions) {
            examOptions.hidden = false;
        }
    });
}

// =========================================
// EXAM REVIEW WORLD
// =========================================

// ===== EXAM HISTORY =====

let examHistory = [];

function saveExamAttempt(question, answer, correct, explanation) {

    examHistory.push({
        question: question,
        answer: answer,
        correct: correct,
        explanation: explanation,
        date: new Date().toLocaleDateString("he-IL")
    });

}

// ===== EXAM QUESTIONS =====

const practiceQuestions = [

    {
        question: "נתונים היחסים R = {(1,a), (2,b)} ו-S = {(a,x), (b,y)}. מהי ההרכבה לפי המעבר מ-A דרך B ל-C?",
        answers: [
            "{(1,x), (2,y)}",
            "{(a,1), (b,2)}",
            "{(1,y), (2,x)}",
            "∅"
        ],
        correct: 0,
        explanation: "האיבר a מחבר בין (1,a) ל-(a,x), ולכן מתקבל (1,x). האיבר b מחבר בין (2,b) ל-(b,y), ולכן מתקבל (2,y)."
    },

    {
        question: "נתונים R = {(1,a)} ו-S = {(b,x)}. מהי תוצאת ההרכבה?",
        answers: [
            "{(1,x)}",
            "{(a,b)}",
            "∅",
            "{(1,a), (b,x)}"
        ],
        correct: 2,
        explanation: "אין איבר משותף: היחס הראשון מסתיים ב-a, ואילו היחס השני מתחיל ב-b. לכן ההרכבה היא היחס הריק."
    },

    {
        question: "נתונים R = {(2,a), (3,b)} ו-S = {(a,c), (b,d)}. מהי התוצאה?",
        answers: [
            "{(2,c), (3,d)}",
            "{(2,d), (3,c)}",
            "{(a,c), (b,d)}",
            "∅"
        ],
        correct: 0,
        explanation: "ההתאמה דרך האיברים המשותפים היא: a מחבר בין 2 ל-c, ו-b מחבר בין 3 ל-d."
    },

    {
        question: "מה צריך להיות משותף כדי לחבר שני זוגות סדורים בהרכבת יחסים?",
        answers: [
            "האיבר הראשון בשני הזוגות",
            "האיבר השני בזוג הראשון והאיבר הראשון בזוג השני",
            "שני האיברים בזוג הראשון",
            "אין צורך באיבר משותף"
        ],
        correct: 1,
        explanation: "כדי לחבר זוגות, האיבר השני של הזוג הראשון חייב להיות שווה לאיבר הראשון של הזוג השני."
    },

    {
        question: "נתונים R = {(1,a), (2,a)} ו-S = {(a,x)}. מהי התוצאה?",
        answers: [
            "{(1,x)}",
            "{(2,x)}",
            "{(1,x), (2,x)}",
            "∅"
        ],
        correct: 2,
        explanation: "שני הזוגות ביחס הראשון מתחברים לזוג (a,x), ולכן מתקבלים שני זוגות חדשים: (1,x) ו-(2,x)."
    }

];

// ===== SHUFFLE QUESTIONS =====

function shuffleQuestions(questions) {

    const shuffled = [...questions];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// ===== EXAM PAGE NAVIGATION =====

// إخفاء البطاقات وإظهار الصفحة المختارة

function openExamSubPage() {

    if (examOptions) {
        examOptions.hidden = true;
    }

    examContent.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// الرجوع إلى بطاقات المراجعة

function backToExamOptions() {

    examContent.hidden = true;
    examContent.innerHTML = "";

    if (examOptions) {
        examOptions.hidden = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// ===== العودة إلى المسارات الرئيسية الثلاثة =====

function backToMainPaths() {

    examView.hidden = true;
    examContent.hidden = true;
    examContent.innerHTML = "";

    if (examOptions) {
        examOptions.hidden = false;
    }

    pathsView.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// ===== CREATE TWO EXAM BACK BUTTONS =====

function createExamBackButton() {

    return `
        <div class="exam-navigation-buttons">

            <button class="exam-back-button"
                    id="back-to-exam-options"
                    type="button">
                ← חזרה לאפשרויות החזרה
            </button>

            <button class="exam-home-button"
                    id="back-to-main-paths"
                    type="button">
                חזרה למסך הראשי
            </button>

        </div>
    `;
}

// ===== ATTACH BACK BUTTONS =====

function attachExamBackButton() {

    const optionsButton = document.getElementById("back-to-exam-options");
    const homeButton = document.getElementById("back-to-main-paths");

    if (optionsButton) {
        optionsButton.addEventListener("click", backToExamOptions);
    }

    if (homeButton) {
        homeButton.addEventListener("click", backToMainPaths);
    }

}

// ===== EXAM MODE BUTTONS =====

const examModeButtons = document.querySelectorAll("[data-exam-mode]");

examModeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const mode = button.dataset.mode;

        openExamSubPage();

        if (mode === "rules") {
            showRules();
        } else if (mode === "practice") {
            startExamQuestions("practice");
        } else if (mode === "past") {
            startExamQuestions("past");
        } else if (mode === "history") {
            showExamHistory();
        }
    });
});


    button.addEventListener("click", function () {

        const mode = button.dataset.examMode;

        // شرح القواعد يبقى بالطريقة الحالية
        if (mode === "rules") {

            examContent.hidden = false;
            showRules();

        } else {

            // باقي الأقسام تفتح كصفحات مستقلة
            openExamSubPage();

            if (mode === "practice") {
                startExamQuestions("practice");

            } else if (mode === "past") {
                startExamQuestions("past");

            } else if (mode === "history") {
                showExamHistory();
            }

        }

    });



// =========================================
// RULES EXPLANATION PAGE
// =========================================

function showRules() {

    examContent.hidden = false;

    examContent.innerHTML = `

        <div class="exam-rules-card" dir="rtl">

            <div class="exam-rules-header">

                <div class="exam-option-icon">📖</div>

                <h2>הסבר כללי הרכבת יחסים</h2>

                <p>
                    בחלק הזה נלמד כיצד מחברים בין שני יחסים
                    וכיצד מוצאים את התוצאה של ההרכבה.
                </p>

            </div>

            <section class="rules-section">

                <h3>1. מהי הרכבת יחסים?</h3>

                <p>
                    הרכבת יחסים היא פעולה מתמטית שבה מחברים
                    שני יחסים באמצעות איבר משותף.
                </p>

                <p>
                    נניח שיש לנו שלוש קבוצות:
                    A, B ו-C.
                </p>

                <p>
                    היחס הראשון מחבר בין איברים בקבוצה A
                    לאיברים בקבוצה B.
                </p>

                <p>
                    היחס השני מחבר בין איברים בקבוצה B
                    לאיברים בקבוצה C.
                </p>

                <p>
                    באמצעות האיבר המשותף בקבוצה B
                    אפשר ליצור קשר חדש בין A ל-C.
                </p>

                <div class="rules-flow"
                     style="display:flex; align-items:center; justify-content:center; gap:18px; flex-wrap:wrap; padding:25px; margin:20px 0; border-radius:15px; background:rgba(100,150,255,0.10);">

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">A</strong>
                        <p>הקבוצה הראשונה</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">→</strong>
                        <p>R</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">B</strong>
                        <p>האיבר המשותף</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">→</strong>
                        <p>S</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">C</strong>
                        <p>הקבוצה האחרונה</p>
                    </div>

                </div>

            </section>

            <section class="rules-section">

                <h3>2. מהו הכלל החשוב ביותר?</h3>

                <p>
                    כדי לחבר שני זוגות סדורים,
                    צריך שהאיבר השני בזוג הראשון
                    יהיה שווה לאיבר הראשון בזוג השני.
                </p>

                <div class="rules-example"
                     style="padding:20px; margin:15px 0; border-radius:12px; background:rgba(100,150,255,0.10);">

                    <h4>דוגמה:</h4>

                    <p style="font-size:22px; text-align:center;">
                        (1,a) &nbsp;&nbsp; ו- &nbsp;&nbsp; (a,x)
                    </p>

                    <p>
                        האיבר a מופיע בסוף הזוג הראשון
                        ובהתחלה של הזוג השני.
                    </p>

                    <p>
                        לכן אפשר לחבר ביניהם ולקבל:
                    </p>

                    <p style="font-size:25px; text-align:center; font-weight:bold;">
                        (1,x)
                    </p>

                </div>

                <p>
                    שימו לב: אם אין איבר משותף,
                    לא ניתן לחבר בין הזוגות.
                </p>

            </section>

            <section class="rules-section">

                <h3>3. שלבי פתרון התרגיל</h3>

                <div class="rules-steps">

                    <div class="rules-step">
                        <strong>שלב 1</strong>
                        <p>
                            קוראים את שני היחסים הנתונים
                            ורושמים את כל הזוגות הסדורים.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 2</strong>
                        <p>
                            מחפשים את האיבר השני בכל זוג
                            של היחס הראשון.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 3</strong>
                        <p>
                            בודקים אם האיבר הזה מופיע
                            כאיבר הראשון באחד הזוגות של היחס השני.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 4</strong>
                        <p>
                            מחברים את האיבר הראשון מהזוג הראשון
                            עם האיבר השני מהזוג השני.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 5</strong>
                        <p>
                            רושמים את כל הזוגות החדשים
                            שהתקבלו. אם לא נמצא חיבור,
                            התוצאה היא היחס הריק.
                        </p>
                    </div>

                </div>

            </section>

            <section class="rules-section">

                <h3>4. דוגמה פתורה – שלב אחר שלב</h3>

                <p>נתונים היחסים הבאים:</p>

                <div class="rules-example"
                     style="padding:20px; margin:15px 0; border-radius:12px; background:rgba(100,150,255,0.10);">

                    <p style="font-size:20px; text-align:center;">
                        R = {(1,a), (2,b)}
                    </p>

                    <p style="font-size:20px; text-align:center;">
                        S = {(a,x), (b,y)}
                    </p>

                </div>

                <h4>החיבור הראשון:</h4>

                <p>
                    נבדוק את הזוג (1,a) ביחס R.
                </p>

                <p>
                    נמצא את הזוג שמתחיל ב-a ביחס S:
                    (a,x).
                </p>

                <p>
                    האיבר המשותף הוא a.
                    לכן נקבל:
                </p>

                <p style="font-size:22px; text-align:center; font-weight:bold;">
                    (1,a) + (a,x) = (1,x)
                </p>

                <h4>החיבור השני:</h4>

                <p>
                    עכשיו נבדוק את הזוג (2,b) ביחס R.
                </p>

                <p>
                    נמצא את הזוג שמתחיל ב-b ביחס S:
                    (b,y).
                </p>

                <p>
                    האיבר המשותף הוא b.
                    לכן נקבל:
                </p>

                <p style="font-size:22px; text-align:center; font-weight:bold;">
                    (2,b) + (b,y) = (2,y)
                </p>

                <div class="rules-result"
                     style="padding:20px; margin-top:20px; border-radius:12px; text-align:center; background:rgba(70,180,120,0.12);">

                    <h3>התוצאה הסופית</h3>

                    <p style="font-size:25px; font-weight:bold;">
                        {(1,x), (2,y)}
                    </p>

                    <p>
                        הצלחנו ליצור שני זוגות חדשים
                        באמצעות האיברים המשותפים.
                    </p>

                </div>

            </section>

            <section class="rules-section">

                <h3>5. מה קורה כשאין איבר משותף?</h3>

                <p>נניח שנתונים היחסים:</p>

                <p style="font-size:20px; text-align:center;">
                    R = {(1,a)}
                </p>

                <p style="font-size:20px; text-align:center;">
                    S = {(b,x)}
                </p>

                <p>
                    היחס הראשון מסתיים באיבר a,
                    אבל היחס השני מתחיל באיבר b.
                </p>

                <p>
                    מכיוון ש-a אינו שווה ל-b,
                    אין איבר משותף שמאפשר לחבר ביניהם.
                </p>

                <div class="rules-result"
                     style="padding:20px; margin-top:15px; border-radius:12px; text-align:center; background:rgba(230,100,100,0.10);">

                    <h3>התוצאה</h3>

                    <p style="font-size:25px; font-weight:bold;">
                        ∅
                    </p>

                    <p>
                        התוצאה היא היחס הריק.
                    </p>

                </div>

            </section>

            <section class="rules-section">

                <h3>⭐ דברים שחשוב לזכור</h3>

                <ul>
                    <li>
                        תמיד מחפשים איבר משותף בין שני היחסים.
                    </li>

                    <li>
                        האיבר השני בזוג הראשון צריך להיות שווה
                        לאיבר הראשון בזוג השני.
                    </li>

                    <li>
                        התוצאה מחברת בין הקבוצה הראשונה
                        לקבוצה האחרונה.
                    </li>

                    <li>
                        אם יש כמה אפשרויות חיבור,
                        צריך לבדוק את כולן.
                    </li>

                    <li>
                        אם אין אף חיבור אפשרי,
                        התוצאה היא היחס הריק ∅.
                    </li>
                </ul>

            </section>

            <div class="rules-back-area">

                <button id="back-from-rules" type="button">
                    חזרה למסך הראשי ←
                </button>

            </div>

        </div>

    `;

    document.getElementById("back-from-rules")
        .addEventListener("click", function () {

            examContent.hidden = true;
            examContent.innerHTML = "";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

}

// ===== START QUESTIONS =====

let currentQuestions = [];
let currentQuestionIndex = 0;
let currentMode = "practice";

function startExamQuestions(mode) {

    currentMode = mode;

    // The past-exam section currently contains original practice questions.
    // They are not presented as real past-exam questions.

    currentQuestions = shuffleQuestions(practiceQuestions);
    currentQuestionIndex = 0;

    showExamQuestion();
}

// ===== SHOW QUESTION =====

function showExamQuestion() {

    if (currentQuestionIndex >= currentQuestions.length) {
        showExamResults();
        return;
    }

    const question = currentQuestions[currentQuestionIndex];

    examContent.innerHTML = `
        <div class="exam-question-card" dir="rtl">

            ${createExamBackButton()}

            <div class="exam-question-progress">
                שאלה ${currentQuestionIndex + 1} מתוך ${currentQuestions.length}
            </div>

            <h2>${question.question}</h2>

            <div class="exam-answers">

                ${question.answers.map(function (answer, index) {
                    return `
                        <button class="exam-answer-button"
                                data-answer="${index}">
                            ${answer}
                        </button>
                    `;
                }).join("")}

            </div>

            <div id="exam-feedback" aria-live="polite"></div>

            <button id="next-exam-question" hidden>
                לשאלה הבאה ←
            </button>

        </div>
    `;

    attachExamBackButton();

    examContent.querySelectorAll("[data-answer]").forEach(function (button) {

        button.addEventListener("click", function () {

            if (document.getElementById("next-exam-question").hidden === false) {
                return;
            }

            checkExamAnswer(Number(button.dataset.answer));
        });

    });

}

// ===== CHECK ANSWER =====

function checkExamAnswer(selectedAnswer) {

    const question = currentQuestions[currentQuestionIndex];

    const correct = selectedAnswer === question.correct;

    const feedback = document.getElementById("exam-feedback");

    const answerButtons = examContent.querySelectorAll("[data-answer]");

    answerButtons.forEach(function (button, index) {

        button.disabled = true;

        if (index === question.correct) {
            button.classList.add("correct-answer");
        }

        if (index === selectedAnswer && !correct) {
            button.classList.add("wrong-answer");
        }

    });

    saveExamAttempt(
        question.question,
        question.answers[selectedAnswer],
        correct,
        question.explanation
    );

    feedback.innerHTML = `
        <div class="exam-explanation ${correct ? "correct-feedback" : "wrong-feedback"}">

            <h3>${correct ? "תשובה נכונה! כל הכבוד 🎉" : "התשובה אינה נכונה"}</h3>

            <p>${question.explanation}</p>

        </div>
    `;

    document.getElementById("next-exam-question").hidden = false;

    document.getElementById("next-exam-question")
        .addEventListener("click", function () {

            currentQuestionIndex++;
            showExamQuestion();

        });

}

// ===== SHOW RESULTS =====

function showExamResults() {

    const correctAnswers = examHistory.slice(-currentQuestions.length)
        .filter(function (attempt) {
            return attempt.correct;
        }).length;

    examContent.innerHTML = `
        <div class="exam-results-card" dir="rtl">

            ${createExamBackButton()}

            <div class="exam-results-icon">🏆</div>

            <h2>סיימתם את התרגול!</h2>

            <p>עניתם נכון על ${correctAnswers} מתוך ${currentQuestions.length} שאלות.</p>

            <button id="restart-exam">
                תרגול נוסף
            </button>

        </div>
    `;

    attachExamBackButton();

    document.getElementById("restart-exam")
        .addEventListener("click", function () {
            startExamQuestions(currentMode);
        });

}

// ===== SHOW EXAM HISTORY =====

function showExamHistory() {

    examContent.hidden = false;

    if (examHistory.length === 0) {

        examContent.innerHTML = `
            <div class="exam-history-card" dir="rtl">

                ${createExamBackButton()}

                <h2>היסטוריית ניסיונות</h2>

                <p>
                    עדיין אין ניסיונות להצגה.
                    התחילו לתרגל כדי לראות את ההתקדמות שלכם.
                </p>

            </div>
        `;

        attachExamBackButton();

        return;
    }

    examContent.innerHTML = `
        <div class="exam-history-card" dir="rtl">

            ${createExamBackButton()}

            <h2>היסטוריית ניסיונות</h2>

            ${examHistory.map(function (attempt, index) {

                return `
                    <div class="exam-history-item">

                        <h3>ניסיון ${index + 1} - ${attempt.date}</h3>

                        <p><strong>שאלה:</strong> ${attempt.question}</p>

                        <p><strong>התשובה שלך:</strong> ${attempt.answer}</p>

                        <p class="${attempt.correct ? "correct-history" : "wrong-history"}">
                            ${attempt.correct ? "תשובה נכונה" : "תשובה שגויה"}
                        </p>

                        <p><strong>הסבר:</strong> ${attempt.explanation}</p>

                    </div>
                `;

            }).join("")}

        </div>
    `;

    attachExamBackButton();

}

// ===== OPEN USER GUIDE =====

if (guideButton) {
    guideButton.addEventListener("click", function () {
        guideOverlay.hidden = false;
    });
}

// ===== CLOSE USER GUIDE =====

if (closeGuide) {
    closeGuide.addEventListener("click", function () {
        guideOverlay.hidden = true;
    });
}

// ===== SWITCH TO HEBREW =====

if (hebrewButton) {
    hebrewButton.addEventListener("click", function () {

        hebrewGuide.hidden = false;
        arabicGuide.hidden = true;

        hebrewButton.classList.add("active");
        arabicButton.classList.remove("active");

    });
}

// ===== SWITCH TO ARABIC =====

if (arabicButton) {
    arabicButton.addEventListener("click", function () {

        arabicGuide.hidden = false;
        hebrewGuide.hidden = true;

        arabicButton.classList.add("active");
        hebrewButton.classList.remove("active");

    });
}

// ===== CLOSE GUIDE OUTSIDE =====

if (guideOverlay) {
    guideOverlay.addEventListener("click", function (event) {

        if (event.target === guideOverlay) {
            guideOverlay.hidden = true;
        }

    });
}

// =========================================
// SMART TUTOR - HEBREW ONLY
// =========================================

const tutorButton = document.getElementById("ai-tutor");

let tutorWindow = null;
let tutorMessages = null;
let tutorInput = null;

// ===== CREATE CHAT WINDOW =====

function createTutorWindow() {

    if (tutorWindow) return;

    tutorWindow = document.createElement("div");
    tutorWindow.id = "tutor-chat-window";
    tutorWindow.dir = "rtl";

    tutorWindow.innerHTML = `
        <div class="tutor-chat-header">

            <div class="tutor-chat-heading">
                <span class="tutor-chat-avatar">🤖</span>

                <div>
                    <strong>המורה החכמה</strong>
                    <small>מוכנה לעזור לך ללמוד</small>
                </div>
            </div>

            <button id="close-tutor-chat"
                    type="button"
                    aria-label="סגירת השיחה">✕</button>

        </div>

        <div id="tutor-chat-messages" aria-live="polite">

            <div class="tutor-message tutor-bot-message">
                <strong>המורה החכמה</strong>
                <p>
                    שלום! אני כאן כדי לעזור לך להבין את נושא
                    הרכבת היחסים. 😊
                    אפשר לשאול אותי שאלה או לבחור נושא מהרשימה.
                </p>
            </div>

        </div>

        <div class="tutor-quick-questions">

            <button type="button" data-question="מהי הרכבת יחסים?">
                מהי הרכבת יחסים?
            </button>

            <button type="button" data-question="תני לי דוגמה פתורה">
                דוגמה פתורה
            </button>

            <button type="button" data-question="איך פותרים תרגיל?">
                איך פותרים תרגיל?
            </button>

            <button type="button" data-question="מהו האיבר המשותף?">
                מהו האיבר המשותף?
            </button>

        </div>

        <form id="tutor-chat-form">

            <input
                id="tutor-chat-input"
                type="text"
                placeholder="כתבו את השאלה כאן..."
                autocomplete="off"
                required
            >

            <button type="submit" aria-label="שליחת השאלה">
                ➤
            </button>

        </form>
    `;

    learningView.appendChild(tutorWindow);

    tutorMessages = document.getElementById("tutor-chat-messages");
    tutorInput = document.getElementById("tutor-chat-input");

    document.getElementById("close-tutor-chat")
        .addEventListener("click", closeTutor);

    document.getElementById("tutor-chat-form")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            const question = tutorInput.value.trim();

            if (!question) return;

            sendTutorMessage(question);

        });

    tutorWindow.querySelectorAll("[data-question]")
        .forEach(function (button) {

            button.addEventListener("click", function () {
                sendTutorMessage(button.dataset.question);
            });

        });

}

// ===== OPEN TUTOR =====

function openTutor() {

    createTutorWindow();

    tutorWindow.classList.add("open");

    setTimeout(function () {
        tutorInput.focus();
        scrollTutorToBottom("auto");
    }, 250);

}

// ===== CLOSE TUTOR =====

function closeTutor() {

    if (tutorWindow) {
        tutorWindow.classList.remove("open");
    }

}

// ===== AUTOMATIC SCROLL =====

function scrollTutorToBottom(behavior = "smooth") {

    if (!tutorMessages) return;

    requestAnimationFrame(function () {

        tutorMessages.scrollTo({
            top: tutorMessages.scrollHeight,
            behavior: behavior
        });

        setTimeout(function () {
            tutorMessages.scrollTop = tutorMessages.scrollHeight;
        }, 150);

    });

}

// ===== ADD MESSAGE =====

function addTutorMessage(text, sender) {

    const message = document.createElement("div");

    message.className = sender === "user"
        ? "tutor-message tutor-user-message"
        : "tutor-message tutor-bot-message";

    const title = document.createElement("strong");

    title.textContent = sender === "user"
        ? "השאלה שלך"
        : "המורה החכמה";

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    message.appendChild(title);
    message.appendChild(paragraph);

    tutorMessages.appendChild(message);

    scrollTutorToBottom("smooth");

}

// ===== SMART ANSWERS - ALWAYS HEBREW =====

function getTutorAnswer(question) {

    const text = question.toLowerCase();

    if (
        text.includes("מה זה הרכבת") ||
        text.includes("מהי הרכבת") ||
        text.includes("הסבר") ||
        text.includes("شرح") ||
        text.includes("شو يعني") ||
        text.includes("ما هو تركيب") ||
        text.includes("اشرح")
    ) {
        return "הרכבת יחסים היא פעולה שבה מחברים שני יחסים באמצעות איבר משותף.\n\nנניח שיש לנו שלוש קבוצות: A, B ו-C.\n\nהיחס הראשון מקשר בין איברים בקבוצה A לאיברים בקבוצה B.\nהיחס השני מקשר בין איברים בקבוצה B לאיברים בקבוצה C.\n\nכאשר האיבר השני בזוג הראשון שווה לאיבר הראשון בזוג השני, אפשר לחבר ביניהם ולקבל זוג חדש מקבוצה A לקבוצה C.\n\nבמילים פשוטות: אנחנו משתמשים באיבר המשותף כדי לעבור מקבוצה אחת לקבוצה אחרת.";
    }

    if (
        text.includes("דוגמה") ||
        text.includes("לדוגמה") ||
        text.includes("مثال") ||
        text.includes("اعطيني") ||
        text.includes("תני לי")
    ) {
        return "בואו נפתור דוגמה שלב אחר שלב:\n\nנתונות הקבוצות:\nA = {1, 2}\nB = {a, b}\nC = {x, y}\n\nהיחס הראשון:\nR = {(1,a), (2,b)}\n\nהיחס השני:\nS = {(a,x), (b,y)}\n\nעכשיו נחפש איבר משותף:\n\n1. בזוג (1,a), האיבר a משותף לזוג (a,x).\nלכן נקבל את הזוג החדש (1,x).\n\n2. בזוג (2,b), האיבר b משותף לזוג (b,y).\nלכן נקבל את הזוג החדש (2,y).\n\nהתוצאה הסופית היא:\n{(1,x), (2,y)}\n\nשימו לב: האיבר השני בזוג הראשון חייב להיות שווה לאיבר הראשון בזוג השני.";
    }

    if (
        text.includes("איך") ||
        text.includes("שלבים") ||
        text.includes("פותרים") ||
        text.includes("לפתור") ||
        text.includes("פתרון") ||
        text.includes("كيف") ||
        text.includes("خطوة") ||
        text.includes("حل")
    ) {
        return "כדי לפתור תרגיל בהרכבת יחסים, פעלו לפי השלבים הבאים:\n\n1. כתבו את הזוגות של היחס הראשון.\n\n2. קחו את האיבר השני מכל זוג.\n\n3. חפשו ביחס השני זוג שמתחיל באותו איבר.\n\n4. חברו את האיבר הראשון מהזוג הראשון עם האיבר השני מהזוג השני.\n\n5. כתבו את כל הזוגות החדשים שהתקבלו, ללא כפילויות.\n\nטיפ חשוב: תמיד חפשו את האיבר המשותף בין שני הזוגות.";
    }

    if (
        text.includes("האיבר המשותף") ||
        text.includes("משותף") ||
        text.includes("مشترك")
    ) {
        return "האיבר המשותף הוא איבר שמופיע בסוף זוג ביחס הראשון ובהתחלה של זוג ביחס השני.\n\nלדוגמה:\n(1,a) ו-(a,x)\n\nהאיבר a מופיע בשני הזוגות, ולכן הוא האיבר המשותף.\n\nבעזרתו אפשר ליצור זוג חדש:\n(1,x)";
    }

    if (
        text.includes("סדר") ||
        text.includes("כיוון") ||
        text.includes("הרכבה") ||
        text.includes("r∘s") ||
        text.includes("s∘r") ||
        text.includes("ترتيب")
    ) {
        return "חשוב לשים לב לסדר ההרכבה!\n\nהסימונים R∘S ו-S∘R עשויים לקבל פירוש שונה לפי המוסכמה שנלמדה בקורס.\n\nלכן, לפני שמתחילים לפתור, חשוב לבדוק כיצד המרצה הגדיר את סדר ההרכבה.\n\nלאחר מכן יש לעקוב אחר כיוון המעבר בין הקבוצות ולחפש את האיבר המשותף.";
    }

    if (
        text.includes("ריק") ||
        text.includes("אין זוג") ||
        text.includes("אין איבר") ||
        text.includes("فارغ") ||
        text.includes("لا يوجد")
    ) {
        return "אם לא נמצא איבר משותף שמחבר בין היחס הראשון ליחס השני, לא ניתן ליצור זוגות חדשים.\n\nבמקרה כזה ההרכבה היא היחס הריק:\n∅\n\nכלומר, אין אף זוג סדור בתוצאה.";
    }

    if (
        text.includes("יחס") ||
        text.includes("علاقة")
    ) {
        return "יחס במתמטיקה הוא קבוצה של זוגות סדורים.\n\nכל זוג סדור מתאר קשר בין שני איברים.\n\nלדוגמה:\nR = {(1,a), (2,b)}\n\nבהרכבת יחסים מחברים שני יחסים באמצעות איבר משותף, כדי ליצור קשר בין הקבוצה הראשונה לקבוצה האחרונה.";
    }

    if (
        text.includes("עזרה") ||
        text.includes("עזרי") ||
        text.includes("לעזור") ||
        text.includes("ממש") ||
        text.includes("مساعدة") ||
        text.includes("ساعد")
    ) {
        return "בשמחה! 😊 אני כאן כדי לעזור לך להבין את הנושא.\n\nאפשר לשאול אותי:\n\n• מהי הרכבת יחסים?\n• איך פותרים תרגיל?\n• תני לי דוגמה פתורה.\n• מהו האיבר המשותף?\n• מה קורה אם אין איבר משותף?\n\nאפשר גם לכתוב שאלה במילים שלך.";
    }

    return "אני עדיין לא יודעת לענות על השאלה הזאת.\n\nאפשר לנסות לנסח אותה בצורה אחרת, או לשאול אותי על אחד מהנושאים הבאים:\n\n• הגדרת הרכבת יחסים\n• האיבר המשותף\n• שלבי הפתרון\n• דוגמה פתורה\n• היחס הריק";
}

// ===== SEND MESSAGE =====

function sendTutorMessage(question) {

    if (!tutorMessages || !tutorInput) return;

    addTutorMessage(question, "user");

    tutorInput.value = "";

    const answer = getTutorAnswer(question);

    setTimeout(function () {
        addTutorMessage(answer, "bot");
        scrollTutorToBottom("smooth");
    }, 450);

}

// ===== TUTOR BUTTON =====

if (tutorButton) {
    tutorButton.addEventListener("click", openTutor);
}

// ===== CLOSE WITH ESCAPE =====

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        if (guideOverlay && !guideOverlay.hidden) {
            guideOverlay.hidden = true;
        }

        if (tutorWindow && tutorWindow.classList.contains("open")) {
            closeTutor();
        }

    }

});
// ===== YOUTUBE-STYLE CHAPTERED SEEK BAR =====
const seekBar = document.getElementById("lesson-seek-bar");
const currentTimeEl = document.getElementById("video-current-time");
const totalTimeEl = document.getElementById("video-total-time");
const rewindBtn = document.getElementById("rewind-video");
const forwardBtn = document.getElementById("forward-video");
const playLessonBtn = document.getElementById("play-lesson");

let lessonTimer = null;
let lessonSeconds = 0;
const lessonDuration = 120; // مدة الفيديو بالثواني (عدّليها حسب الفيديو)

// تقسيم المراحل (غيّري الأوقات والأسماء حسب دروسك)
const lessonChapters = [
    { start: 0, title: "שלב 1: מבוא" },
    { start: 30, title: "שלב 2: הגדרה" },
    { start: 65, title: "שלב 3: דוגמה" },
    { start: 95, title: "שלב 4: סיכום" }
];

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function getCurrentChapter(sec) {
    let active = lessonChapters[0];
    for (const ch of lessonChapters) {
        if (sec >= ch.start) active = ch;
    }
    return active.title;
}

if (seekBar) {
    // لفّ الشريط تلقائياً لإضافة الفواصل واسم المرحلة
    const container = document.createElement("div");
    container.className = "seek-bar-container";
    seekBar.parentNode.insertBefore(container, seekBar);
    container.appendChild(seekBar);

    const markersWrap = document.createElement("div");
    markersWrap.className = "chapter-markers";
    lessonChapters.forEach(function (ch, idx) {
        if (idx === 0) return;
        const divider = document.createElement("span");
        divider.className = "chapter-divider";
        divider.style.left = `${(ch.start / lessonDuration) * 100}%`;
        markersWrap.appendChild(divider);
    });
    container.appendChild(markersWrap);

    const tooltip = document.createElement("div");
    tooltip.className = "chapter-tooltip";
    tooltip.textContent = getCurrentChapter(0);
    container.appendChild(tooltip);

    function updateSeekUI() {
        seekBar.max = lessonDuration;
        seekBar.value = lessonSeconds;
        if (currentTimeEl) currentTimeEl.textContent = formatTime(lessonSeconds);
        if (totalTimeEl) totalTimeEl.textContent = formatTime(lessonDuration);
        tooltip.textContent = getCurrentChapter(lessonSeconds);
    }

    updateSeekUI();

    seekBar.addEventListener("input", function () {
        lessonSeconds = Number(seekBar.value);
        updateSeekUI();
    });

    if (rewindBtn) {
        rewindBtn.addEventListener("click", function () {
            lessonSeconds = Math.max(0, lessonSeconds - 5);
            updateSeekUI();
        });
    }

    if (forwardBtn) {
        forwardBtn.addEventListener("click", function () {
            lessonSeconds = Math.min(lessonDuration, lessonSeconds + 5);
            updateSeekUI();
        });
    }

    if (playLessonBtn) {
        playLessonBtn.addEventListener("click", function () {
            if (lessonTimer) {
                clearInterval(lessonTimer);
                lessonTimer = null;
                playLessonBtn.textContent = "▶ הפעלה";
            } else {
                playLessonBtn.textContent = "⏸ השהיה";
                lessonTimer = setInterval(function () {
                    if (lessonSeconds < lessonDuration) {
                        lessonSeconds++;
                        updateSeekUI();
                    } else {
                        clearInterval(lessonTimer);
                        lessonTimer = null;
                        playLessonBtn.textContent = "▶ הפעלה";
                    }
                }, 1000);
            }
        });
    }
}