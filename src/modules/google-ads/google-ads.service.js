const { GoogleAdsApi } = require('google-ads-api');
const googleAdsConfig = require('../../config/google-ads');
const User = require('../users/user.model');
const { BadRequestException } = require('../../common/exceptions');

class GoogleAdsService {
  getClient(refreshToken) {
    const client = new GoogleAdsApi({
      client_id: googleAdsConfig.clientId,
      client_secret: googleAdsConfig.clientSecret,
      developer_token: googleAdsConfig.developerToken,
    });

    return client.Customer({
      customer_id: '',
      refresh_token: refreshToken,
    });
  }

  async getAccessibleAccounts(userId) {
    const user = await User.findByPk(userId);
    if (!user?.googleRefreshToken) {
      throw new BadRequestException('Google Ads not connected. Please connect your Google account first.');
    }

    try {
      const client = new GoogleAdsApi({
        client_id: googleAdsConfig.clientId,
        client_secret: googleAdsConfig.clientSecret,
        developer_token: googleAdsConfig.developerToken,
      });

      const customer = client.Customer({
        customer_id: '',
        refresh_token: user.googleRefreshToken,
      });

      const accounts = await customer.listAccessibleCustomers();
      return accounts;
    } catch (error) {
      console.error('Google Ads API Error:', error.message);
      throw new BadRequestException(`Failed to fetch Google Ads accounts: ${error.message}`);
    }
  }

  async getAccountInfo(userId, customerId) {
    const user = await User.findByPk(userId);
    if (!user?.googleRefreshToken) {
      throw new BadRequestException('Google Ads not connected');
    }

    try {
      const client = new GoogleAdsApi({
        client_id: googleAdsConfig.clientId,
        client_secret: googleAdsConfig.clientSecret,
        developer_token: googleAdsConfig.developerToken,
      });

      const customer = client.Customer({
        customer_id: customerId,
        refresh_token: user.googleRefreshToken,
      });

      const [account] = await customer.query(`
        SELECT
          customer.id,
          customer.descriptive_name,
          customer.currency_code,
          customer.time_zone,
          customer.auto_tagging_enabled,
          customer.manager
        FROM customer
        LIMIT 1
      `);

      return account;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch account info: ${error.message}`);
    }
  }

  async getCampaigns(userId, customerId) {
    const user = await User.findByPk(userId);
    if (!user?.googleRefreshToken) {
      throw new BadRequestException('Google Ads not connected');
    }

    try {
      const client = new GoogleAdsApi({
        client_id: googleAdsConfig.clientId,
        client_secret: googleAdsConfig.clientSecret,
        developer_token: googleAdsConfig.developerToken,
      });

      const customer = client.Customer({
        customer_id: customerId,
        refresh_token: user.googleRefreshToken,
      });

      const campaigns = await customer.query(`
        SELECT
          campaign.id,
          campaign.name,
          campaign.status,
          campaign.advertising_channel_type,
          campaign_budget.amount_micros,
          metrics.impressions,
          metrics.clicks,
          metrics.conversions,
          metrics.cost_micros,
          metrics.ctr,
          metrics.average_cpc
        FROM campaign
        WHERE campaign.status != 'REMOVED'
        ORDER BY metrics.impressions DESC
        LIMIT 50
      `);

      return campaigns;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch campaigns: ${error.message}`);
    }
  }

  async createCampaign(userId, customerId, campaignData) {
    const user = await User.findByPk(userId);
    if (!user?.googleRefreshToken) {
      throw new BadRequestException('Google Ads not connected');
    }

    try {
      const client = new GoogleAdsApi({
        client_id: googleAdsConfig.clientId,
        client_secret: googleAdsConfig.clientSecret,
        developer_token: googleAdsConfig.developerToken,
      });

      const customer = client.Customer({
        customer_id: customerId,
        refresh_token: user.googleRefreshToken,
      });

      // Create campaign budget
      const budget = await customer.campaignBudgets.create({
        name: `Budget - ${campaignData.name}`,
        amount_micros: Math.round(campaignData.budget * 1000000),
        delivery_method: 'STANDARD',
      });

      // Create campaign
      const campaign = await customer.campaigns.create({
        name: campaignData.name,
        advertising_channel_type: campaignData.campaignType?.toUpperCase() || 'SEARCH',
        status: 'PAUSED',
        campaign_budget: budget.resource_name,
        start_date: campaignData.startDate?.replace(/-/g, ''),
        end_date: campaignData.endDate?.replace(/-/g, ''),
        network_settings: {
          target_google_search: true,
          target_search_network: campaignData.networkSettings?.searchNetwork ?? true,
          target_content_network: campaignData.networkSettings?.displayNetwork ?? false,
        },
      });

      return campaign;
    } catch (error) {
      throw new BadRequestException(`Failed to create campaign: ${error.message}`);
    }
  }

  async createResponsiveSearchAd(userId, customerId, adGroupResourceName, adData) {
    const user = await User.findByPk(userId);
    if (!user?.googleRefreshToken) {
      throw new BadRequestException('Google Ads not connected');
    }

    try {
      const client = new GoogleAdsApi({
        client_id: googleAdsConfig.clientId,
        client_secret: googleAdsConfig.clientSecret,
        developer_token: googleAdsConfig.developerToken,
      });

      const customer = client.Customer({
        customer_id: customerId,
        refresh_token: user.googleRefreshToken,
      });

      const headlines = adData.headlines.map((h, i) => ({
        text: h,
        pinned_field: i < 3 ? i + 1 : undefined,
      }));

      const descriptions = adData.descriptions.map((d) => ({
        text: d,
      }));

      const ad = await customer.ads.create({
        ad_group: adGroupResourceName,
        ad: {
          responsive_search_ad: {
            headlines,
            descriptions,
          },
          final_urls: [adData.finalUrl],
          path1: adData.path1 || '',
          path2: adData.path2 || '',
        },
        status: 'PAUSED',
      });

      return ad;
    } catch (error) {
      throw new BadRequestException(`Failed to create ad: ${error.message}`);
    }
  }

  async connectAccount(userId, customerId) {
    const user = await User.findByPk(userId);
    if (!user) throw new BadRequestException('User not found');

    await user.update({ googleAdsCustomerId: customerId });
    return { success: true, customerId };
  }
}

module.exports = new GoogleAdsService();
