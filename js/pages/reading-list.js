// صفحه فهرست مطالعه (FR-09)
// مقاله‌های کاربر در سه گروه نمایش داده می‌شوند و وضعیت فقط طبق انتقال‌های مجاز (BR-12) تغییر می‌کند.

// متن دکمه برای هر انتقال: "وضعیت فعلی_وضعیت جدید"
var TRANSITION_LABELS = {
    "queued_reading": "شروع مطالعه",
    "reading_done": "اتمام مطالعه",
    "reading_queued": "بازگشت به صف مطالعه",
    "done_reading": "بازگشت به حال مطالعه"
};

var STATUS_ORDER = ["queued", "reading", "done"];

function buildReadingItem(entry, article) {
    var ownerText = isOwner(currentUser.id, article) ? "مقاله من" : "اشتراکی از طرف " + getUserName(article.ownerId);
    var html = '<div class="reading-item">' +
        '<h3><a href="article-detail.html?id=' + encodeURIComponent(article.id) + '">' + escapeHtml(article.title) + '</a></h3>' +
        '<div class="hint">' + escapeHtml(ownerText) + ' • ' + escapeHtml(getCategoryName(article.categoryId)) + '</div>' +
        '<div class="item-actions">';

    // فقط دکمه‌های انتقال مجاز از وضعیت فعلی نمایش داده می‌شوند
    var allowed = ALLOWED_TRANSITIONS[entry.status];
    for (var i = 0; i < allowed.length; i++) {
        var label = TRANSITION_LABELS[entry.status + "_" + allowed[i]];
        html += '<button type="button" class="btn btn-small" data-action="change-status" ' +
            'data-article="' + escapeHtml(article.id) + '" data-status="' + allowed[i] + '">' + escapeHtml(label) + '</button>';
    }
    return html + '</div></div>';
}

function renderReadingGroups() {
    var html = "";

    for (var s = 0; s < STATUS_ORDER.length; s++) {
        var status = STATUS_ORDER[s];
        var items = "";
        var count = 0;

        for (var i = 0; i < db.readingList.length; i++) {
            var entry = db.readingList[i];
            if (entry.userId === currentUser.id && entry.status === status) {
                var article = findById(db.articles, entry.articleId);
                if (article !== null) {
                    items += buildReadingItem(entry, article);
                    count++;
                }
            }
        }

        if (count === 0) {
            items = '<p class="empty-state">مقاله‌ای در این وضعیت نیست.</p>';
        }
        html += '<section class="card"><h2>' + escapeHtml(READING_STATUSES[status]) + ' (' + fa(count) + ')</h2>' + items + '</section>';
    }

    document.getElementById("reading-groups").innerHTML = html;
}

function startReadingListPage() {
    var root = document.getElementById("reading-groups");

    root.addEventListener("click", function (event) {
        var button = event.target.closest('[data-action="change-status"]');
        if (button === null) {
            return;
        }
        var result = changeReadingStatus(currentUser.id, button.getAttribute("data-article"), button.getAttribute("data-status"));
        showMessage(result.ok ? "success" : "error", result.message);
        renderReadingGroups();
    });

    renderReadingGroups();
}

if (initPage()) {
    startReadingListPage();
}
