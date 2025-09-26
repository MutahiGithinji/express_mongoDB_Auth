//jshint esversion:10
//importing modules
import { DB_URL, DOMAIN, SECRET_KEY, PORT } from './config/index.js';
import express,{urlencoded} from 'express';
import { join } from 'path';
import  session  from "express-session";
import { connect } from 'mongoose';

// Initialize express app
const app = express();
app.use(express.static(join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.use(urlencoded({ extended: false }));

// Session configuration
app.use(session({
    secret: SECRET_KEY,
    resave: false,
    saveUninitialized: true
}));

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());

//import passport config
import './config/passport.js';

// Routes
app.use('/', require('./server/routes/index.js'));
app.use('/auth', require('./server/routes/auth.js'));

// Connect to MongoDB
connect(DB_URL)
    .then(() => {
        console.log('Connected to DB');

        // Start the server
        app.listen(PORT, () => console.log(`Server is running on ${DOMAIN}:${PORT}`)); 
    })
    .catch(err => console.error('Could not connect to DB...', err));
