//jshint esversion:10
//import dependencies
import pasport from "passport";
import cypto from "crypto";
import jwt from "jsonwebtoken";
import myAppMailer from "../../config/controls.js";
import { body, validationResult } from "express-validator";

//import user model
import User from '../models/User.js';

//configure validation rules
export const validateRegistration = [
    body('username').notEmpty().trim().escape().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
    body('password').notEmpty().trim().escape().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
];

//register controller
export async function registerAppUser(req, res) {
    //check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({  success: false, message: errors.array()[0].msg });
    }
    
    //no errors : check if user already exists
    const { username, password } = req.body;
    try {
        const existingUser = await User.findOne({ username });
        //user already exists
        if (existingUser) {
            return res.status(400).json({success: false, message: 'A user with the given username already exists.' });
        }
        
        //no user : create and register new user
        const newUser = new User({ username:username, verificationToken: cypto.randomBytes(64).toString('hex') });
        User.register(newUser, password, async (err, user) => {
            //check for registration error
            if (err) {
                console.error(err);
                return res.status(500).json({ success: false, message: 'Error registering user. Please try again later.' });
            }

            //no error : send username/ email verification email
            try {
                await myAppMailer.registrationMail(user, user.verificationToken).then(
                    (result) => {
                        
                        //email sent successfully : return success response
                        console.log('Email sent...', result)
                        setTimeout(() => {
                            user.verificationToken = "";
                            user.save();
                        }, 3600000); //1 hour to verify email
                        return res.json({ success: true, message: 'Registration successful. A verification email has been sent to your email address.' });
            });

            } catch (emailErr) {
                //error sending email : log and return error
                console.error(emailErr);
                return res.status(500).json({ success: false, message: 'Error sending verification email. Please try again later.' });
            }
        });
    } catch (err) {
        //server error : log and return error
        console.error(err);
        res.status(500).json({success: false, message: 'Server error. Please try again later.'});
    }
}

//email verification 
export async function verifyAppUserEmail (req, res) {
    //return variables 
    let success = false;
    let message = '';

    //check if token is provided
    if (!req.params.token) {
        res.render("verfied",{success: success, message: 'Invalid or expired verification link. Please register again.'});
        return;
    }

    //find user with the verification token
    await User.findOne({ verificationToken: req.params.token }, async (err, user) => {
    //check for fetch errors
    if(err) {
        console.error(err);
        message = 'Server error. Please try again later.';
    }
        
    //no user found with the token
    if (!user) {
        message = 'Invalid or expired verification link. Please register again.';
    }
        
    //user found : verify email
    if(user.isVerified) {
        message = 'Email already verified. You can now log in.';
        success = true;
        res.render("verfied",{success: success, message: message});
        return;
    }
        
    //verify email,clear token and save user
    user.isVerified = true;
    user.verificationToken = '';
    await user.save((saveErr) => {
        if(saveErr) {
            console.error(saveErr);
            message = 'Error verifying email. Please try again later.';
        } else {
            success = true;
            message = 'Email verified successfully. You can now log in.';
        }
    });
    //render verification result page
    res.render("verfied",{success: success, message: message});
});
}

//login controller
export async function loginAppUser(req, res) { 
    //extract username and password from request body
    const { username} = req.body;
    
    //check if user exists
    const user = await User.findOne({ username: username });

    //user doesn't exist : return error
    if (!user) {
        return res.status(400).json({ success: false, message: 'No user found with the given username.' });
    }

    //user exists but email not verified : return error
    if (!user.isVerified) {
        return res.status(400).json({ success: false, message: 'Email not verified. Please verify your email before logging in.' });
    }

    //user exists and email verified : generate JWT token and set in HTTP-only cookie
    let accessToken = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.cookie('accessToken', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

    //set token in user document
    user.userAccessToken = accessToken;
    
    //login user using passport
    req.login(user, (err) => {
        //check for login error
        if (err) {
            
            console.error(err);
            return res.status(500).json({ success: false, message: 'Error logging in. Please try again later.' });
        }
        
        //no error : use passport local strategy to authenticate user
        pasport.authenticate('local')(req, res, () => {
            //authentication successful: save user and return success response
            user.save();
            return res.json({ success: true, message: 'Login successful.', token: accessToken });
        });
    });
};

//reset password controller
export async function resetPassword(req, res){ };

//new password controller
export async function setNewPassword(req, res) { };

//logout controller
export async function logoutAppUser(req, res) {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/');
    });
};
