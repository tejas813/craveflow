const notificationService = require('../services/notificationService');

async function create(req, res, next) {
  try {
    const notification = await notificationService.createNotification(req.body);
    res.status(201).json({ notification });
  } catch (err) {
    next(err);
  }
}

async function listMine(req, res, next) {
  try {
    const notifications = await notificationService.getUserNotifications(req.user.id);
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user.id);
    res.json({ notification });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, listMine, markRead };
