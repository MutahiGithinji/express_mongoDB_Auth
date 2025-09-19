//root file sett up for server
//import dependencies
import express from 'express';
import passport from 'passport';
import { PORT, DB_URL } from "./config/index.js";
import { connect } from 'mongoose';
import './config/passport.js';
const app = express();

//middlewares
app.use(express.json());
app.use(passport.initialize());
app.use(passport.session());

//import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import postRoutes from './routes/post.js';

//routes middleware
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/post', postRoutes);

//server listening
connect(DB_URL).then((err) => {
    if (err) console.log(err);
    else console.log("Connected to DB");
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});