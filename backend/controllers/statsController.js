const Lead = require('../models/Lead');
const Contact = require('../models/Contact');
const Service = require('../models/Service');
const Portfolio = require('../models/Portfolio');
const CaseStudy = require('../models/CaseStudy');
const Testimonial = require('../models/Testimonial');
const Blog = require('../models/Blog');
const QuoteRequest = require('../models/QuoteRequest');

exports.getPublicStats = async (req, res) => {
  try {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalLeads, thisMonthLeads, lastMonthLeads,
      totalContacts, totalPortfolio, totalCaseStudies,
      totalBlogs, totalQuotes, avgRating
    ] = await Promise.all([
      Lead.countDocuments(),
      Lead.countDocuments({ createdAt: { $gte: thisMonthStart } }),
      Lead.countDocuments({ createdAt: { $gte: lastMonthStart, $lt: thisMonthStart } }),
      Contact.countDocuments(),
      Portfolio.countDocuments(),
      CaseStudy.countDocuments(),
      Blog.countDocuments(),
      QuoteRequest.countDocuments(),
      Testimonial.aggregate([
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
      ])
    ]);

    const totalTraffic = totalLeads + totalContacts + totalQuotes;

    let growthPercent = 0;
    if (lastMonthLeads > 0) {
      growthPercent = Math.round(((thisMonthLeads - lastMonthLeads) / lastMonthLeads) * 100);
    } else if (thisMonthLeads > 0) {
      growthPercent = 100;
    }

    const ratingData = avgRating[0] || { avg: 0, count: 0 };
    const roiMultiplier = ratingData.count > 0 ? (ratingData.avg * 1.4).toFixed(1) : '0.0';

    res.set('Cache-Control', 'public, max-age=120');
    res.json({
      success: true,
      data: {
        growth: growthPercent,
        traffic: totalTraffic,
        leads: totalLeads,
        roi: roiMultiplier,
        satisfaction: ratingData.count > 0 ? Math.round(ratingData.avg * 20) : 0,
        totalProjects: totalPortfolio + totalCaseStudies,
        totalBlogs: totalBlogs
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load stats' });
  }
};

exports.getAdminStats = async (req, res) => {
  try {
    const data = {
      leads: await Lead.countDocuments(),
      contacts: await Contact.countDocuments(),
      services: await Service.countDocuments(),
      portfolio: await Portfolio.countDocuments(),
      caseStudies: await CaseStudy.countDocuments(),
      testimonials: await Testimonial.countDocuments(),
      blogs: await Blog.countDocuments(),
      quotes: await QuoteRequest.countDocuments()
    };
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load admin stats' });
  }
};
