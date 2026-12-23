const { Task, STATUSES, PRIORITIES } = require('../models/taskModel');

const ALLOWED_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDateAsc: { dueDate: 1 },
  dueDateDesc: { dueDate: -1 },
};

// Creates an error that carries an HTTP status code
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Accepts YYYY-MM-DD or a full ISO date-time, and rejects dates like 2026-02-30
const isValidDate = (value) => {
  const pattern = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
  if (typeof value !== 'string' || !pattern.test(value)) return false;
  if (Number.isNaN(Date.parse(value))) return false;

  const day = value.slice(0, 10);
  const parsedDay = new Date(day);
  return !Number.isNaN(parsedDay.getTime()) && parsedDay.toISOString().startsWith(day);
};

// Checks the request body and keeps only the fields a user may set
const getTaskData = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError(400, 'Request body must be a JSON object');
  }

  const data = {};
  ALLOWED_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });

  ['title', 'description'].forEach((field) => {
    if (data[field] !== undefined && typeof data[field] !== 'string') {
      throw createError(400, `${field} must be text`);
    }
  });

  // null is allowed so that a due date can be removed
  if (data.dueDate !== undefined && data.dueDate !== null && !isValidDate(data.dueDate)) {
    throw createError(400, 'Invalid dueDate. Use the format YYYY-MM-DD');
  }

  return data;
};

const checkId = (id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw createError(400, 'Invalid task ID');
  }
};

// Express 5 sends errors from async functions to the error middleware,
// so these controllers do not need their own try/catch blocks.

// POST /api/tasks
const createTask = async (req, res) => {
  const task = await Task.create(getTaskData(req.body));
  res.status(201).json({ success: true, message: 'Task created successfully', data: task });
};

// GET /api/tasks (filter, search and sort can be combined)
const getAllTasks = async (req, res) => {
  const { status, priority, search, sort = 'latest' } = req.query;
  const filter = {};

  if (status !== undefined) {
    if (!STATUSES.includes(status)) {
      throw createError(400, `Invalid status. Allowed values: ${STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) {
      throw createError(400, `Invalid priority. Allowed values: ${PRIORITIES.join(', ')}`);
    }
    filter.priority = priority;
  }

  if (search !== undefined) {
    if (typeof search !== 'string') {
      throw createError(400, 'search must be given only once');
    }
    // Escape special characters so the text is searched exactly as typed
    const safeText = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: safeText, $options: 'i' };
  }

  if (typeof sort !== 'string' || !Object.hasOwn(SORT_OPTIONS, sort)) {
    throw createError(400, `Invalid sort. Allowed values: ${Object.keys(SORT_OPTIONS).join(', ')}`);
  }

  let tasks = await Task.find(filter).sort(SORT_OPTIONS[sort]);

  // When sorting by due date, tasks without a due date go to the end
  if (sort.startsWith('dueDate')) {
    tasks = [...tasks.filter((t) => t.dueDate), ...tasks.filter((t) => !t.dueDate)];
  }

  res.status(200).json({
    success: true,
    message: 'Tasks retrieved successfully',
    count: tasks.length,
    data: tasks,
  });
};

// GET /api/tasks/stats
const getTaskStats = async (req, res) => {
  const groups = await Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const countOf = (status) => groups.find((g) => g._id === status)?.count || 0;

  res.status(200).json({
    success: true,
    message: 'Task statistics retrieved successfully',
    data: {
      total: groups.reduce((sum, g) => sum + g.count, 0),
      pending: countOf('Pending'),
      inProgress: countOf('In Progress'),
      completed: countOf('Completed'),
    },
  });
};

// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  checkId(req.params.id);
  const task = await Task.findById(req.params.id);
  if (!task) throw createError(404, 'Task not found');

  res.status(200).json({ success: true, message: 'Task retrieved successfully', data: task });
};

// PATCH /api/tasks/:id
const updateTask = async (req, res) => {
  checkId(req.params.id);
  const data = getTaskData(req.body);

  if (Object.keys(data).length === 0) {
    throw createError(400, `Provide at least one field to update: ${ALLOWED_FIELDS.join(', ')}`);
  }

  const task = await Task.findByIdAndUpdate(req.params.id, data, {
    returnDocument: 'after', // return the updated task
    runValidators: true, // apply schema rules on update too
  });
  if (!task) throw createError(404, 'Task not found');

  res.status(200).json({ success: true, message: 'Task updated successfully', data: task });
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  checkId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw createError(404, 'Task not found');

  res.status(200).json({ success: true, message: 'Task deleted successfully', data: task });
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskStats,
  getTaskById,
  updateTask,
  deleteTask,
};
