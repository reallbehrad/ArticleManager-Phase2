// صفحه مدیریت کاربران – فقط ادمین (FR-17)

function renderUsers() {
    var html = '<div class="table-wrapper"><table class="data-table"><thead><tr>' +
        '<th>نام</th><th>ایمیل</th><th>نقش</th><th>تاریخ ثبت‌نام</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>';

    for (var i = 0; i < db.users.length; i++) {
        var user = db.users[i];
        var statusHtml = user.status === "active"
            ? '<span class="badge badge-active">فعال</span>'
            : '<span class="badge badge-blocked">مسدود</span>';

        // ادمین‌ها دکمه‌ای ندارند؛ فقط کاربران عادی مسدود یا فعال می‌شوند (BR-24)
        var actionHtml = "—";
        if (user.role === "user") {
            if (user.status === "active") {
                actionHtml = '<button type="button" class="btn btn-small btn-danger" data-action="block" data-id="' + escapeHtml(user.id) + '">مسدود کردن</button>';
            } else {
                actionHtml = '<button type="button" class="btn btn-small btn-success" data-action="activate" data-id="' + escapeHtml(user.id) + '">فعال‌سازی مجدد</button>';
            }
        }

        html += '<tr><td data-label="نام">' + escapeHtml(user.name) + '</td>' +
            '<td data-label="ایمیل" dir="ltr">' + escapeHtml(user.email) + '</td>' +
            '<td data-label="نقش"><span class="badge badge-role-' + user.role + '">' + roleLabel(user.role) + '</span></td>' +
            '<td data-label="تاریخ ثبت‌نام">' + formatDate(user.createdAt) + '</td>' +
            '<td data-label="وضعیت">' + statusHtml + '</td>' +
            '<td data-label="عملیات" class="actions">' + actionHtml + '</td></tr>';
    }

    document.getElementById("user-list").innerHTML = html + "</tbody></table></div>";
}

function startAdminUsersPage() {
    document.getElementById("user-list").addEventListener("click", function (event) {
        var button = event.target.closest("[data-action]");
        if (button === null) {
            return;
        }
        var action = button.getAttribute("data-action");
        var id = button.getAttribute("data-id");
        var result;

        if (action === "block") {
            if (!confirm("این کاربر مسدود شود؟ تا زمانی که دوباره فعال نشود نمی‌تواند وارد سامانه شود.")) {
                return;
            }
            result = setUserStatus(id, "blocked");
        } else {
            result = setUserStatus(id, "active");
        }
        showMessage(result.ok ? "success" : "error", result.message);
        renderUsers();
    });

    renderUsers();
}

if (initPage()) {
    startAdminUsersPage();
}
