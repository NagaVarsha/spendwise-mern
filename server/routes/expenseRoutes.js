const router = require('express').Router();
const c = require('../controllers/expenseController');

router.get('/categories', c.getCategories);
router.get('/summary', c.getSummary);
router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').put(c.updateExpense).delete(c.deleteExpense);

module.exports = router;
