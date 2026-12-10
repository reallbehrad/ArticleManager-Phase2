// صفحه جزئیات مقاله (FR-05, FR-10 تا FR-15)
// آدرس: article-detail.html?id=a1
//
// قوانین نمایش:
// - صاحب مقاله: مشخصات، خلاصه (قابل ویرایش)، یادداشت شخصی خودش، نظرها، اشتراک‌گذاری
// - گیرنده اشتراک: مشخصات، خلاصه صاحب مقاله (فقط خواندنی)، یادداشت شخصی خودش، نظرها

var article = null;             // مقاله‌ای که صفحه نمایش می‌دهد
var isArticleOwner = false;     // آیا کاربر فعلی صاحب مقاله است؟
var editingCommentId = null;    // شناسه نظری که در حال ویرایش است
var detailRoot = null;          // عنصر اصلی صفحه

// ---------- ساخت HTML بخش‌ها ----------

function infoHtml() {
    var entry = getReadingEntry(currentUser.id, article.id);
    var statusHtml = entry !== null ? statusBadgeHtml(entry.status) : "—";
    var ownerHtml = escapeHtml(getUserName(article.ownerId)) + " " +
        (isArticleOwner ? '<span class="badge badge-owner">مقاله من</span>' : '<span class="badge badge-shared">اشتراکی با من</span>');

    var linkHtml = "—";
    if (article.link !== "" && /^https?:\/\//i.test(article.link)) {
        linkHtml = '<a href="' + escapeHtml(article.link) + '" target="_blank" rel="noopener noreferrer" dir="ltr">' +
            escapeHtml(article.link) + "</a>";
    }

    var actionsHtml = '<a class="btn btn-secondary" href="articles.html">بازگشت به فهرست</a>';
    if (isArticleOwner) {
        actionsHtml = '<a class="btn" href="article-form.html?id=' + encodeURIComponent(article.id) + '">ویرایش مقاله</a>' + actionsHtml;
    }

    return '<section class="card">' +
        '<div class="page-header"><h1>' + escapeHtml(article.title) + '</h1><div class="form-actions">' + actionsHtml + '</div></div>' +
        '<dl class="info-list">' +
        '<dt>نویسندگان</dt><dd>' + escapeHtml(article.authors) + '</dd>' +
        '<dt>سال انتشار</dt><dd>' + fa(article.year) + '</dd>' +
        '<dt>دسته‌بندی</dt><dd>' + escapeHtml(getCategoryName(article.categoryId)) + '</dd>' +
        '<dt>DOI</dt><dd dir="ltr" style="text-align:right">' + (article.doi !== "" ? escapeHtml(article.doi) : "—") + '</dd>' +
        '<dt>لینک مقاله</dt><dd>' + linkHtml + '</dd>' +
        '<dt>فایل مقاله</dt><dd>' + (article.fileName !== "" ? escapeHtml(article.fileName) : "—") + '</dd>' +
        '<dt>صاحب مقاله</dt><dd>' + ownerHtml + '</dd>' +
        '<dt>تاریخ ثبت</dt><dd>' + formatDate(article.createdAt) + '</dd>' +
        '<dt>وضعیت مطالعه من</dt><dd>' + statusHtml + ' <a href="reading-list.html">(تغییر در فهرست مطالعه)</a></dd>' +
        '</dl></section>';
}

function summaryHtml() {
    var summary = getSummary(article.id);
    var html = '<section class="card"><h2>خلاصه مقاله</h2>';

    if (!isArticleOwner) {
        // گیرنده اشتراک فقط می‌تواند خلاصه را ببیند (BR-14, BR-19)
        if (summary === null) {
            return html + '<p class="empty-state">صاحب مقاله هنوز خلاصه‌ای ثبت نکرده است.</p></section>';
        }
        html += '<p class="text-block">' + escapeHtml(summary.text) + '</p>';
        if (summary.attachmentName !== "") {
            html += '<p class="hint">فایل ضمیمه: ' + escapeHtml(summary.attachmentName) + '</p>';
        }
        return html + '<p class="hint">آخرین به‌روزرسانی: ' + formatDate(summary.updatedAt) + '</p></section>';
    }

    // صاحب مقاله: فرم نوشتن و ویرایش خلاصه
    var text = summary !== null ? summary.text : "";
    html += '<form data-form="summary" novalidate>' +
        '<div class="field"><label for="summary-text">متن خلاصه</label>' +
        '<textarea id="summary-text" name="text" rows="6">' + escapeHtml(text) + '</textarea></div>' +
        '<div class="field"><label for="summary-file">فایل PDF ضمیمه <span class="optional">(اختیاری، حداکثر ۵ مگابایت)</span></label>' +
        '<input type="file" id="summary-file" name="file" accept=".pdf,application/pdf">';
    if (summary !== null && summary.attachmentName !== "") {
        html += '<p class="hint">ضمیمه ثبت‌شده: ' + escapeHtml(summary.attachmentName) + '</p>';
    }
    html += '</div><div class="form-actions"><button type="submit" class="btn">' +
        (summary !== null ? "ذخیره تغییرات خلاصه" : "ثبت خلاصه") + '</button>';
    if (summary !== null) {
        html += '<button type="button" class="btn btn-danger" data-action="delete-summary">حذف خلاصه</button>';
    }
    return html + '</div></form></section>';
}

