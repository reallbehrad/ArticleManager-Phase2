// صفحه ثبت و ویرایش مقاله (FR-04, FR-07, FR-08)
// آدرس article-form.html → ثبت مقاله جدید
// آدرس article-form.html?id=a1 → ویرایش مقاله a1 (فقط برای صاحب مقاله)

var editingArticle = null;   // مقاله‌ای که در حال ویرایش است (در حالت ثبت جدید null)

// خواندن مقدارهای فرم
function readArticleForm(form) {
    var fileInput = form.elements["file"];
    var file = null;
    if (fileInput.files.length > 0) {
        file = { name: fileInput.files[0].name, size: fileInput.files[0].size };
    }
    return {
        title: form.elements["title"].value,
        authors: form.elements["authors"].value,
        year: form.elements["year"].value,
        categoryId: form.elements["categoryId"].value,
        doi: form.elements["doi"].value,
        link: form.elements["link"].value,
        file: file
    };
}

function fillArticleForm(form, article) {
    form.elements["title"].value = article.title;
    form.elements["authors"].value = article.authors;
    form.elements["year"].value = article.year;
    form.elements["categoryId"].value = article.categoryId;
    form.elements["doi"].value = article.doi;
    form.elements["link"].value = article.link;
    if (article.fileName !== "") {
        document.getElementById("current-file").textContent =
            "فایل ثبت‌شده: " + article.fileName + " (برای تغییر، فایل جدیدی انتخاب کنید)";
    }
}

function startArticleFormPage() {
    var form = document.getElementById("article-form");
    var articleId = getQueryParam("id");

    form.elements["categoryId"].innerHTML = categoryOptionsHtml("", "انتخاب دسته‌بندی");

    // حالت ویرایش: بررسی وجود مقاله و صاحب بودن کاربر
    if (articleId !== null) {
        editingArticle = findById(db.articles, articleId);
        if (editingArticle === null || !canViewArticle(currentUser.id, editingArticle)) {
            setFlash("error", "مقاله موردنظر پیدا نشد.");
            goTo("articles.html");
            return;
        }
        if (!isOwner(currentUser.id, editingArticle)) {
            setFlash("error", "فقط صاحب مقاله می‌تواند آن را ویرایش کند.");
            goTo("article-detail.html?id=" + encodeURIComponent(articleId));
            return;
        }
        document.getElementById("form-title").textContent = "ویرایش مقاله";
        document.getElementById("submit-button").textContent = "ذخیره تغییرات";
        document.getElementById("delete-button").style.display = "inline-block";
        fillArticleForm(form, editingArticle);
    }

    // ثبت فرم
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        clearMessage();

        var data = readArticleForm(form);
        var result;
        if (editingArticle === null) {
            result = createArticle(currentUser.id, data);
        } else {
            result = updateArticle(currentUser.id, editingArticle.id, data);
        }

        if (!result.ok) {
            if (result.errors) {
                showFieldErrors(form, result.errors);
                showMessage("error", "لطفاً خطاهای فرم را برطرف کنید.");
            } else {
                showMessage("error", result.message);
            }
            return;
        }

        setFlash("success", result.message);
        goTo("article-detail.html?id=" + encodeURIComponent(result.article.id));
    });

    // حذف مقاله با تأیید کاربر
    document.getElementById("delete-button").onclick = function () {
        var question = "مقاله «" + editingArticle.title + "» همراه با خلاصه، یادداشت‌ها، نظرها و اشتراک‌ها حذف می‌شود. " +
            "این کار قابل بازگشت نیست. ادامه می‌دهید؟";
        if (!confirm(question)) {
            return;
        }
        var result = deleteArticle(currentUser.id, editingArticle.id);
        if (result.ok) {
            setFlash("success", result.message);
            goTo("articles.html");
        } else {
            showMessage("error", result.message);
        }
    };
}

if (initPage()) {
    startArticleFormPage();
}
