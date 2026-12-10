// صفحه ثبت‌نام (FR-01)

function startRegisterPage() {
    var form = document.getElementById("register-form");

    form.addEventListener("submit", function (event) {
        event.preventDefault();   // جلوگیری از رفرش صفحه
        clearMessage();

        // مرحله ۱: گرفتن مقدارها از فرم
        var name = form.elements["name"].value;
        var email = form.elements["email"].value;
        var password = form.elements["password"].value;

        // مرحله ۲: اعتبارسنجی (نام، ایمیل معتبر و تکراری نبودن، رمز حداقل ۸ نویسه)
        var errors = validateRegistration(name, email, password);
        if (hasErrors(errors)) {
            showFieldErrors(form, errors);
            showMessage("error", "لطفاً خطاهای فرم را برطرف کنید.");
            return;
        }

        // مرحله ۳: ساخت حساب و رفتن به صفحه ورود با پیام موفقیت
        var result = registerUser(name, email, password);
        if (result.ok) {
            setFlash("success", result.message);
            goTo("login.html");
        } else {
            showMessage("error", result.message);
        }
    });
}

if (initPage()) {
    startRegisterPage();
}
