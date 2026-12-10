// صفحه فهرست مقالات (FR-05, FR-06): مقاله‌های من + مقاله‌های اشتراکی با جست‌وجو و فیلتر

var filterForm = null;

// خواندن مقدارهای جست‌وجو و فیلتر از فرم
function readFilters() {
    return {
        search: filterForm.elements["search"].value,
        categoryId: filterForm.elements["categoryId"].value,
        status: filterForm.elements["status"].value
    };
}

function isFilterActive(filters) {
    return filters.search.trim() !== "" || filters.categoryId !== "" || filters.status !== "";
}

// ساخت جدول مقاله‌ها؛ showOwner: آیا ستون «صاحب مقاله» نمایش داده شود (برای مقاله‌های اشتراکی)
function buildArticleTable(articles, showOwner) {
    var html = '<div class="table-wrapper"><table class="data-table"><thead><tr>' +
        '<th>عنوان</th><th>نویسندگان</th><th>سال</th><th>دسته‌بندی</th>' +
        (showOwner ? '<th>صاحب مقاله</th>' : '') +
        '<th>وضعیت مطالعه من</th><th>عملیات</th></tr></thead><tbody>';

    for (var i = 0; i < articles.length; i++) {
        var article = articles[i];
        var entry = getReadingEntry(currentUser.id, article.id);
        var statusHtml = entry !== null ? statusBadgeHtml(entry.status) : "—";

        html += "<tr>" +
            '<td data-label="عنوان"><a href="article-detail.html?id=' + encodeURIComponent(article.id) + '">' +
            escapeHtml(article.title) + "</a></td>" +
            '<td data-label="نویسندگان">' + escapeHtml(article.authors) + "</td>" +
            '<td data-label="سال">' + fa(article.year) + "</td>" +
            '<td data-label="دسته‌بندی">' + escapeHtml(getCategoryName(article.categoryId)) + "</td>" +
            (showOwner ? '<td data-label="صاحب مقاله">' + escapeHtml(getUserName(article.ownerId)) + "</td>" : "") +
            '<td data-label="وضعیت مطالعه من">' + statusHtml + "</td>" +
            '<td data-label="عملیات" class="actions">' +
            '<a class="btn btn-small" href="article-detail.html?id=' + encodeURIComponent(article.id) + '">جزئیات</a>';
        if (!showOwner) {
            html += '<a class="btn btn-small btn-secondary" href="article-form.html?id=' +
                encodeURIComponent(article.id) + '">ویرایش</a>';
        }
        html += "</td></tr>";
    }

    return html + "</tbody></table></div>";
}

// نمایش هر دو فهرست بر اساس فیلترهای فعلی
function renderLists() {
    var filters = readFilters();
    var all = getArticlesOfUser(currentUser.id);
    var mine = filterArticles(all.mine, currentUser.id, filters);
    var shared = filterArticles(all.shared, currentUser.id, filters);

    var mineBox = document.getElementById("mine-list");
    var sharedBox = document.getElementById("shared-list");

    if (mine.length > 0) {
        mineBox.innerHTML = '<p class="hint">تعداد: ' + fa(mine.length) + '</p>' + buildArticleTable(mine, false);
    } else if (isFilterActive(filters)) {
        mineBox.innerHTML = '<p class="empty-state">مقاله‌ای با این جست‌وجو و فیلتر پیدا نشد.</p>';
    } else {
        mineBox.innerHTML = '<p class="empty-state">هنوز مقاله‌ای ثبت نکرده‌اید. از دکمه «ثبت مقاله جدید» شروع کنید.</p>';
    }

    if (shared.length > 0) {
        sharedBox.innerHTML = '<p class="hint">تعداد: ' + fa(shared.length) + '</p>' + buildArticleTable(shared, true);
    } else if (isFilterActive(filters)) {
        sharedBox.innerHTML = '<p class="empty-state">مقاله اشتراکی‌ای با این جست‌وجو و فیلتر پیدا نشد.</p>';
    } else {
        sharedBox.innerHTML = '<p class="empty-state">هنوز مقاله‌ای با شما به اشتراک گذاشته نشده است.</p>';
    }
}

function startArticlesPage() {
    filterForm = document.getElementById("filter-form");
    filterForm.elements["categoryId"].innerHTML = categoryOptionsHtml("", "همه دسته‌بندی‌ها");

    // با هر تایپ یا تغییر انتخاب، فهرست دوباره نمایش داده می‌شود
    filterForm.elements["search"].addEventListener("input", renderLists);
    filterForm.elements["categoryId"].addEventListener("change", renderLists);
    filterForm.elements["status"].addEventListener("change", renderLists);
    filterForm.addEventListener("submit", function (event) {
        event.preventDefault();
    });

    document.getElementById("clear-filters").onclick = function () {
        filterForm.reset();
        renderLists();
    };

    renderLists();
}

if (initPage()) {
    startArticlesPage();
}
