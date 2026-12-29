// Scheduling controller — slots, bookings, reminders.

const ScheduledInterview = require("../models/ScheduledInterview");
const scheduling = require("../services/scheduling.service");
const email = require("../services/email.service");

// GET /api/scheduling/available-slots?date=...
exports.availableSlots = async (req, res) => {
  return res.json({ success: true, data: scheduling.getAvailableSlots(req.query.date) });
};

// POST /api/scheduling/schedule
exports.schedule = async (req, res) => {
  try {
    const booking = new ScheduledInterview(req.body || {});
    try {
      await booking.save();
    } catch (e) {
      /* DB unavailable */
    }
    return res.json({
      success: true,
      data: { id: booking._id.toString(), ...scheduling.schedule(req.body || {}) },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/scheduling/:id/reschedule
exports.reschedule = async (req, res) => {
  return res.json({ success: true, data: scheduling.reschedule(req.params.id, req.body || {}) });
};

// POST /api/scheduling/:id/send-reminder
exports.sendReminder = async (req, res) => {
  const to = (req.body && req.body.email) || "";
  const result = await email.sendReminder(to);
  return res.json({ success: true, data: result });
};

// GET /api/scheduling/scheduled
exports.listScheduled = async (req, res) => {
  try {
    let items = [];
    try {
      items = await ScheduledInterview.find().lean();
    } catch (e) {
      /* DB unavailable */
    }
    return res.json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/scheduling/:id
exports.cancel = async (req, res) => {
  return res.json({ success: true, data: scheduling.cancel(req.params.id) });
};
