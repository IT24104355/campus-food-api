const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Student email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  faculty: {
    type: String,
    required: [true, 'Faculty is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year of study is required'],
    min: [1, 'Year must be at least 1'],
    max: [6, 'Year cannot exceed 6']
  }
}, {
  timestamps: true
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
