const express = require('express');
const {
  createTask,
  getAllTasks,
  getTaskStats,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();

router.route('/').post(createTask).get(getAllTasks);

// /stats must come before /:id, otherwise "stats" is treated as an ID
router.get('/stats', getTaskStats);

router.route('/:id').get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