function noteHtml() {
    var note = getNote(currentUser.id, article.id);
    var text = note !== null ? note.text : "";
    var html = '<section class="card"><h2>یادداشت شخصی من</h2>' +
        '<p class="hint">این یادداشت فقط برای خود شما قابل مشاهده است.</p>' +
        '<form data-form="note" novalidate>' +
        '<div class="field"><label for="note-text">متن یادداشت</label>' +
        '<textarea id="note-text" name="text" rows="4">' + escapeHtml(text) + '</textarea></div>' +
        '<div class="form-actions"><button type="submit" class="btn">' + (note !== null ? "ذخیره تغییرات یادداشت" : "ثبت یادداشت") + '</button>';
    if (note !== null) {
        html += '<button type="button" class="btn btn-danger" data-action="delete-note">حذف یادداشت</button>';
    }
    return html + '</div></form></section>';
}

function commentHtml(comment) {
    var isAuthor = comment.userId === currentUser.id;
    var meta = '<div class="comment-meta"><strong>' + escapeHtml(getUserName(comment.userId)) + '</strong>';
    if (comment.userId === article.ownerId) {
        meta += '<span class="badge badge-owner">صاحب مقاله</span>';
    }
    meta += '<span>' + formatDate(comment.createdAt) + '</span>';
    if (comment.updatedAt !== comment.createdAt) {
        meta += '<span>(ویرایش‌شده)</span>';
    }
    meta += '</div>';

    // نظری که در حال ویرایش است: فرم ویرایش نمایش داده می‌شود
    if (editingCommentId === comment.id) {
        return '<div class="comment">' + meta +
            '<form data-form="comment-edit" data-id="' + escapeHtml(comment.id) + '" novalidate>' +
            '<div class="field"><label for="edit-comment-text">ویرایش نظر</label>' +
            '<textarea id="edit-comment-text" name="text" rows="3">' + escapeHtml(comment.text) + '</textarea></div>' +
            '<div class="form-actions"><button type="submit" class="btn btn-small">ذخیره</button>' +
            '<button type="button" class="btn btn-small btn-secondary" data-action="cancel-edit-comment">انصراف</button></div>' +
            '</form></div>';
    }

    var actions = "";
    if (isAuthor) {
        actions += '<button type="button" class="btn btn-small btn-secondary" data-action="edit-comment" data-id="' + escapeHtml(comment.id) + '">ویرایش</button>';
    }
    if (isAuthor || isArticleOwner) {
        actions += '<button type="button" class="btn btn-small btn-danger" data-action="delete-comment" data-id="' + escapeHtml(comment.id) + '">حذف</button>';
    }
    return '<div class="comment">' + meta + '<p class="text-block">' + escapeHtml(comment.text) + '</p>' +
        (actions !== "" ? '<div class="comment-actions">' + actions + '</div>' : "") + '</div>';
}

function commentsHtml() {
    var comments = getCommentsOfArticle(article.id);
    var html = '<section class="card"><h2>نظرها (' + fa(comments.length) + ')</h2>';
    if (comments.length === 0) {
        html += '<p class="empty-state">هنوز نظری ثبت نشده است.</p>';
    }
    for (var i = 0; i < comments.length; i++) {
        html += commentHtml(comments[i]);
    }
    html += '<form data-form="comment-add" novalidate>' +
        '<div class="field"><label for="new-comment-text">نظر جدید</label>' +
        '<textarea id="new-comment-text" name="text" rows="3"></textarea></div>' +
        '<div class="form-actions"><button type="submit" class="btn">ثبت نظر</button></div></form>';
    return html + '</section>';
}

