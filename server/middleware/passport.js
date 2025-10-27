//jshint esversion:10
//import depenencies
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';

//import user model
import User from '../models/User.js';

// Configure Passport.js
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


export default passport;