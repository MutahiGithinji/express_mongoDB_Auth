//jshint esversion:10
//import dependencies
import pasport from "passport";
import cypto from "crypto";
import jwt from "jsonwebtoken";
import myAppMailer from "../../config/controls.js";
import { body, validationResult } from "express-validator";

//import user model
import User from '../models/User.js';

//configure express validator
const validate = validations => {
  return async (req, res, next) => {
    for (const validation of validations) {
      const result = await validation.run(req);
      if (!result.isEmpty()) {
        return res.status(400).json({ errors: result.array() });
      }
    }
    next();
  };
};

//configure validation rules
const validateRegistration = [
    body('profileName').notEmpty().escape().withMessage("Profile Name is requierd").isLength({min:5, max:25}).withMessage('Profile name must be between 3 and 15 characters'),
    body('username').notEmpty().escape().isEmail().normalizeEmail().withMessage('Enter a valid email address.'),
    body('password').notEmpty().escape().isLength({ min: 6, max:25 }).withMessage('Password must be between 6 and 25 characters'),
];

//register controller
async function registerAppUser(req, res) {
    //debug
    console.log(req.body);

    //check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        //debug
        console.log("----------Backend validation----------");
        console.log("Validation errors:", errors.array());

        return res.status(400).json({  success: false, message: errors.array()[0].msg });
    }
    
    //debug
    console.log("No validation errors. Proceeding with registration...");

    //no errors : check if user already exists
    const { profileName, username, password } = req.body;

    try {
        const existingUser = await User.findOne({ username: username });

        //user already exists
        if (existingUser) {
            //debug
            console.log("User already exists with username:", username);
            return res.status(400).json({success: false, message: 'A user with the given username already exists.' });
        }

        //debug
        console.log("registering new user...")
        console.log(" ");
        
        //create token for verification
        const token = cypto.randomBytes(64).toString('hex');

        const newUser = new User({ profileName: profileName, username: username, verificationToken: token });
        
        //debug
        console.log(newUser);
        
        //no user : create and register new user
        User.register(newUser, password, async (err, user) => {
            //check for registration error
            if (err) {
                //debug
                console.log("Error registering user...");

                //server error : log and return error
                console.error(err);
                return res.status(500).json({ success: false, message: 'Error registering user. Please try again later.' });
            }

            //no error : send username/ email verification email
            try {
                await myAppMailer.registrationMail(user, token).then(
                    (result) => {
                        
                        //email sent successfully : return success response
                        console.log('Email sent...', result)
                        setTimeout(() => {
                            user.verificationToken = "";
                            user.save();
                        }, 3600000); //1 hour to verify email

                    //return success response
                        res.json({ success: true, message: 'Registration successful. A verification email has been sent to your email address.' });
                }).catch((emailErr) => {
                    throw emailErr;
                });
            } catch (emailErr) {
                //error sending email : log and return error
                console.error(emailErr);

                //delete the created user as email sending failed
                User.deleteOne({ _id: user._id }, (delErr) => {
                    if (delErr) {
                        console.error('Error deleting user after email failure:', delErr);
                    } else {
                        console.log('Unverified user deleted after email failure.');
                    }
                });

                res.json({ success: false, message: 'Error sending verification email. Please try again later.' });
            }
        });
    } catch (err) {
        //server error : log and return error
        console.error(err);
        res.status(500).json({success: false, message: 'Server error. Please try again later.'});
    }
}

//email verification 
async function verifyAppUserEmail(req, res) {
    //debug
        console.log("----------verification route----------");
        console.log(req.params);

    //return variables 
    let success = false;
    let message = '';

    //check if token is provided
    if (!req.params.token) {
        res.render("verfy",{success: success, message: 'Invalid or expired verification link. Please register again.'});
        return;
    }

    //find user with the verification token
    try {
        
        const fetchedUser = await User.findOne({ verificationToken: req.params.token });

         //no user found with the token
    if (!fetchedUser) {
        message = 'Invalid or expired verification link. Please register again.';
        //render verification result page
        res.render("verfied", { success: success, message: message });
        return;
    }
        
    //User found : verify email
    if(fetchedUser.isVerified) {
        message = 'Email already verified. You can now log in.';
        success = true;
        res.render("verfied",{success: success, message: message});
        return;
    }
        
    //verify email, clear token and save fetchedUser
    fetchedUser.isVerified = true;
    fetchedUser.verificationToken = '';
    await fetchedUser.save((saveErr) => {
        if(saveErr) {
            console.error(saveErr);
            message = 'Error verifying email. Please try again later.';
        } else {
            success = true;
            message = 'Email verified successfully. You can now log in.';
        }
        //render verification result page
        res.render("verfied",{success: success, message: message});
    });
    } catch (error) {
        //server error : log and return error
        console.error(err);
        res.status(500).json({success: false, message: 'Server error. Please try again later.'});
    }
}

//login controller
async function loginAppUser(req, res) { 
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
async function resetPassword(req, res){ console.log(req.body);};

//new password controller
async function setNewPassword(req, res) { console.log(req.body);};

//logout controller
async function logoutAppUser(req, res) {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/');
    });
};


export default {validate, validateRegistration, registerAppUser, verifyAppUserEmail, loginAppUser, resetPassword, setNewPassword, logoutAppUser};