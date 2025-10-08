//jshint esversion:10
//importing modules
import { DB_URL, DOMAIN, SECRET, PORT } from './config/index.js';
import express,{urlencoded} from 'express';
import  session  from "express-session";
import { connect } from 'mongoose';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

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

// Session configuration
app.use(session({
    secret: SECRET,
    resave: false,
    saveUninitialized: true
}));

//import passport config
import './config/passport.js';

// Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);

// Connect to MongoDB
connect(DB_URL)
    .then(() => {
        console.log('Connected to DB');

        // Start the server
        app.listen(PORT, () => console.log(`Server is running on ${DOMAIN}:${PORT}`)); 
    })
    .catch(err => console.error('Could not connect to DB...', err));
