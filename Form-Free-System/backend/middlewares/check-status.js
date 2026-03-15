export function isLoggedIn(req, res, next) {
    // console.log(req.user);
    req.user ? next() : res.redirect("/auth/google")
}

