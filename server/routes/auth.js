//jshint esversion:10
//importing modules
import express from 'express';
import { authenticate } from "passport";
import jwt from "jsonwebtoken";
import crypto from "crypto";

//import controllers
import { registerAppUser, loginAppUser, resetPassword, setNewPassword, logoutAppUser } from '../controllers/authController.js';

//confiure router
const router = express.Router();

//register route
router.route('/register')
    .get((req, res) => res.render('register'))
    .post(registerAppUser);

//login route
router.route('/login')
    .get((req, res) => res.render('login'))
    .post(loginAppUser);

//reset password route
router.route('/reset')
    .get((req, res) => res.render('reset'))
    .post(resetPassword);

//new password route
router.route('/new-password')
    .get((req, res) => res.render('new-password'))
    .post(setNewPassword);

//logout route
router.get('/logout', logoutAppUser );

//export router
export default router;