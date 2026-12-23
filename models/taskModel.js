const mongoose = require('mongoose');

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required and cannot be empty'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      required: [true, 'Status cannot be empty'],
      enum: {
        values: STATUSES,
        message: `Status must be one of: ${STATUSES.join(', ')}`,
      },
      default: 'Pending',
    },
    priority: {
      type: String,
      required: [true, 'Priority cannot be empty'],
      enum: {
        values: PRIORITIES,
        message: `Priority must be one of: ${PRIORITIES.join(', ')}`,
      },
      default: 'Medium',
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

const Task = mongoose.model('Task', taskSchema);

module.exports = { Task, STATUSES, PRIORITIES };
