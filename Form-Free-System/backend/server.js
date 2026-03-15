import express from "express"
import dotenv from "dotenv";
import cookieParser from "cookie-parser"
import "./auth.js"
import passport from "passport";
import session from "express-session"
import { logger } from "./middlewares/logger.js";
import { isLoggedIn } from "./middlewares/check-status.js";
import path from "path";
import { fileURLToPath } from "url";
import { insertData } from "./insert-data.js";
import taskInterest from "./models/task-interest.js";
import { connectDB } from "./config/db.js"


dotenv.config()

const app = express()
await connectDB()

const PORT = process.env.PORT

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const frontendDir = path.join(__dirname, "..", "frontend")

app.use(cookieParser())
app.use(express.json())
app.use(logger)
app.use(session({
    secret: process.env.SECRET_SESSION || "cat",
    resave: false,
    saveUninitialized: false,
    name: 'sessionId'
}))
app.use(passport.initialize())
app.use(passport.session())
app.use(express.static(frontendDir))

app.get("/api/user", (req, res) => {
    if (!req.user) {
        return res.json({ loggedIn: false })
    }
    res.json({ loggedIn: true, name: req.user.displayName })
})

app.get("/auth/google",
    passport.authenticate("google", { scope: ['email', "profile"], prompt: 'consent' })
)

app.get("/google/callback",
    passport.authenticate('google', { failureRedirect: "/" }),
    async (req, res) => {
        if (!req.user) {
            return res.redirect('/');
        }
        const rollnumber = req.user.email.slice(0, 10);
        const existing = await taskInterest.findOne({ 'student.rollNumber': rollnumber });
        if (existing) {
            return res.redirect('/?message=already-submitted');
        }
        res.redirect('/form-page');
    }
)

app.get("/form-page", isLoggedIn, (req, res) => {

    res.sendFile(path.join(frontendDir, "index.html"))
})

app.get("/submit", isLoggedIn, async (req, res) => {

    const resu = await insertData(req.user)
    if(!resu.success){
        console.log("Insert Error")
        
        return req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Failed to submit" })
            }
            req.logout(() => {
                res.clearCookie('sessionId');
                res.status(401).json({ success: false, message: resu.message || "Error while submitting the data", err: resu.error })
            })
            res.redirect('/');
        })
    }
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Failed to submit" })
        }
        req.logout(() => {
            res.clearCookie('sessionId');
            res.json({ success: true, message: "Submitted" })
        })
    })
})

app.get("/logout", (req, res) => {
    
    const finish = () => res.redirect('/');

    if (!req.session) {
        return finish();
    }

    req.session.destroy((err) => {
        if (err) {
            return finish();
        }
        req.logout(() => {
            res.clearCookie('sessionId');
            finish();
        });
    });
})

app.get("/submitted", (req, res) => {
    res.sendFile(path.join(frontendDir, "submitted.html"))
})

app.use("/", (req, res) => {
    res.sendFile(path.join(frontendDir, "index.html"))
})

app.listen(PORT, () => {
    console.log(`Server is upppp!!!!`);
})
