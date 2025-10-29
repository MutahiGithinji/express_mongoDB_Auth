//jshint esversion:10
//import depenencies
import passport from 'passport';
import { CLIENT_ID, CLIENT_SECRET,  } from '../../config/index.js';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LocalStrategy } from 'passport-local';

//import user model
import User from '../models/User.js';

// local strategy authentication
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//google strategy configuration
passport.use(new GoogleStrategy({
  clientID: CLIENT_ID,
  clientSecret: CLIENT_SECRET,
  callbackURL: "http://localhost:80/auth/google/callback"
},
  async (accessToken, refreshToken, profile, done) => {
    //check if user already exists in our database
    try {
      const user = await User.findOne({ googleId: profile.id });
      
      //no user found
      if (!user) {
        //create, save and return a new user
        const newUser = new User({ profileName: profile.displayName, username: profile.emails[0].value, googleId: profile.id, isVerified: true });
        newUser.save();
        return done(null, user);
      }

      //user exists, return user
      return done(null, user);
    } catch (error) {
      //log and return error
      console.log(error)
      return done(error, null,{message: error.message});
    }
  }
));

//export passport
export default passport;