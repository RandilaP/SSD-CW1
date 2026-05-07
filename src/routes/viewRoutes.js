const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index');
});

router.get('/login', (req, res) => {
  res.render('index');
});

router.get('/register', (req, res) => {
  res.render('register');
});

router.get('/profile', (req, res) => {
  res.render('profile');
});

router.get('/dashboard', (req, res) => {
  res.render('dashboard');
});

router.get('/bidding', (req, res) => {
  res.render('bidding');
});

module.exports = router;
