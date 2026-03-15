import mongoose from "mongoose";

const task_interest_schema = new mongoose.Schema({
    taskId: {
        type: String,
        required: true
    },
    student: {
        name: { type: String, required: true },
        rollNumber: { type: String, required: true },
        branch: { type: String, required: true },
        email: { type: String, required: true }
    },
    
    taskSpecificData: {
        type: mongoose.Schema.Types.Mixed, 
        default: {}
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

// only 1 submission per user-rollNumber
task_interest_schema.index({ 'student.rollNumber': 1 }, { unique: true });

export default mongoose.model('Task-Interest', task_interest_schema);