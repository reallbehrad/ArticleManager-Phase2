// صفحه گزارش‌های آماری – فقط ادمین (FR-18)
// چهار گزارش تعریف‌شده در فاز اول؛ داده‌ها از توابع report... در data.js گرفته می‌شوند.

// ساخت یک جدول دوستونه: عنوان ستون اول، عنوان ستون دوم، و ردیف‌ها [{label, value}]
function reportTable(firstTitle, secondTitle, rows) {
    var html = '<div class="table-wrapper"><table class="data-table"><thead><tr><th>' + escapeHtml(firstTitle) +
        '</th><th>' + escapeHtml(secondTitle) + '</th></tr></thead><tbody>';
    if (rows.length === 0) {
        html += '<tr><td colspan="2" class="empty-state">داده‌ای برای نمایش وجود ندارد.</td></tr>';
    }
    for (var i = 0; i < rows.length; i++) {
        html += '<tr><td data-label="' + escapeHtml(firstTitle) + '">' + rows[i].label + '</td>' +
            '<td data-label="' + escapeHtml(secondTitle) + '">' + fa(rows[i].value) + '</td></tr>';
    }
    return html + '</tbody></table></div>';
}

function reportCard(title, purpose, tableHtml) {
    return '<section class="card"><h2>' + escapeHtml(title) + '</h2><p class="hint">' + escapeHtml(purpose) + '</p>' + tableHtml + '</section>';
}

function startAdminReportsPage() {
    var html = "";

    // R-01: تعداد ثبت‌نام‌ها در هر ماه
    var months = reportRegistrationsPerMonth();
    var monthRows = [];
    for (var i = 0; i < months.length; i++) {
        monthRows.push({ label: fa(months[i].month.replace("-", "/")), value: months[i].count });
    }
    html += reportCard("تعداد ثبت‌نام‌ها در هر ماه", "روند افزایش کاربران سامانه (ماه به شکل سال/ماه میلادی).",
        reportTable("ماه", "تعداد ثبت‌نام", monthRows));

    // R-02: تعداد مقاله‌ها به تفکیک دسته‌بندی
    var categories = reportArticlesPerCategory();
    var categoryRows = [];
    for (var j = 0; j < categories.length; j++) {
        categoryRows.push({ label: escapeHtml(categories[j].name), value: categories[j].count });
    }
    html += reportCard("تعداد مقاله‌ها به تفکیک دسته‌بندی", "مشخص شدن دسته‌بندی‌های پرکاربرد و بی‌استفاده.",
        reportTable("دسته‌بندی", "تعداد مقاله", categoryRows));

    // R-03: توزیع وضعیت‌های مطالعه
    var statuses = reportReadingStatusDistribution();
    var statusRows = [];
    for (var k = 0; k < statuses.length; k++) {
        statusRows.push({ label: escapeHtml(statuses[k].name), value: statuses[k].count });
    }
    html += reportCard("توزیع وضعیت‌های مطالعه", "میزان پیشرفت مطالعه در کل سامانه.",
        reportTable("وضعیت مطالعه", "تعداد", statusRows));

    // R-04: ۱۰ کاربر دارای بیشترین مقاله (جدول سه‌ستونه)
    var topUsers = reportTopUsers();
    var topHtml = '<div class="table-wrapper"><table class="data-table"><thead><tr>' +
        '<th>رتبه</th><th>نام کاربر</th><th>ایمیل</th><th>تعداد مقاله</th></tr></thead><tbody>';
    if (topUsers.length === 0) {
        topHtml += '<tr><td colspan="4" class="empty-state">داده‌ای برای نمایش وجود ندارد.</td></tr>';
    }
    for (var t = 0; t < topUsers.length; t++) {
        topHtml += '<tr><td data-label="رتبه">' + fa(t + 1) + '</td>' +
            '<td data-label="نام کاربر">' + escapeHtml(topUsers[t].name) + '</td>' +
            '<td data-label="ایمیل" dir="ltr">' + escapeHtml(topUsers[t].email) + '</td>' +
            '<td data-label="تعداد مقاله">' + fa(topUsers[t].count) + '</td></tr>';
    }
    topHtml += '</tbody></table></div>';
    html += reportCard("۱۰ کاربر دارای بیشترین مقاله ثبت‌شده", "شناسایی فعال‌ترین کاربران در ثبت مقاله.", topHtml);

    document.getElementById("reports-root").innerHTML = html;
}

if (initPage()) {
    startAdminReportsPage();
}
