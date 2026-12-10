const QuoteLead = require('../models/QuoteLead');

const PUBLIC_FIELDS = [
  'fullName', 'email', 'phone', 'nationality', 'packageId', 'packageName',
  'travelMonth', 'adults', 'children', 'residency', 'accommodationPref',
  'estimateText', 'lastStep', 'source'
];

const pick = (body) => {
  const out = {};
  PUBLIC_FIELDS.forEach((key) => {
    if (body[key] !== undefined && body[key] !== '') out[key] = body[key];
  });
  if (out.packageId && !/^[a-f0-9]{24}$/i.test(String(out.packageId))) delete out.packageId;
  return out;
};

// POST /api/leads (public) — create or update the lead for this quote session
const upsertLead = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId || typeof sessionId !== 'string' || sessionId.length > 64) {
      return res.status(400).json({ error: 'sessionId is required' });
    }
    const update = pick(req.body);
    const existing = await QuoteLead.findOne({ sessionId });
    if (existing && existing.completed) {
      return res.status(200).json({ _id: existing._id, completed: true });
    }
    // never move lastStep backwards
    if (existing && update.lastStep && existing.lastStep > update.lastStep) {
      delete update.lastStep;
    }
    const lead = await QuoteLead.findOneAndUpdate(
      { sessionId },
      { $set: update, $setOnInsert: { sessionId } },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(200).json({ _id: lead._id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET /api/leads (protected) — unfinished quotes with contact details first
const getLeads = async (req, res) => {
  try {
    const { completed, page = 1, limit = 20 } = req.query;
    const query = {};
    if (completed === 'true') query.completed = true;
    if (completed === 'false') query.completed = false;
    if (req.query.withContact === 'true') {
      query.$or = [{ email: { $exists: true, $ne: '' } }, { phone: { $exists: true, $ne: '' } }];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [leads, total] = await Promise.all([
      QuoteLead.find(query).sort({ updatedAt: -1 }).skip(skip).limit(Number(limit)),
      QuoteLead.countDocuments(query),
    ]);
    res.status(200).json({ leads, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/leads/:id (protected)
const deleteLead = async (req, res) => {
  try {
    await QuoteLead.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Lead deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { upsertLead, getLeads, deleteLead };
