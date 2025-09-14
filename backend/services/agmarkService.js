import fetch from 'node-fetch';

/**
 * Main crop prices endpoint handler
 */
export const getCropPrices = async (req, res) => {
  const { commodity } = req.params;
  const { agg = 'monthly' } = req.query;

  try {
    // Use the provided API key for real crop price data
    const API_KEY = '579b464db66ec23bdd000001562b571ba6034b325dc0fd19701d8e7a';
    
    // Agmarknet Daily Prices dataset on data.gov.in
    const resourceId = '9ef84268-d588-465a-a308-a864a43d0070';
    
    const url = `https://api.data.gov.in/resource/${resourceId}?format=json&api-key=${API_KEY}&filters[commodity]=${commodity}&limit=100`;
    
    console.log('🌾 Fetching crop prices from:', url);
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (!data.records || data.records.length === 0) {
      console.log('⚠️ No records found for', commodity);
      return res.status(404).json({ error: 'No crop price data found' });
    }

    // Process and aggregate the data
    let processedData = data.records;
    
    if (agg === 'monthly') {
      processedData = groupByMonth(processedData);
    } else if (agg === 'yearly') {
      processedData = groupByYear(processedData);
    } else if (agg === 'state') {
      processedData = groupByState(processedData);
    }

    res.json({
      commodity,
      total: data.total,
      count: processedData.length,
      timeseries: processedData,
      records: data.records
    });
  } catch (error) {
    console.error('❌ Failed to fetch crop price data:', error.message);
    res.status(500).json({ error: 'Failed to fetch crop prices' });
  }
};

// Group by month
function groupByMonth(data) {
  const grouped = {};
  
  data.forEach((record) => {
    const date = new Date(record.arrival_date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(record);
  });

  return Object.entries(grouped).map(([key, records]) => {
    const avgPrice = records.reduce((sum, r) => sum + Number(r.modal_price || 0), 0) / records.length;
    const minPrice = Math.min(...records.map(r => Number(r.min_price || 0)));
    const maxPrice = Math.max(...records.map(r => Number(r.max_price || 0)));
    
    return {
      period: key,
      avg: avgPrice.toFixed(2),
      min: minPrice.toFixed(2),
      max: maxPrice.toFixed(2),
      count: records.length
    };
  }).sort((a, b) => a.period.localeCompare(b.period));
}

// Group by year
function groupByYear(data) {
  const grouped = {};
  
  data.forEach((record) => {
    const date = new Date(record.arrival_date);
    const key = `${date.getFullYear()}`;
    
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(record);
  });

  return Object.entries(grouped).map(([key, records]) => {
    const avgPrice = records.reduce((sum, r) => sum + Number(r.modal_price || 0), 0) / records.length;
    
    return {
      period: key,
      avg: avgPrice.toFixed(2),
      count: records.length
    };
  });
}

// Group by state
function groupByState(data) {
  const grouped = {};
  
  data.forEach((record) => {
    const state = record.state || 'Unknown';
    
    if (!grouped[state]) grouped[state] = [];
    grouped[state].push(record);
  });

  return Object.entries(grouped).map(([state, records]) => {
    const avgPrice = records.reduce((sum, r) => sum + Number(r.modal_price || 0), 0) / records.length;
    
    return {
      state,
      avg: avgPrice.toFixed(2),
      count: records.length,
      records: records.slice(0, 5) // Latest 5 records per state
    };
  }).sort((a, b) => Number(b.avg) - Number(a.avg));
}