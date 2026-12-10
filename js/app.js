// =====================================================
// app.js  –  بخش‌های مشترک همه صفحه‌ها
//
// - ساخت Header، منوی ناوبری (Navigation) و Footer یکسان
// - کنترل دسترسی بر اساس نقش (شبیه‌سازی‌شده در JavaScript)
// - نمایش پیام‌های موفقیت، خطا و هشدار
// - چند تابع کمکی (escapeHtml، فارسی‌سازی ارقام، ...)
//
// هر صفحه در تگ <body> نوشته است چه کسی اجازه ورود دارد:
//   data-access="guest" → فقط کسی که وارد نشده (ثبت‌نام و ورود)
//   data-access="user"  → فقط نقش «کاربر»
//   data-access="admin" → فقط نقش «ادمین»
// =====================================================

var currentUser = null;               // کاربر واردشده (یا null)
var FLASH_KEY = "articleSystem.flash"; // پیامی که بعد از رفتن به صفحه دیگر نمایش داده می‌شود

// ---------- تابع‌های کمکی ----------

// جلوگیری از اجرای کد HTML داخل متن کاربر
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// تبدیل ارقام انگلیسی به فارسی (فقط برای نمایش)
function fa(value) {
    var digits = "۰۱۲۳۴۵۶۷۸۹";
    return String(value).replace(/\d/g, function (digit) {
        return digits.charAt(Number(digit));
    });
}

// نمایش تاریخ: 2026-12-10  →  ۲۰۲۶/۱۲/۱۰
function formatDate(isoDate) {
    return fa(isoDate.replace(/-/g, "/"));
}

function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
}

function goTo(page) {
    window.location.href = page;
}

// صفحه اصلی هر نقش بعد از ورود
function homePageFor(user) {
    if (user.role === "admin") {
        return "admin-reports.html";
    }
    return "articles.html";
}

function roleLabel(role) {
    if (role === "admin") {
        return "ادمین";
    }
    return "کاربر";
}

// ---------- پیام‌ها ----------

// نمایش پیام در همین صفحه؛ type یکی از: success, error, warning, info
function showMessage(type, text) {
    var area = document.getElementById("message-area");
    if (!area) {
        return;
    }
    area.innerHTML =
        '<div class="message message-' + type + '" role="alert">' +
        '<span>' + escapeHtml(text) + '</span>' +
        '<button type="button" class="message-close" aria-label="بستن پیام">×</button>' +
        '</div>';
    area.querySelector(".message-close").onclick = function () {
        area.innerHTML = "";
    };
}

function clearMessage() {
    var area = document.getElementById("message-area");
    if (area) {
        area.innerHTML = "";
    }
}

// ذخیره پیام برای نمایش در صفحه بعدی (مثلاً بعد از ثبت‌نام و رفتن به صفحه ورود)
function setFlash(type, text) {
    try {
        sessionStorage.setItem(FLASH_KEY, JSON.stringify({ type: type, text: text }));
    } catch (error) {
        // اگر ذخیره ممکن نبود، پیام نمایش داده نمی‌شود
    }
}

function showFlash() {
    var text = null;
    try {
        text = sessionStorage.getItem(FLASH_KEY);
        sessionStorage.removeItem(FLASH_KEY);
    } catch (error) {
        text = null;
    }
    if (text !== null) {
        var flash = JSON.parse(text);
        showMessage(flash.type, flash.text);
    }
}

// ---------- خطای فیلدهای فرم ----------

function clearFieldErrors(form) {
    var errors = form.querySelectorAll(".field-error");
    for (var i = 0; i < errors.length; i++) {
        errors[i].parentNode.removeChild(errors[i]);
    }
    var inputs = form.querySelectorAll(".has-error");
    for (var j = 0; j < inputs.length; j++) {
        inputs[j].classList.remove("has-error");
    }
}

// errors مانند { title: "...", year: "..." }؛ کلیدها همان name فیلدها هستند
function showFieldErrors(form, errors) {
    clearFieldErrors(form);
    for (var name in errors) {
        var input = form.querySelector('[name="' + name + '"]');
        if (input) {
            input.classList.add("has-error");
            var message = document.createElement("p");
            message.className = "field-error";
            message.textContent = errors[name];
            input.parentNode.appendChild(message);
        }
    }
}

// آیا شیء خطاها حداقل یک خطا دارد؟
function hasErrors(errors) {
    for (var key in errors) {
        return true;
    }
    return false;
}

// ---------- ساخت HTML قطعه‌های تکراری ----------

// گزینه‌های لیست دسته‌بندی؛ firstLabel متن گزینه اول است (مثلاً «همه دسته‌بندی‌ها»)
function categoryOptionsHtml(selectedId, firstLabel) {
    var html = '<option value="">' + escapeHtml(firstLabel) + '</option>';
    for (var i = 0; i < db.categories.length; i++) {
        var category = db.categories[i];
        var selected = category.id === selectedId ? " selected" : "";
        html += '<option value="' + escapeHtml(category.id) + '"' + selected + '>' +
            escapeHtml(category.name) + '</option>';
    }
    return html;
}