function shareHtml() {
    var shares = getSharesOfArticle(article.id);
    var html = '<section class="card"><h2>اشتراک‌گذاری مقاله</h2>' +
        '<p class="hint">گیرنده می‌تواند مشخصات، خلاصه و نظرهای مقاله را ببیند و نظر بنویسد؛ اما نمی‌تواند چیزی را ویرایش یا حذف کند.</p>' +
        '<form data-form="share" class="inline-form" novalidate>' +
        '<div class="field"><label for="share-email">ایمیل گیرنده</label>' +
        '<input type="email" id="share-email" name="email" dir="ltr" placeholder="user@example.com"></div>' +
        '<button type="submit" class="btn" style="margin-top: 28px;">اشتراک‌گذاری</button></form>';

    if (shares.length === 0) {
        return html + '<p class="empty-state">این مقاله هنوز با کسی به اشتراک گذاشته نشده است.</p></section>';
    }

    html += '<div class="table-wrapper table-note"><table class="data-table"><thead><tr>' +
        '<th>گیرنده</th><th>ایمیل</th><th>تاریخ اشتراک</th><th>عملیات</th></tr></thead><tbody>';
    for (var i = 0; i < shares.length; i++) {
        var recipient = findById(db.users, shares[i].recipientId);
        html += '<tr><td data-label="گیرنده">' + escapeHtml(recipient ? recipient.name : "نامشخص") + '</td>' +
            '<td data-label="ایمیل" dir="ltr">' + escapeHtml(recipient ? recipient.email : "") + '</td>' +
            '<td data-label="تاریخ اشتراک">' + formatDate(shares[i].sharedAt) + '</td>' +
            '<td data-label="عملیات" class="actions"><button type="button" class="btn btn-small btn-danger" ' +
            'data-action="unshare" data-id="' + escapeHtml(shares[i].id) + '">لغو اشتراک</button></td></tr>';
    }
    return html + '</tbody></table></div></section>';
}

function renderAll() {
    var html = infoHtml() + summaryHtml() + noteHtml() + commentsHtml();
    if (isArticleOwner) {
        html += shareHtml();
    }
    detailRoot.innerHTML = html;
}

// ---------- نتیجه عملیات: نمایش پیام و ساخت دوباره صفحه ----------

function finishAction(result) {
    if (result.ok) {
        showMessage("success", result.message);
    } else {
        showMessage("error", result.message);
    }
    renderAll();
}

// ---------- رویدادها (با یک شنونده برای کل صفحه) ----------

function handleClick(event) {
    var button = event.target.closest("[data-action]");
    if (button === null) {
        return;
    }
    var action = button.getAttribute("data-action");
    var id = button.getAttribute("data-id");

    if (action === "delete-summary") {
        if (confirm("خلاصه این مقاله حذف شود؟")) {
            finishAction(deleteSummary(currentUser.id, article.id));
        }
    } else if (action === "delete-note") {
        if (confirm("یادداشت شخصی شما حذف شود؟")) {
            finishAction(deleteNote(currentUser.id, article.id));
        }
    } else if (action === "edit-comment") {
        editingCommentId = id;
        clearMessage();
        renderAll();
    } else if (action === "cancel-edit-comment") {
        editingCommentId = null;
        renderAll();
    } else if (action === "delete-comment") {
        if (confirm("این نظر حذف شود؟")) {
            finishAction(deleteComment(currentUser.id, id));
        }
    } else if (action === "unshare") {
        if (confirm("اشتراک این مقاله لغو شود؟ وضعیت مطالعه و یادداشت‌های شخصی گیرنده برای این مقاله حذف می‌شود.")) {
            finishAction(unshareArticle(currentUser.id, id));
        }
    }
}

function handleSubmit(event) {
    event.preventDefault();
    var form = event.target;
    var formName = form.getAttribute("data-form");

    if (formName === "summary") {
        var fileInput = form.elements["file"];
        var file = null;
        if (fileInput.files.length > 0) {
            file = { name: fileInput.files[0].name, size: fileInput.files[0].size };
        }
        finishAction(saveSummary(currentUser.id, article.id, form.elements["text"].value, file));
    } else if (formName === "note") {
        finishAction(saveNote(currentUser.id, article.id, form.elements["text"].value));
    } else if (formName === "comment-add") {
        finishAction(addComment(currentUser.id, article.id, form.elements["text"].value));
    } else if (formName === "comment-edit") {
        var result = updateComment(currentUser.id, form.getAttribute("data-id"), form.elements["text"].value);
        if (result.ok) {
            editingCommentId = null;   // بعد از ذخیره موفق، از حالت ویرایش خارج می‌شویم
        }
        finishAction(result);
    } else if (formName === "share") {
        finishAction(shareArticle(currentUser.id, article.id, form.elements["email"].value));
    }
}

function startArticleDetailPage() {
    detailRoot = document.getElementById("detail-root");

    // پیدا کردن مقاله و بررسی دسترسی (BR-05): فقط صاحب مقاله یا گیرنده اشتراک
    var articleId = getQueryParam("id");
    article = articleId !== null ? findById(db.articles, articleId) : null;
    if (article === null || !canViewArticle(currentUser.id, article)) {
        setFlash("error", "مقاله موردنظر پیدا نشد یا شما به آن دسترسی ندارید.");
        goTo("articles.html");
        return;
    }
    isArticleOwner = isOwner(currentUser.id, article);

    detailRoot.addEventListener("click", handleClick);
    detailRoot.addEventListener("submit", handleSubmit);
    renderAll();
}

if (initPage()) {
    startArticleDetailPage();
}
