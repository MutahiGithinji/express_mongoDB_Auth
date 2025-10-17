//jshint esvrsion;10
//import dependencies
import express from 'express';
import authController from '../controllers/authController.js';

//import controllers

//import user model
// import User from '../models/User.js';

//configure router
const router = express.Router();

//home route
router.get('/', (req, res) => {
    res.render('welcome');
});

//Dashboard route
router.get('/dashboard', (req, res) => {
    console.log(req.user);
    res.render('dashboard');
});

//export router
export default router;