const generatorService = require('./generator.service');
const adService = require('../ads/ad.service');
const { asyncHandler } = require('../../common/utils/helpers');

class GeneratorController {
  // GET /generator
  generatorPage(req, res) {
    res.render('ads/generator', {
      title: 'AI Ad Generator',
      layout: 'main',
      bestPractices: generatorService.getBestPractices(),
    });
  }

  // POST /generator/generate
  generate = asyncHandler(async (req, res) => {
    const {
      businessName,
      keywords,
      uniqueSellingPoints,
      targetAudience,
      tone,
      industry,
      promotions,
      finalUrl,
      numberOfVariations,
    } = req.body;

    // Parse keywords from textarea/string
    const keywordList = typeof keywords === 'string'
      ? keywords.split('\n').map(k => k.trim()).filter(Boolean)
      : keywords || [];

    const uspList = typeof uniqueSellingPoints === 'string'
      ? uniqueSellingPoints.split('\n').map(u => u.trim()).filter(Boolean)
      : uniqueSellingPoints || [];

    const result = await generatorService.generateAds({
      businessName,
      keywords: keywordList,
      uniqueSellingPoints: uspList,
      targetAudience,
      tone,
      industry,
      promotions,
      finalUrl,
      numberOfVariations: parseInt(numberOfVariations) || 3,
    });

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(result);
    }

    res.render('ads/generator-results', {
      title: 'Generated Ads',
      layout: 'main',
      ...result,
      businessName,
      keywords: keywordList,
    });
  });

  // POST /generator/save/:adGroupId
  saveToAdGroup = asyncHandler(async (req, res) => {
    const { adGroupId } = req.params;
    const { variation } = req.body;

    const parsed = typeof variation === 'string' ? JSON.parse(variation) : variation;

    const ad = await adService.createFromAI(adGroupId, {
      headlines: parsed.headlines,
      descriptions: parsed.descriptions,
      finalUrl: parsed.finalUrl,
      path1: parsed.path1,
      path2: parsed.path2,
      prompt: req.body.prompt || '',
    });

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json(ad);
    }
    res.redirect(`/ads/${ad.id}`);
  });

  // POST /generator/suggest-keywords
  suggestKeywords = asyncHandler(async (req, res) => {
    const { keywords, industry } = req.body;
    const keywordList = typeof keywords === 'string'
      ? keywords.split('\n').map(k => k.trim()).filter(Boolean)
      : keywords || [];

    const suggestions = await generatorService.suggestKeywords(keywordList, industry);
    res.json({ suggestions });
  });
}

module.exports = new GeneratorController();
