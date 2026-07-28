const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
    title: {type: String, required: true, trim: true},
    clientName: { type: String, required: true, trim: true},
    industry: { type: String, required: true, trim: true},
    category: { type: String, required: true, trim: true},
    description: { type :String, required: true, trim: true},
    projectImage: { type: String},
    results: {type: String, trim: true},
    liveUrl: {type: String, trim: true},
    createdAt: {type: Date, default: Date.now, index: true}

});
 
module.exports = mongoose.model('Portfolio', portfolioSchema);