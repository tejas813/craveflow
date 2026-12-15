const deliveryService = require('../services/deliveryService');

async function assign(req, res, next) {
  try {
    const delivery = await deliveryService.assignDelivery(req.body);
    res.status(201).json({ delivery });
  } catch (err) {
    next(err);
  }
}

async function getByOrder(req, res, next) {
  try {
    const delivery = await deliveryService.getDeliveryByOrder(req.params.orderId);
    res.json({ delivery });
  } catch (err) {
    next(err);
  }
}

async function myDeliveries(req, res, next) {
  try {
    const data = await deliveryService.getPartnerDeliveries(req.user);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const delivery = await deliveryService.updateDeliveryStatus(req.params.id, req.body.status, req.user);
    res.json({ delivery });
  } catch (err) {
    next(err);
  }
}

module.exports = { assign, getByOrder, myDeliveries, updateStatus };
