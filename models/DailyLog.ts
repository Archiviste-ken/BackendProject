import mongoose from 'mongoose';


const DailyLogSchema = new mongoose.Schema({
userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
date: { type: Date, required: true },
notes: { type: String },
mood: { type: String },
createdAt: { type: Date, default: Date.now }
});


export default mongoose.models.DailyLog || mongoose.model('DailyLog', DailyLogSchema);