const express = require('express');
const router = express.Router();
const invCtrl = require('../controllers/inventory');

router.get('/', invCtrl.getAll);
router.post('/add-stock', invCtrl.addStock);
router.post('/reservation', invCtrl.reservation);
router.post('/sold', invCtrl.sold);

module.exports = router;