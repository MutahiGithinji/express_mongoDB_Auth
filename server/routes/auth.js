//jshint esversion:10
//importing modules
import express from 'express';
import passport from 'passport';

//import controllers
import authController from '../controllers/authController.js';
import myAppControls from "../middleware/controls.js";

//confiure router
const router = express.Router();

//register route
router.route('/sign_up')
    .get((authController.displaySignUpPage))
    .post(authController.validate(authController.validateRegistration),authController.registerAppUser);
    
//email verification route
router.route('/verify/:token').get(authController.verifyAppUserEmail);

//login route
router.route('/sign_in')
    .get(authController.displaySignInPage)
    .post(authController.signInAppUser);

router.get('/google/sign_in', passport.authenticate('google', { scope: ['openid', 'profile', 'email', 'https://www.googleapis.com/auth/userinfo.profile'] }));
    
//google callback api
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/auth/sign_up'}), authController.googleCallBack);

//reset password using email route
router.route('/reset_password_email')
    .get((req, res) => res.render('reset_password_email'))
    .post(authController.sendResetPasswordEmail);

//reset password route
router.route('/reset_password')
    .get((req, res) => res.render('reset_password'))
    .post(authController.setNewPassword);

//logout route
router.post('/logout', myAppControls.checkIfLoggedIn, authController.logoutAppUser);

//export router
export default router;