// =====================================================
// data.js  –  لایه داده و قوانین کسب‌وکار (Business Rules) فاز اول
//
// - داده‌ها از js/mock-data.js (همان data/mock-data.json) خوانده می‌شوند.
// - تغییرات کاربر در Local Storage ذخیره می‌شود تا بعد از Refresh از بین نرود.
// - هر عملیات (ثبت، ویرایش، حذف، ...) اینجا بررسی می‌شود و نتیجه را به شکل
//   { ok: true/false, message: "..." } برمی‌گرداند. صفحه‌ها فقط نتیجه را نمایش می‌دهند.
// - در فازهای بعدی، این توابع جای خود را به درخواست‌هایی به Backend می‌دهند.
// =====================================================

var STORAGE_KEY = "articleSystem.db";      // نام ذخیره داده‌ها در Local Storage
var SESSION_KEY = "articleSystem.userId";  // نام ذخیره کاربر واردشده

// وضعیت‌های مطالعه (BR-12)
var READING_STATUSES = {
    queued: "در صف مطالعه",
    reading: "در حال مطالعه",
    done: "تمام‌شده"
};

// انتقال‌های مجاز بین وضعیت‌ها (BR-12)
var ALLOWED_TRANSITIONS = {
    queued: ["reading"],
    reading: ["done", "queued"],
    done: ["reading"]
};

// محدودیت‌های اعتبارسنجی
var LIMITS = {
    nameMax: 100,
    passwordMin: 8,
    titleMax: 200,
    authorsMax: 200,
    yearMin: 1900,
    summaryMax: 5000,
    noteMax: 2000,
    commentMax: 1000,
    categoryMax: 50,
    fileMaxBytes: 5 * 1024 * 1024  // ۵ مگابایت (BR-09)
};

// ---------- خواندن و ذخیره پایگاه داده ----------

var db = loadDatabase();

function copyData(object) {
    return JSON.parse(JSON.stringify(object));
}

function loadDatabase() {
    var text = null;
    try {
        text = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
        text = null;
    }

    if (text !== null) {
        try {
            var saved = JSON.parse(text);
            // فقط اگر نسخه ساختار داده با داده نمونه یکی بود از آن استفاده می‌کنیم
            if (saved && saved.meta && saved.meta.schemaVersion === MOCK_DATA.meta.schemaVersion) {
                return saved;
            }
        } catch (error) {
            // اگر داده خراب بود، از داده نمونه شروع می‌کنیم
        }
    }

    var fresh = copyData(MOCK_DATA);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (error) {
        // اگر مرورگر ذخیره‌سازی را اجازه نداد، برنامه با داده داخل حافظه ادامه می‌دهد
    }
    return fresh;
}

function saveDatabase() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (error) {
        // ذخیره ممکن نبود؛ تغییرات فقط تا بستن صفحه می‌مانند
    }
}

// برگرداندن همه داده‌ها به حالت اولیه (داده نمونه)
function resetDatabase() {
    db = copyData(MOCK_DATA);
    saveDatabase();
    logoutUser();
}

// ---------- کمک‌کننده‌های عمومی ----------

function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
            return list[i];
        }
    }
    return null;
}

// ساخت شناسه یکتا، مثلاً prefix = "a" و بزرگ‌ترین شناسه a12 → a13
function generateId(prefix, list) {
    var max = 0;
    for (var i = 0; i < list.length; i++) {
        var number = parseInt(list[i].id.substring(prefix.length), 10);
        if (number > max) {
            max = number;
        }
    }
    return prefix + (max + 1);
}

