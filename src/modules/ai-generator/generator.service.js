const { BadRequestException } = require('../../common/exceptions');
const { HEADLINE_MAX_LENGTH, DESCRIPTION_MAX_LENGTH, MAX_HEADLINES, MAX_DESCRIPTIONS } = require('../../common/utils/constants');

class GeneratorService {
  /**
   * Generate Google Ads copy using advanced techniques:
   * - Responsive Search Ads best practices
   * - Power words & emotional triggers
   * - CTA optimization
   * - Keyword insertion
   * - Dynamic headline formulas
   */

  // Ad copy generation templates (no external API needed)
  headlineFormulas = [
    (kw, brand) => `${brand} - ${kw}`,
    (kw) => `Best ${kw} Online`,
    (kw) => `${kw} - Save Today`,
    (kw) => `Top ${kw} Solutions`,
    (kw) => `Get ${kw} Now`,
    (kw) => `#1 ${kw} Service`,
    (kw) => `${kw} Experts`,
    (kw) => `Affordable ${kw}`,
    (kw) => `Premium ${kw}`,
    (kw) => `${kw} - Free Trial`,
    (kw) => `${kw} Made Easy`,
    (kw) => `Trusted ${kw}`,
    (kw) => `Fast ${kw} Delivery`,
    (kw) => `${kw} - 50% Off`,
    (kw) => `${kw} Specialists`,
  ];

  descriptionFormulas = [
    (kw, brand, usp) => `Looking for ${kw}? ${brand} offers ${usp}. Get started today with a free consultation!`,
    (kw, brand, usp) => `${brand} provides top-rated ${kw}. ${usp}. Join thousands of satisfied customers now.`,
    (kw, brand, usp) => `Discover why ${brand} is the #1 choice for ${kw}. ${usp}. Limited time offer available!`,
    (kw, brand, usp) => `Professional ${kw} by ${brand}. ${usp}. Sign up today and see results fast.`,
  ];

  powerWords = [
    'Exclusive', 'Premium', 'Guaranteed', 'Proven', 'Free',
    'Limited', 'Instant', 'Revolutionary', 'Award-Winning', 'Trusted',
    'Professional', 'Expert', 'Advanced', 'Ultimate', 'Certified',
  ];

  ctaWords = [
    'Get Started', 'Shop Now', 'Learn More', 'Sign Up Free',
    'Try Free', 'Book Now', 'Contact Us', 'Get Quote',
    'Start Free Trial', 'Order Now', 'Save Now', 'Claim Offer',
  ];

  async generateAds(params) {
    const {
      businessName,
      keywords,
      uniqueSellingPoints,
      targetAudience,
      tone = 'professional',
      industry,
      promotions,
      finalUrl,
      numberOfVariations = 3,
    } = params;

    if (!businessName || !keywords || keywords.length === 0) {
      throw new BadRequestException('Business name and at least one keyword are required');
    }

    const variations = [];

    for (let v = 0; v < numberOfVariations; v++) {
      const variation = this.generateVariation(
        businessName,
        keywords,
        uniqueSellingPoints || [],
        targetAudience || '',
        tone,
        industry || '',
        promotions || '',
        finalUrl || '',
        v
      );
      variations.push(variation);
    }

    return {
      variations,
      tips: this.getOptimizationTips(keywords, industry),
      bestPractices: this.getBestPractices(),
    };
  }

  generateVariation(businessName, keywords, usps, audience, tone, industry, promotions, finalUrl, seed) {
    const primaryKeyword = keywords[0];
    const usp = usps.length > 0 ? usps[seed % usps.length] : 'quality service';

    // Generate headlines (up to 15)
    const headlines = [];
    const usedFormulas = new Set();

    // Primary keyword headlines
    for (const formula of this.headlineFormulas) {
      const headline = formula(primaryKeyword, businessName, usp);
      if (headline.length <= HEADLINE_MAX_LENGTH && headlines.length < MAX_HEADLINES) {
        headlines.push(headline);
      }
    }

    // Additional keyword headlines
    for (let i = 1; i < keywords.length && headlines.length < MAX_HEADLINES; i++) {
      const kw = keywords[i];
      const formula = this.headlineFormulas[(seed + i) % this.headlineFormulas.length];
      const headline = formula(kw, businessName, usp);
      if (headline.length <= HEADLINE_MAX_LENGTH) {
        headlines.push(headline);
      }
    }

    // CTA headlines
    for (const cta of this.ctaWords) {
      if (headlines.length >= MAX_HEADLINES) break;
      if (cta.length <= HEADLINE_MAX_LENGTH) {
        headlines.push(cta);
      }
    }

    // Power word headlines
    for (const pw of this.powerWords) {
      if (headlines.length >= MAX_HEADLINES) break;
      const h = `${pw} ${primaryKeyword}`;
      if (h.length <= HEADLINE_MAX_LENGTH && !headlines.includes(h)) {
        headlines.push(h);
      }
    }

    // Generate descriptions (up to 4)
    const descriptions = [];
    for (const formula of this.descriptionFormulas) {
      if (descriptions.length >= MAX_DESCRIPTIONS) break;
      const desc = formula(primaryKeyword, businessName, usp);
      if (desc.length <= DESCRIPTION_MAX_LENGTH) {
        descriptions.push(desc);
      } else {
        descriptions.push(desc.substring(0, DESCRIPTION_MAX_LENGTH));
      }
    }

    // Add promotion-based description
    if (promotions && descriptions.length < MAX_DESCRIPTIONS) {
      const promoDesc = `${promotions}. ${businessName} - Your trusted ${primaryKeyword} provider. Act now!`;
      descriptions.push(promoDesc.substring(0, DESCRIPTION_MAX_LENGTH));
    }

    // Generate path suggestions
    const path1 = primaryKeyword.split(' ')[0]?.substring(0, 15) || '';
    const path2 = (keywords[1] || businessName).split(' ')[0]?.substring(0, 15) || '';

    // Sitelink suggestions
    const sitelinks = this.generateSitelinks(businessName, keywords, industry);

    // Callout extensions
    const callouts = this.generateCallouts(usps, industry);

    // Quality score estimation
    const qualityScore = this.estimateQualityScore(headlines, descriptions, keywords, finalUrl);

    return {
      headlines: headlines.slice(0, MAX_HEADLINES),
      descriptions: descriptions.slice(0, MAX_DESCRIPTIONS),
      finalUrl,
      path1,
      path2,
      sitelinks,
      callouts,
      qualityScore,
      adStrength: this.calculateAdStrength(headlines.length, descriptions.length, keywords),
    };
  }

