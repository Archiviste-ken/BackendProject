import mongoose from 'mongoose';


const CompletionSchema = new mongoose.Schema({
date: { type: Date, required: true },
completed: { type: Boolean, default: true }
}, { _id: false });


const HabitSchema = new mongoose.Schema({
userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
name: { type: String, required: true },
description: { type: String },
frequency: { type: String, enum: ['daily','weekly','monthly','custom'], default: 'daily' },
completions: { type: [CompletionSchema], default: [] },
createdAt: { type: Date, default: Date.now }
});


export default mongoose.models.Habit || mongoose.model('Habit', HabitSchema);