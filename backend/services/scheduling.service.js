// Interview scheduling — slot generation, booking, rescheduling, reminders.

const SLOT_TIMES = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"];

module.exports = {
  getAvailableSlots: (date) =>
    SLOT_TIMES.map((time, i) => ({ id: `slot-${i}`, date, time, available: true })),

  schedule: (data = {}) => ({
    status: "scheduled",
    createdAt: new Date().toISOString(),
    ...data,
  }),

  reschedule: (id, data = {}) => ({ id, status: "rescheduled", ...data }),

  cancel: (id) => ({ id, status: "cancelled" }),

  listScheduled: () => [],
};
