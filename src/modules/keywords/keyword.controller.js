const keywordService = require('./keyword.service');
const { asyncHandler } = require('../../common/utils/helpers');

class KeywordController {
  index = asyncHandler(async (req, res) => {
    const keywords = await keywordService.findAllByAdGroup(req.params.adGroupId);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ keywords });
    }
    res.render('keywords/index', {
      title: 'Keywords',
      layout: 'main',
      keywords: keywords.map(k => k.toJSON()),
      adGroupId: req.params.adGroupId,
    });
  });

  create = asyncHandler(async (req, res) => {
    const keyword = await keywordService.create(req.params.adGroupId, req.body);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json(keyword);
    }
    res.redirect('back');
  });

  bulkCreate = asyncHandler(async (req, res) => {
    let { keywords } = req.body;
    if (typeof keywords === 'string') {
      keywords = keywords.split('\n').filter(k => k.trim()).map(text => ({
        text: text.trim(),
        matchType: req.body.matchType || 'broad',
      }));
    }
    const created = await keywordService.bulkCreate(req.params.adGroupId, keywords);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json({ keywords: created });
    }
    res.redirect('back');
  });

  update = asyncHandler(async (req, res) => {
    const keyword = await keywordService.update(req.params.id, req.body);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(keyword);
    }
    res.redirect('back');
  });

  delete = asyncHandler(async (req, res) => {
    await keywordService.delete(req.params.id);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true });
    }
    res.redirect('back');
  });
}

module.exports = new KeywordController();