  generateSitelinks(businessName, keywords, industry) {
    const templates = [
      { text: 'About Us', description: `Learn more about ${businessName}` },
      { text: 'Our Services', description: `Explore our ${keywords[0]} services` },
      { text: 'Pricing', description: 'View our competitive pricing plans' },
      { text: 'Contact Us', description: 'Get in touch with our team today' },
      { text: 'Free Quote', description: 'Request a free, no-obligation quote' },
      { text: 'Reviews', description: 'See what our customers say about us' },
      { text: 'FAQ', description: 'Frequently asked questions answered' },
      { text: 'Blog', description: `Latest ${industry || keywords[0]} insights` },
    ];
    return templates.slice(0, 4);
  }

  generateCallouts(usps, industry) {
    const defaults = [
      'Free Shipping', '24/7 Support', 'Money-Back Guarantee',
      'No Hidden Fees', 'Expert Team', 'Fast Delivery',
      'Secure Payment', 'Best Price Match',
    ];

    const callouts = usps.length > 0
      ? usps.map(u => u.substring(0, 25))
      : defaults.slice(0, 4);

    return callouts;
  }

  estimateQualityScore(headlines, descriptions, keywords, finalUrl) {
    let score = 5; // Base score

    // Headlines contain keywords
    const keywordMatches = headlines.filter(h =>
      keywords.some(k => h.toLowerCase().includes(k.toLowerCase()))
    ).length;
    score += Math.min(keywordMatches, 3);

    // Variety of headlines
    if (headlines.length >= 10) score += 1;
    if (headlines.length >= 15) score += 1;

    // Has descriptions
    if (descriptions.length >= 3) score += 1;

    // URL present
    if (finalUrl) score += 1;

    return Math.min(score, 10);
  }

  calculateAdStrength(headlineCount, descriptionCount, keywords) {
    if (headlineCount >= 12 && descriptionCount >= 4) return 'Excellent';
    if (headlineCount >= 8 && descriptionCount >= 3) return 'Good';
    if (headlineCount >= 5 && descriptionCount >= 2) return 'Average';
    return 'Poor';
  }

  getOptimizationTips(keywords, industry) {
    return [
      'Use at least 10-15 unique headlines for maximum ad rotation options',
      'Include your primary keyword in at least 3 headlines',
      'Add a clear call-to-action in your headlines and descriptions',
      'Use numbers and statistics to increase click-through rate',
      'Include price or promotional offers when relevant',
      `For ${industry || 'your industry'}, focus on trust signals and credentials`,
      'Pin your best headline to position 1 for guaranteed visibility',
      'Test different emotional triggers: urgency, exclusivity, value',
      'Use responsive search ads with maximum assets for best performance',
      'Include your brand name in at least one headline',
    ];
  }

  getBestPractices() {
    return {
      headlines: {
        min: 3,
        recommended: 15,
        maxLength: HEADLINE_MAX_LENGTH,
        tips: [
          'Include keywords naturally',
          'Use title case for readability',
          'Vary between benefits, features, and CTAs',
          'Pin critical messages to position 1 or 2',
        ],
      },
      descriptions: {
        min: 2,
        recommended: 4,
        maxLength: DESCRIPTION_MAX_LENGTH,
        tips: [
          'Expand on headline promises',
          'Include a clear CTA',
          'Highlight unique benefits',
          'Use social proof when possible',
        ],
      },
      extensions: [
        'Add sitelinks to increase ad real estate',
        'Use callout extensions for key benefits',
        'Add structured snippets for service categories',
        'Include call extensions for mobile users',
      ],
    };
  }

  // Generate keyword suggestions based on seed keywords
  async suggestKeywords(seedKeywords, industry) {
    const modifiers = {
      intent: ['buy', 'best', 'top', 'cheap', 'affordable', 'professional', 'near me', 'online', 'reviews', 'comparison'],
      question: ['how to', 'what is', 'where to find', 'why choose'],
      action: ['get', 'find', 'hire', 'order', 'book', 'schedule'],
    };

    const suggestions = [];
    for (const keyword of seedKeywords) {
      for (const [type, mods] of Object.entries(modifiers)) {
        for (const mod of mods) {
          suggestions.push({
            text: `${mod} ${keyword}`,
            type,
            estimatedVolume: Math.floor(Math.random() * 10000),
            competition: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
          });
        }
      }
    }

    return suggestions.sort((a, b) => b.estimatedVolume - a.estimatedVolume);
  }
}

module.exports = new GeneratorService();