// تاریخ امروز به شکل 2026-12-10
function todayString() {
    var now = new Date();
    var month = String(now.getMonth() + 1);
    var day = String(now.getDate());
    if (month.length === 1) { month = "0" + month; }
    if (day.length === 1) { day = "0" + day; }
    return now.getFullYear() + "-" + month + "-" + day;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function fail(message) {
    return { ok: false, message: message };
}

function success(message) {
    return { ok: true, message: message };
}

// بررسی فایل PDF (برای فایل مقاله و ضمیمه خلاصه) – BR-09
// file شیئی است با name و size؛ اگر فایلی انتخاب نشده باشد null است
function validatePdfFile(file) {
    if (!file) {
        return "";
    }
    if (file.name.toLowerCase().slice(-4) !== ".pdf") {
        return "فایل باید با قالب PDF باشد.";
    }
    if (file.size > LIMITS.fileMaxBytes) {
        return "حجم فایل نباید بیشتر از ۵ مگابایت باشد.";
    }
    return "";
}

// ---------- نشست کاربر (ورود و خروج) ----------

function loginUser(userId) {
    try {
        localStorage.setItem(SESSION_KEY, userId);
    } catch (error) {
        window.name = userId;
    }
}

function logoutUser() {
    try {
        localStorage.removeItem(SESSION_KEY);
    } catch (error) {
        // مهم نیست
    }
    window.name = "";
}

function getCurrentUser() {
    var userId = null;
    try {
        userId = localStorage.getItem(SESSION_KEY);
    } catch (error) {
        userId = null;
    }
    if (!userId && window.name) {
        userId = window.name;
    }
    if (!userId) {
        return null;
    }
    var user = findById(db.users, userId);
    // کاربری که حذف یا مسدود شده باشد دیگر واردشده حساب نمی‌شود
    if (!user || user.status !== "active") {
        return null;
    }
    return user;
}

// ---------- ثبت‌نام و ورود (FR-01, FR-02) ----------

function findUserByEmail(email) {
    var wanted = email.trim().toLowerCase();
    for (var i = 0; i < db.users.length; i++) {
        if (db.users[i].email.toLowerCase() === wanted) {
            return db.users[i];
        }
    }
    return null;
}

// اعتبارسنجی ثبت‌نام؛ خروجی: شیء خطاها بر اساس نام فیلد (خالی یعنی بدون خطا)
function validateRegistration(name, email, password) {
    var errors = {};
    if (name.trim() === "") {
        errors.name = "نام و نام خانوادگی نباید خالی باشد.";
    } else if (name.length > LIMITS.nameMax) {
        errors.name = "نام نباید بیشتر از ۱۰۰ نویسه باشد.";
    }
    if (email.trim() === "") {
        errors.email = "ایمیل را وارد کنید.";
    } else if (!isValidEmail(email.trim())) {
        errors.email = "قالب ایمیل معتبر نیست.";
    } else if (findUserByEmail(email) !== null) {
        errors.email = "این ایمیل قبلاً ثبت شده است.";   // BR-01
    }
    if (password.length < LIMITS.passwordMin) {
        errors.password = "رمز عبور باید حداقل ۸ نویسه باشد.";   // BR-02
    }
    return errors;
}

function registerUser(name, email, password) {
    var errors = validateRegistration(name, email, password);
    for (var key in errors) {
        return fail(errors[key]);
    }
    var user = {
        id: generateId("u", db.users),
        name: name.trim(),
        email: email.trim(),
        password: password,
        role: "user",            // BR-03: ثبت‌نام همیشه با نقش «کاربر» است
        status: "active",
        createdAt: todayString()
    };
    db.users.push(user);
    saveDatabase();
    return { ok: true, message: "ثبت‌نام با موفقیت انجام شد. اکنون وارد شوید.", user: user };
}

function authenticate(email, password) {
    var user = findUserByEmail(email);
    if (user === null || user.password !== password) {
        return fail("ایمیل یا رمز عبور اشتباه است.");
    }
    if (user.status === "blocked") {
        return fail("حساب کاربری شما مسدود شده است.");   // BR-04
    }
    return { ok: true, message: "ورود موفق", user: user };
}

// ---------- دسترسی به مقاله‌ها (BR-05) ----------

function isOwner(userId, article) {
    return article.ownerId === userId;
}

function findShare(articleId, recipientId) {
    for (var i = 0; i < db.shares.length; i++) {
        if (db.shares[i].articleId === articleId && db.shares[i].recipientId === recipientId) {
            return db.shares[i];
        }
    }
    return null;
}

// آیا این کاربر می‌تواند مقاله را ببیند؟ (صاحب مقاله یا گیرنده اشتراک)
function canViewArticle(userId, article) {
    return isOwner(userId, article) || findShare(article.id, userId) !== null;
}

// مقاله‌های کاربر: { mine: [...], shared: [...] }
function getArticlesOfUser(userId) {
    var result = { mine: [], shared: [] };
    for (var i = 0; i < db.articles.length; i++) {
        var article = db.articles[i];
        if (isOwner(userId, article)) {
            result.mine.push(article);
        } else if (findShare(article.id, userId) !== null) {
            result.shared.push(article);
        }
    }
    return result;
}

function getCategoryName(categoryId) {
    var category = findById(db.categories, categoryId);
    return category ? category.name : "نامشخص";
}

function getUserName(userId) {
    var user = findById(db.users, userId);
    return user ? user.name : "کاربر حذف‌شده";
}

function getReadingEntry(userId, articleId) {
    for (var i = 0; i < db.readingList.length; i++) {
        if (db.readingList[i].userId === userId && db.readingList[i].articleId === articleId) {
            return db.readingList[i];
        }
    }
    return null;
}

function getSummary(articleId) {
    for (var i = 0; i < db.summaries.length; i++) {
        if (db.summaries[i].articleId === articleId) {
            return db.summaries[i];
        }
    }
    return null;
}

function getNote(userId, articleId) {
    for (var i = 0; i < db.notes.length; i++) {
        if (db.notes[i].articleId === articleId && db.notes[i].userId === userId) {
            return db.notes[i];
        }
    }
    return null;
}

function getCommentsOfArticle(articleId) {
    var list = [];
    for (var i = 0; i < db.comments.length; i++) {
        if (db.comments[i].articleId === articleId) {
            list.push(db.comments[i]);
        }
    }
    return list;
}

function getSharesOfArticle(articleId) {
    var list = [];
    for (var i = 0; i < db.shares.length; i++) {
        if (db.shares[i].articleId === articleId) {
            list.push(db.shares[i]);
        }
    }
    return list;
}

// ---------- جست‌وجو و فیلتر (FR-06, BR-26) ----------

// filters = { search: "", categoryId: "", status: "" }  (مقدار خالی یعنی «همه»)
function articleMatchesFilters(article, userId, filters) {
    if (filters.categoryId !== "" && article.categoryId !== filters.categoryId) {
        return false;
    }
    if (filters.status !== "") {
        var entry = getReadingEntry(userId, article.id);
        if (entry === null || entry.status !== filters.status) {
            return false;
        }
    }
    var search = filters.search.trim().toLowerCase();
    if (search !== "") {
        var summary = getSummary(article.id);
        var text = article.title + " " + article.authors + " " + (summary ? summary.text : "");
        if (text.toLowerCase().indexOf(search) === -1) {
            return false;
        }
    }
    return true;
}

function filterArticles(articles, userId, filters) {
    var result = [];
    for (var i = 0; i < articles.length; i++) {
        if (articleMatchesFilters(articles[i], userId, filters)) {
            result.push(articles[i]);
        }
    }
    return result;
}

// ---------- مقاله‌ها: ثبت، ویرایش، حذف (FR-04, FR-07, FR-08) ----------

// data = { title, authors, year, categoryId, doi, link, file: {name,size} یا null }
// editingId: شناسه مقاله‌ای که در حال ویرایش است (برای ثبت جدید خالی)
function validateArticleData(data, ownerId, editingId) {
    var errors = {};
    var currentYear = new Date().getFullYear();

    if (data.title.trim() === "") {
        errors.title = "عنوان مقاله نباید خالی باشد.";
    } else if (data.title.length > LIMITS.titleMax) {
        errors.title = "عنوان مقاله نباید بیشتر از ۲۰۰ نویسه باشد.";
    }

    if (data.authors.trim() === "") {
        errors.authors = "نام نویسندگان نباید خالی باشد.";
    } else if (data.authors.length > LIMITS.authorsMax) {
        errors.authors = "نام نویسندگان نباید بیشتر از ۲۰۰ نویسه باشد.";
    }

    var yearText = String(data.year).trim();
    if (yearText === "") {
        errors.year = "سال انتشار را وارد کنید.";
    } else if (!/^\d{4}$/.test(yearText) || Number(yearText) < LIMITS.yearMin || Number(yearText) > currentYear) {
        errors.year = "سال انتشار باید یک سال معتبر چهار رقمی بین ۱۹۰۰ و " + currentYear + " باشد.";
    }

    if (data.categoryId === "" || findById(db.categories, data.categoryId) === null) {
        errors.categoryId = "یک دسته‌بندی معتبر انتخاب کنید.";
    }

    var doi = data.doi.trim();
    if (doi !== "") {
        if (!/^10\.\S+\/\S+$/.test(doi)) {
            errors.doi = "قالب DOI معتبر نیست (مثال: 10.1234/abc.2023.1).";
        } else {
            // BR-07: DOI در بین مقاله‌های یک صاحب یکتاست
            for (var i = 0; i < db.articles.length; i++) {
                var other = db.articles[i];
                if (other.ownerId === ownerId && other.id !== editingId &&
                    other.doi !== "" && other.doi.toLowerCase() === doi.toLowerCase()) {
                    errors.doi = "مقاله‌ای با این DOI قبلاً توسط شما ثبت شده است.";
                }
            }
        }
    }

    var link = data.link.trim();
    if (link !== "" && !/^https?:\/\/\S+$/i.test(link)) {
        errors.link = "لینک باید با http:// یا https:// شروع شود.";
    }

    var fileMessage = validatePdfFile(data.file);
    if (fileMessage !== "") {
        errors.file = fileMessage;
    }

    return errors;
}

// ساخت مقاله جدید و افزودن آن به فهرست مطالعه صاحب با وضعیت «در صف مطالعه» (BR-11)
function createArticle(ownerId, data) {
    var errors = validateArticleData(data, ownerId, null);
    for (var key in errors) {
        return { ok: false, message: errors[key], errors: errors };
    }
    var article = {
        id: generateId("a", db.articles),
        ownerId: ownerId,
        title: data.title.trim(),
        authors: data.authors.trim(),
        year: Number(data.year),
        categoryId: data.categoryId,
        doi: data.doi.trim(),
        link: data.link.trim(),
        fileName: data.file ? data.file.name : "",
        createdAt: todayString()
    };
    db.articles.push(article);
    db.readingList.push({
        id: generateId("r", db.readingList),
        userId: ownerId,
        articleId: article.id,
        status: "queued"
    });
    saveDatabase();
    return { ok: true, message: "مقاله با موفقیت ثبت شد.", article: article };
}

// ویرایش مقاله؛ فقط صاحب مقاله (BR-08)
function updateArticle(userId, articleId, data) {
    var article = findById(db.articles, articleId);
    if (article === null) {
        return fail("مقاله موردنظر پیدا نشد.");
    }
    if (!isOwner(userId, article)) {
        return fail("فقط صاحب مقاله می‌تواند آن را ویرایش کند.");
    }
    var errors = validateArticleData(data, userId, articleId);
    for (var key in errors) {
        return { ok: false, message: errors[key], errors: errors };
    }
    article.title = data.title.trim();
    article.authors = data.authors.trim();
    article.year = Number(data.year);
    article.categoryId = data.categoryId;
    article.doi = data.doi.trim();
    article.link = data.link.trim();
    if (data.file) {
        article.fileName = data.file.name;   // فقط اگر فایل جدید انتخاب شده باشد
    }
    saveDatabase();
    return { ok: true, message: "تغییرات مقاله ذخیره شد.", article: article };
}

// حذف یک آرایه از آیتم‌هایی که شرط داده‌شده را دارند (کمک‌کننده حذف وابسته‌ها)
function removeWhere(list, articleId) {
    var remaining = [];
    for (var i = 0; i < list.length; i++) {
        if (list[i].articleId !== articleId) {
            remaining.push(list[i]);
        }
    }
    return remaining;
}

// حذف مقاله؛ فقط صاحب مقاله. همه اطلاعات وابسته هم حذف می‌شوند (BR-10)
function deleteArticle(userId, articleId) {
    var article = findById(db.articles, articleId);
    if (article === null) {
        return fail("مقاله موردنظر پیدا نشد.");
    }
    if (!isOwner(userId, article)) {
        return fail("فقط صاحب مقاله می‌تواند آن را حذف کند.");
    }
    db.summaries = removeWhere(db.summaries, articleId);
    db.notes = removeWhere(db.notes, articleId);
    db.comments = removeWhere(db.comments, articleId);
    db.shares = removeWhere(db.shares, articleId);
    db.readingList = removeWhere(db.readingList, articleId);
    var remainingArticles = [];
    for (var i = 0; i < db.articles.length; i++) {
        if (db.articles[i].id !== articleId) {
            remainingArticles.push(db.articles[i]);
        }
    }
    db.articles = remainingArticles;
    saveDatabase();
    return success("مقاله و تمام اطلاعات وابسته به آن حذف شد.");
}

// ---------- فهرست مطالعه (FR-09) ----------

function changeReadingStatus(userId, articleId, newStatus) {
    var entry = getReadingEntry(userId, articleId);
    if (entry === null) {
        return fail("این مقاله در فهرست مطالعه شما نیست.");
    }
    var allowed = ALLOWED_TRANSITIONS[entry.status];
    if (allowed.indexOf(newStatus) === -1) {
        return fail("تغییر وضعیت از «" + READING_STATUSES[entry.status] + "» به «" +
            READING_STATUSES[newStatus] + "» مجاز نیست.");
    }
    entry.status = newStatus;
    saveDatabase();
    return success("وضعیت مطالعه به «" + READING_STATUSES[newStatus] + "» تغییر کرد.");
}

// ---------- خلاصه (FR-10): فقط صاحب مقاله (BR-14) ----------

function saveSummary(userId, articleId, text, file) {
    var article = findById(db.articles, articleId);
    if (article === null || !isOwner(userId, article)) {
        return fail("فقط صاحب مقاله می‌تواند خلاصه بنویسد.");
    }
    if (text.trim() === "") {
        return fail("متن خلاصه نباید خالی باشد.");
    }
    if (text.length > LIMITS.summaryMax) {
        return fail("متن خلاصه نباید بیشتر از ۵۰۰۰ نویسه باشد.");
    }
    var fileMessage = validatePdfFile(file);
    if (fileMessage !== "") {
        return fail(fileMessage);
    }
    var summary = getSummary(articleId);
    if (summary === null) {
        summary = { id: generateId("s", db.summaries), articleId: articleId, text: "", attachmentName: "", updatedAt: "" };
        db.summaries.push(summary);
    }
    summary.text = text.trim();
    if (file) {
        summary.attachmentName = file.name;
    }
    summary.updatedAt = todayString();
    saveDatabase();
    return success("خلاصه ذخیره شد.");
}

function deleteSummary(userId, articleId) {
    var article = findById(db.articles, articleId);
    if (article === null || !isOwner(userId, article)) {
        return fail("فقط صاحب مقاله می‌تواند خلاصه را حذف کند.");
    }
    db.summaries = removeWhere(db.summaries, articleId);
    saveDatabase();
    return success("خلاصه حذف شد.");
}

// ---------- یادداشت شخصی (FR-11, BR-15): فقط برای خود نویسنده ----------

function saveNote(userId, articleId, text) {
    var article = findById(db.articles, articleId);
    if (article === null || !canViewArticle(userId, article)) {
        return fail("شما به این مقاله دسترسی ندارید.");
    }
    if (text.trim() === "") {
        return fail("متن یادداشت نباید خالی باشد.");
    }
    if (text.length > LIMITS.noteMax) {
        return fail("متن یادداشت نباید بیشتر از ۲۰۰۰ نویسه باشد.");
    }
    var note = getNote(userId, articleId);
    if (note === null) {
        note = { id: generateId("n", db.notes), articleId: articleId, userId: userId, text: "", updatedAt: "" };
        db.notes.push(note);
    }
    note.text = text.trim();
    note.updatedAt = todayString();
    saveDatabase();
    return success("یادداشت ذخیره شد.");
}

function deleteNote(userId, articleId) {
    var note = getNote(userId, articleId);
    if (note === null) {
        return fail("یادداشتی برای حذف وجود ندارد.");
    }
    var remaining = [];
    for (var i = 0; i < db.notes.length; i++) {
        if (db.notes[i].id !== note.id) {
            remaining.push(db.notes[i]);
        }
    }
    db.notes = remaining;
    saveDatabase();
    return success("یادداشت حذف شد.");
}

// ---------- نظرها (FR-14, FR-15, BR-21, BR-22) ----------

function addComment(userId, articleId, text) {
    var article = findById(db.articles, articleId);
    if (article === null || !canViewArticle(userId, article)) {
        return fail("شما به این مقاله دسترسی ندارید.");
    }
    if (text.trim() === "") {
        return fail("متن نظر نباید خالی باشد.");
    }
    if (text.length > LIMITS.commentMax) {
        return fail("متن نظر نباید بیشتر از ۱۰۰۰ نویسه باشد.");
    }
    var today = todayString();
    db.comments.push({
        id: generateId("cm", db.comments),
        articleId: articleId,
        userId: userId,
        text: text.trim(),
        createdAt: today,
        updatedAt: today
    });
    saveDatabase();
    return success("نظر شما ثبت شد.");
}

// ویرایش نظر: فقط نویسنده نظر
function updateComment(userId, commentId, text) {
    var comment = findById(db.comments, commentId);
    if (comment === null) {
        return fail("نظر موردنظر پیدا نشد.");
    }
    if (comment.userId !== userId) {
        return fail("فقط نویسنده نظر می‌تواند آن را ویرایش کند.");
    }
    if (text.trim() === "") {
        return fail("متن نظر نباید خالی باشد.");
    }
    if (text.length > LIMITS.commentMax) {
        return fail("متن نظر نباید بیشتر از ۱۰۰۰ نویسه باشد.");
    }
    comment.text = text.trim();
    comment.updatedAt = todayString();
    saveDatabase();
    return success("نظر ویرایش شد.");
}

// حذف نظر: نویسنده نظر یا صاحب مقاله
function deleteComment(userId, commentId) {
    var comment = findById(db.comments, commentId);
    if (comment === null) {
        return fail("نظر موردنظر پیدا نشد.");
    }
    var article = findById(db.articles, comment.articleId);
    var isAuthor = comment.userId === userId;
    var isArticleOwner = article !== null && isOwner(userId, article);
    if (!isAuthor && !isArticleOwner) {
        return fail("شما اجازه حذف این نظر را ندارید.");
    }
    var remaining = [];
    for (var i = 0; i < db.comments.length; i++) {
        if (db.comments[i].id !== commentId) {
            remaining.push(db.comments[i]);
        }
    }
    db.comments = remaining;
    saveDatabase();
    return success("نظر حذف شد.");
}

// ---------- اشتراک‌گذاری (FR-12, FR-13, BR-16 تا BR-20) ----------

function shareArticle(userId, articleId, email) {
    var article = findById(db.articles, articleId);
    if (article === null || !isOwner(userId, article)) {
        return fail("فقط صاحب مقاله می‌تواند آن را به اشتراک بگذارد.");
    }
    if (email.trim() === "") {
        return fail("ایمیل گیرنده را وارد کنید.");
    }
    if (!isValidEmail(email.trim())) {
        return fail("قالب ایمیل معتبر نیست.");
    }
    var recipient = findUserByEmail(email);
    if (recipient === null || recipient.role !== "user" || recipient.status !== "active") {
        return fail("کاربر فعالی با این ایمیل پیدا نشد.");   // BR-16
    }
    if (recipient.id === userId) {
        return fail("نمی‌توانید مقاله را با خودتان به اشتراک بگذارید.");   // BR-17
    }
    if (findShare(articleId, recipient.id) !== null) {
        return fail("این مقاله قبلاً با این کاربر به اشتراک گذاشته شده است.");   // BR-17
    }
    db.shares.push({
        id: generateId("sh", db.shares),
        articleId: articleId,
        recipientId: recipient.id,
        sharedAt: todayString()
    });
    // BR-11: مقاله اشتراکی با وضعیت «در صف مطالعه» به فهرست مطالعه گیرنده اضافه می‌شود
    if (getReadingEntry(recipient.id, articleId) === null) {
        db.readingList.push({
            id: generateId("r", db.readingList),
            userId: recipient.id,
            articleId: articleId,
            status: "queued"
        });
    }
    saveDatabase();
    return success("مقاله با «" + recipient.name + "» به اشتراک گذاشته شد.");
}

// لغو اشتراک؛ فقط صاحب مقاله (BR-20)
function unshareArticle(userId, shareId) {
    var share = findById(db.shares, shareId);
    if (share === null) {
        return fail("اشتراک موردنظر پیدا نشد.");
    }
    var article = findById(db.articles, share.articleId);
    if (article === null || !isOwner(userId, article)) {
        return fail("فقط صاحب مقاله می‌تواند اشتراک را لغو کند.");
    }
    var recipientId = share.recipientId;

    // حذف خود اشتراک
    var remainingShares = [];
    for (var i = 0; i < db.shares.length; i++) {
        if (db.shares[i].id !== shareId) {
            remainingShares.push(db.shares[i]);
        }
    }
    db.shares = remainingShares;

    // حذف وضعیت مطالعه و یادداشت‌های شخصی گیرنده درباره این مقاله
    var remainingReading = [];
    for (var j = 0; j < db.readingList.length; j++) {
        var entry = db.readingList[j];
        if (!(entry.userId === recipientId && entry.articleId === article.id)) {
            remainingReading.push(entry);
        }
    }
    db.readingList = remainingReading;

    var remainingNotes = [];
    for (var k = 0; k < db.notes.length; k++) {
        var note = db.notes[k];
        if (!(note.userId === recipientId && note.articleId === article.id)) {
            remainingNotes.push(note);
        }
    }
    db.notes = remainingNotes;

    // نظرهای گیرنده حذف نمی‌شوند و برای صاحب مقاله باقی می‌مانند
    saveDatabase();
    return success("اشتراک لغو شد و دسترسی «" + getUserName(recipientId) + "» به مقاله قطع شد.");
}

// ---------- مدیریت دسته‌بندی‌ها (FR-16, BR-25) ----------

function countArticlesInCategory(categoryId) {
    var count = 0;
    for (var i = 0; i < db.articles.length; i++) {
        if (db.articles[i].categoryId === categoryId) {
            count++;
        }
    }
    return count;
}

// بررسی نام دسته‌بندی؛ ignoreId برای ویرایش (نام خود دسته‌بندی تکراری حساب نمی‌شود)
function validateCategoryName(name, ignoreId) {
    var clean = name.trim();
    if (clean === "") {
        return "نام دسته‌بندی نباید خالی باشد.";
    }
    if (clean.length > LIMITS.categoryMax) {
        return "نام دسته‌بندی نباید بیشتر از ۵۰ نویسه باشد.";
    }
    for (var i = 0; i < db.categories.length; i++) {
        if (db.categories[i].id !== ignoreId && db.categories[i].name.toLowerCase() === clean.toLowerCase()) {
            return "دسته‌بندی دیگری با این نام وجود دارد.";
        }
    }
    return "";
}

function addCategory(name) {
    var message = validateCategoryName(name, "");
    if (message !== "") {
        return fail(message);
    }
    db.categories.push({ id: generateId("c", db.categories), name: name.trim() });
    saveDatabase();
    return success("دسته‌بندی جدید اضافه شد.");
}

function renameCategory(categoryId, name) {
    var category = findById(db.categories, categoryId);
    if (category === null) {
        return fail("دسته‌بندی موردنظر پیدا نشد.");
    }
    var message = validateCategoryName(name, categoryId);
    if (message !== "") {
        return fail(message);
    }
    category.name = name.trim();
    saveDatabase();
    return success("نام دسته‌بندی ویرایش شد.");
}

// دسته‌بندی‌ای که حداقل یک مقاله دارد قابل حذف نیست
function deleteCategory(categoryId) {
    var category = findById(db.categories, categoryId);
    if (category === null) {
        return fail("دسته‌بندی موردنظر پیدا نشد.");
    }
    var count = countArticlesInCategory(categoryId);
    if (count > 0) {
        return fail("این دسته‌بندی توسط " + count + " مقاله استفاده می‌شود و قابل حذف نیست.");
    }
    var remaining = [];
    for (var i = 0; i < db.categories.length; i++) {
        if (db.categories[i].id !== categoryId) {
            remaining.push(db.categories[i]);
        }
    }
    db.categories = remaining;
    saveDatabase();
    return success("دسته‌بندی حذف شد.");
}

// ---------- مدیریت کاربران (FR-17, BR-24) ----------

// status: "blocked" یا "active"؛ فقط برای کاربران با نقش «کاربر»
function setUserStatus(userId, status) {
    var user = findById(db.users, userId);
    if (user === null) {
        return fail("کاربر موردنظر پیدا نشد.");
    }
    if (user.role !== "user") {
        return fail("وضعیت حساب ادمین قابل تغییر نیست.");
    }
    user.status = status;
    saveDatabase();
    if (status === "blocked") {
        return success("کاربر «" + user.name + "» مسدود شد.");
    }
    return success("کاربر «" + user.name + "» دوباره فعال شد.");
}

// ---------- گزارش‌های ادمین (FR-18) – فقط عدد و آمار، بدون محتوای مقاله‌ها ----------

// R-01: تعداد ثبت‌نام‌ها در هر ماه (فقط کاربران با نقش «کاربر»)
// خروجی: [{ month: "2026-01", count: 1 }, ...] از اولین تا آخرین ماه (ماه‌های بدون ثبت‌نام عدد صفر دارند)
function reportRegistrationsPerMonth() {
    var counts = {};
    var first = "";
    var last = "";
    for (var i = 0; i < db.users.length; i++) {
        var user = db.users[i];
        if (user.role !== "user") {
            continue;
        }
        var month = user.createdAt.substring(0, 7);
        counts[month] = (counts[month] || 0) + 1;
        if (first === "" || month < first) { first = month; }
        if (last === "" || month > last) { last = month; }
    }
    var result = [];
    if (first === "") {
        return result;
    }
    var year = parseInt(first.substring(0, 4), 10);
    var monthNumber = parseInt(first.substring(5, 7), 10);
    var current = first;
    while (current <= last) {
        result.push({ month: current, count: counts[current] || 0 });
        monthNumber++;
        if (monthNumber > 12) {
            monthNumber = 1;
            year++;
        }
        current = year + "-" + (monthNumber < 10 ? "0" + monthNumber : String(monthNumber));
    }
    return result;
}

// R-02: تعداد مقاله‌ها به تفکیک دسته‌بندی (دسته‌بندی بدون مقاله با عدد صفر)
function reportArticlesPerCategory() {
    var result = [];
    for (var i = 0; i < db.categories.length; i++) {
        result.push({ name: db.categories[i].name, count: countArticlesInCategory(db.categories[i].id) });
    }
    return result;
}

// R-03: توزیع وضعیت‌های مطالعه (تعداد رکوردهای فهرست مطالعه در هر وضعیت)
function reportReadingStatusDistribution() {
    var counts = { queued: 0, reading: 0, done: 0 };
    for (var i = 0; i < db.readingList.length; i++) {
        counts[db.readingList[i].status]++;
    }
    return [
        { name: READING_STATUSES.queued, count: counts.queued },
        { name: READING_STATUSES.reading, count: counts.reading },
        { name: READING_STATUSES.done, count: counts.done }
    ];
}

// R-04: ۱۰ کاربر دارای بیشترین مقاله (نام، ایمیل، تعداد) به ترتیب نزولی
function reportTopUsers() {
    var list = [];
    for (var i = 0; i < db.users.length; i++) {
        var user = db.users[i];
        if (user.role !== "user") {
            continue;
        }
        var count = 0;
        for (var j = 0; j < db.articles.length; j++) {
            if (db.articles[j].ownerId === user.id) {
                count++;
            }
        }
        if (count > 0) {
            list.push({ name: user.name, email: user.email, count: count });
        }
    }
    list.sort(function (a, b) {
        return b.count - a.count;
    });
    return list.slice(0, 10);
}
