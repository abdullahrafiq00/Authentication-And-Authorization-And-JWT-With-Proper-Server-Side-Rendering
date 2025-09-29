const express = require('express');
const app = express();
const path = require('path');
const jwt = require('jsonwebtoken');

// FOR PASSWORD ENCRYPTION
const bcrypt = require('bcrypt');

// REUIRING USER MODEL
const UserModel = require('./models/user');
const cookieParser = require('cookie-parser');

app.use(cookieParser());

// FORM-PARSER
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// SETTING VIEWS HERE
app.set("view engine", "ejs");

// SETTING STATIC FILES-ROUTE
app.use(express.static(path.join(__dirname, "public")));

// HOME PAGE ROUTE
app.get("/", (req, res) => {
    res.render("index.ejs");
});

// USER CREATING
app.post("/create", async (req, res) => {
    let { username, name, email, age, password } = req.body;

    bcrypt.genSalt(10, function (err, salt) {
        bcrypt.hash(password, salt, async function (err, hash) {
            let HashedPassword = hash;
            let UserCreated = await UserModel.create({
                username,
                name,
                email,
                age,
                password: HashedPassword
            });
            res.send("User Created");
        });
    });
})

// FOR VIEW LOG-IN ROUTE
app.get("/login", (req, res) => {
    res.render("login.ejs")
})

// FOR LOGIN ROUTE (POST)
app.post("/login", async (req, res) => {
    let { email, password } = req.body;
    console.log({ email, password });
    let finded_user = await UserModel.findOne({ email });
    if (!finded_user) return res.send("Something Went Wrong!!");

    bcrypt.compare(password, finded_user.password, function (err, result) {
        if (result) {
            let token = jwt.sign({ email }, "secret");
            console.log(token);
            res.cookie("token", token);
            res.send("Yes You Can Login!!");
        }
        else {
            res.send("Invalid Credentials Please Check!");
        }
    });
})

// FOR CHECKING MIDDLE-WARE ROUTE
app.get("/verify", checking, (req, res) => {
    res.send("Yes You Are Verified!");
    console.log(req.user);
})

// MIDDLE-WARE
function checking(req, res, next) {
    if (req.cookies.token === "") {
        return res.send("You Are Not Verified!!!");
    }
    else {
        let data = jwt.verify(req.cookies.token, "secret");
        req.user = data;
    }
    next();
}

// FOR LOGOUT
app.get("/logout", (req, res) => {
    res.cookie("token", "");
    res.redirect("/");
})

// APP LISTENING PORT
app.listen(3000, function () {
    console.log("App Running On Port:3000");
});