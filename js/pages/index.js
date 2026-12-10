// index.html: بر اساس وضعیت ورود، کاربر را به صفحه مناسب می‌فرستد
var visitor = getCurrentUser();
if (visitor !== null) {
    goTo(homePageFor(visitor));
} else {
    goTo("login.html");
}
