const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['movie', 'show'],
        required: true,
        default: 'movie'
    },

    section: {
        type: String,
        enum: ['trending', 'new', 'must-watch'],
        default: 'trending'
    },

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    genre: [{
        type: String
    }],

    releaseYear: Number,
    duration:    String,

    thumbnailUrl: {
        type: String,
        required: true
    },

    videoUrl: {
        type: String,
        required: true
    },

    visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'public'
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model('Video', videoSchema);