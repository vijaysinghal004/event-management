function isAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/");
  }
  next();
}

function isAdmin(req, res, next) {
  if (req.session.user.role !== "admin") {
    return res.send("Access Denied");
  }
  next();
}

module.exports = { isAuth, isAdmin };
