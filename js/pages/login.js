// صفحه ورود (FR-02)

function startLoginPage() {
    var form = document.getElementById("login-form");

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        clearMessage();
        clearFieldErrors(form);

        var email = form.elements["email"].value;
        var password = form.elements["password"].value;

        // بررسی خالی نبودن فیلدها
        var errors = {};
        if (email.trim() === "") {
            errors.email = "ایمیل را وارد کنید.";
        }
        if (password === "") {
            errors.password = "رمز عبور را وارد کنید.";
        }
        if (hasErrors(errors)) {
            showFieldErrors(form, errors);
            return;
        }

        // بررسی ایمیل و رمز با داده‌های نمونه
        var result = authenticate(email, password);
        if (!result.ok) {
            showMessage("error", result.message);
            return;
        }

        // ورود موفق: ذخیره کاربر و رفتن به صفحه مناسب نقش او
        loginUser(result.user.id);
        setFlash("success", "خوش آمدید، " + result.user.name + ".");
        goTo(homePageFor(result.user));
    });
}

if (initPage()) {
    startLoginPage();
}
