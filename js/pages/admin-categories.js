// صفحه مدیریت دسته‌بندی‌ها – فقط ادمین (FR-16)

var editingCategoryId = null;   // دسته‌بندی‌ای که در حال ویرایش نام است

function renderCategories() {
    var html = '<div class="table-wrapper"><table class="data-table"><thead><tr>' +
        '<th>نام دسته‌بندی</th><th>تعداد مقاله</th><th>عملیات</th></tr></thead><tbody>';

    for (var i = 0; i < db.categories.length; i++) {
        var category = db.categories[i];
        var count = countArticlesInCategory(category.id);

        if (editingCategoryId === category.id) {
            // حالت ویرایش: جعبه متن و دکمه‌های ذخیره و انصراف
            html += '<tr><td data-label="نام دسته‌بندی"><input type="text" id="edit-name" value="' + escapeHtml(category.name) + '" aria-label="نام جدید دسته‌بندی"></td>' +
                '<td data-label="تعداد مقاله">' + fa(count) + '</td>' +
                '<td data-label="عملیات" class="actions">' +
                '<button type="button" class="btn btn-small" data-action="save" data-id="' + escapeHtml(category.id) + '">ذخیره</button>' +
                '<button type="button" class="btn btn-small btn-secondary" data-action="cancel">انصراف</button></td></tr>';
        } else {
            html += '<tr><td data-label="نام دسته‌بندی">' + escapeHtml(category.name) + '</td>' +
                '<td data-label="تعداد مقاله">' + fa(count) + '</td>' +
                '<td data-label="عملیات" class="actions">' +
                '<button type="button" class="btn btn-small btn-secondary" data-action="edit" data-id="' + escapeHtml(category.id) + '">ویرایش</button>' +
                '<button type="button" class="btn btn-small btn-danger" data-action="delete" data-id="' + escapeHtml(category.id) + '">حذف</button></td></tr>';
        }
    }

    if (db.categories.length === 0) {
        html += '<tr><td colspan="3" class="empty-state">هنوز دسته‌بندی‌ای تعریف نشده است.</td></tr>';
    }

    document.getElementById("category-list").innerHTML = html + "</tbody></table></div>";
}

function showResult(result) {
    showMessage(result.ok ? "success" : "error", result.message);
    renderCategories();
}

function startAdminCategoriesPage() {
    var form = document.getElementById("category-form");
    var list = document.getElementById("category-list");

    // افزودن دسته‌بندی جدید
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var result = addCategory(form.elements["name"].value);
        if (result.ok) {
            form.reset();
        }
        showResult(result);
    });

    // دکمه‌های ویرایش، ذخیره، انصراف و حذف
    list.addEventListener("click", function (event) {
        var button = event.target.closest("[data-action]");
        if (button === null) {
            return;
        }
        var action = button.getAttribute("data-action");
        var id = button.getAttribute("data-id");

        if (action === "edit") {
            editingCategoryId = id;
            clearMessage();
            renderCategories();
        } else if (action === "cancel") {
            editingCategoryId = null;
            renderCategories();
        } else if (action === "save") {
            var result = renameCategory(id, document.getElementById("edit-name").value);
            if (result.ok) {
                editingCategoryId = null;
            }
            showResult(result);
        } else if (action === "delete") {
            var category = findById(db.categories, id);
            if (confirm("دسته‌بندی «" + category.name + "» حذف شود؟")) {
                showResult(deleteCategory(id));
            }
        }
    });

    renderCategories();
}

if (initPage()) {
    startAdminCategoriesPage();
}
