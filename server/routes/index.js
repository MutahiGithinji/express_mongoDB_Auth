//jshint esvrsion;10
//import dependencies
import express from 'express';

//import controllers

//import user model
// import User from '../models/User.js';

//configure router
const router = express.Router();

//home route
router.get('/', (req, res) => {
    res.render('dashboard');
});

//export router
export default router;