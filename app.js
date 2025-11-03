//jshint esversion:10
//importing modules
import { DB_URL, DOMAIN, SECRET, PORT } from './config/index.js';
import express, { urlencoded } from 'express';
import passport from 'passport';
import session from "express-session";
import cookieParser from 'cookie-parser';
// import cors from 'cors';
import { connect } from 'mongoose';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

//import routes
import indexRoutes from './server/routes/index.js';
import authRoutes from './server/routes/auth.js';

// Initialize express app
const app = express();

//configure path
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

//configure app to use path
app.use(express.static(join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.use(urlencoded({ extended: false }));

//cookie parser middleware
app.use(cookieParser());

//enable cors
// app.use(cors({
//     origin: ["http://localhost:80"," https://accounts.google.com"],
//     methods: ["GET", "POST"],
//     credentials: true
// }));

//import passport config
import './server/middleware/passport.js';

//session configuration
app.use(session({
    secret: SECRET,
    resave: false,
    saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

//routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);

//connect to MongoDB
connect(DB_URL)
    .then(() => {
        console.log('Connected to DB');

        //start the server
        app.listen(PORT, () => console.log(`Server is running on ${DOMAIN}:${PORT}`)); 
    })
    .catch(err => console.error('Could not connect to DB...', err));