function statusBadgeHtml(status) {
    return '<span class="badge badge-status-' + status + '">' + escapeHtml(READING_STATUSES[status]) + '</span>';
}

// ---------- Header، Navigation و Footer ----------

function getNavItems(user) {
    if (user === null) {
        return [
            { page: "login", href: "login.html", label: "ورود" },
            { page: "register", href: "register.html", label: "ثبت‌نام" }
        ];
    }
    if (user.role === "admin") {
        return [
            { page: "admin-reports", href: "admin-reports.html", label: "گزارش‌ها" },
            { page: "admin-users", href: "admin-users.html", label: "مدیریت کاربران" },
            { page: "admin-categories", href: "admin-categories.html", label: "مدیریت دسته‌بندی‌ها" }
        ];
    }
    return [
        { page: "articles", href: "articles.html", label: "فهرست مقالات" },
        { page: "article-form", href: "article-form.html", label: "ثبت مقاله" },
        { page: "reading-list", href: "reading-list.html", label: "فهرست مطالعه" }
    ];
}

function renderHeader() {
    var header = document.getElementById("site-header");
    var currentPage = document.body.getAttribute("data-page");
    var items = getNavItems(currentUser);

    var navHtml = "";
    for (var i = 0; i < items.length; i++) {
        var active = items[i].page === currentPage;
        navHtml += '<li><a href="' + items[i].href + '"' + (active ? ' class="active" aria-current="page"' : "") + ">" +
            escapeHtml(items[i].label) + "</a></li>";
    }

    // وضعیت فعلی کاربر در هدر: نام، نقش و دکمه خروج
    var userHtml = "";
    if (currentUser !== null) {
        userHtml =
            '<div class="user-box">' +
            '<span class="user-name">' + escapeHtml(currentUser.name) + '</span>' +
            '<span class="badge badge-role-' + currentUser.role + '">' + roleLabel(currentUser.role) + '</span>' +
            '<button type="button" id="logout-button" class="btn btn-light btn-small">خروج</button>' +
            '</div>';
    } else {
        userHtml = '<div class="user-box"><span class="user-name">مهمان (وارد نشده‌اید)</span></div>';
    }

    var brandLink = currentUser !== null ? homePageFor(currentUser) : "login.html";

    header.className = "site-header";
    header.innerHTML =
        '<div class="header-inner">' +
        '<a class="brand" href="' + brandLink + '">مدیریت مقالات دانشجویی</a>' +
        '<button type="button" id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="main-nav">☰ منو</button>' +
        '<nav id="main-nav" class="main-nav" aria-label="منوی اصلی"><ul>' + navHtml + '</ul></nav>' +
        userHtml +
        '</div>';

    // باز و بسته شدن منو در موبایل
    document.getElementById("nav-toggle").onclick = function () {
        var nav = document.getElementById("main-nav");
        var isOpen = nav.classList.toggle("nav-open");
        this.setAttribute("aria-expanded", isOpen ? "true" : "false");
    };

    var logoutButton = document.getElementById("logout-button");
    if (logoutButton) {
        logoutButton.onclick = function () {
            logoutUser();
            setFlash("success", "با موفقیت از سامانه خارج شدید.");
            goTo("login.html");
        };
    }
}

function renderFooter() {
    var footer = document.getElementById("site-footer");
    footer.className = "site-footer";
    footer.innerHTML =
        '<div class="footer-inner">' +
        '<p>پروژه نهایی درس طراحی وب – فاز دوم (Frontend)</p>' +
        '<p>بهراد صدیقی – شماره دانشجویی ۴۰۲۱۰۳۲۲۸</p>' +
        '<p><button type="button" id="reset-data" class="link-button">بازنشانی داده‌های نمونه</button></p>' +
        '</div>';

    document.getElementById("reset-data").onclick = function () {
        if (confirm("همه تغییرات شما پاک می‌شود و داده‌های نمونه اولیه برمی‌گردد. ادامه می‌دهید؟")) {
            resetDatabase();
            setFlash("success", "داده‌های نمونه به حالت اولیه برگشت.");
            goTo("login.html");
        }
    };
}

// ---------- شروع هر صفحه ----------

// اگر کاربر اجازه دیدن صفحه را داشته باشد true برمی‌گرداند
// و گرنه او را به صفحه مناسب می‌فرستد و false برمی‌گرداند
function initPage() {
    var access = document.body.getAttribute("data-access");
    currentUser = getCurrentUser();

    if (access === "guest" && currentUser !== null) {
        goTo(homePageFor(currentUser));
        return false;
    }

    if (access === "user" || access === "admin") {
        if (currentUser === null) {
            setFlash("warning", "برای مشاهده این صفحه ابتدا وارد شوید.");
            goTo("login.html");
            return false;
        }
        if (currentUser.role !== access) {
            setFlash("error", "شما به این صفحه دسترسی ندارید.");
            goTo(homePageFor(currentUser));
            return false;
        }
    }

    renderHeader();
    renderFooter();
    showFlash();
    return true;
}
