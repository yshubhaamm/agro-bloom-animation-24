import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart
} from "recharts";
import { TrendingUp, TrendingDown, Activity, MapPin } from "lucide-react";

interface CropData {
  commodity: string;
  timeseries: Array<{
    period: string;
    avg: string;
    min: string;
    max: string;
    count: number;
  }>;
  records: Array<{
    state: string;
    district: string;
    market: string;
    commodity: string;
    variety: string;
    arrival_date: string;
    min_price: string;
    max_price: string;
    modal_price: string;
  }>;
}

const CropPriceChart = () => {
  const [data, setData] = useState<CropData | null>(null);
  const [stateData, setStateData] = useState<any[]>([]);
  const [commodity, setCommodity] = useState("Wheat");
  const [chartType, setChartType] = useState("line");
  const [loading, setLoading] = useState(false);

  const commodities = [
    "Wheat", "Rice", "Maize", "Soybean", "Cotton", "Sugarcane", 
    "Onion", "Potato", "Tomato", "Chilli", "Turmeric", "Coriander"
  ];

  const fetchCropData = async (selectedCommodity: string, aggregation: string = 'monthly') => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/crops/${selectedCommodity}?agg=${aggregation}`);
      const result = await response.json();
      setData(result);
      
      // Fetch state-wise data
      const stateResponse = await fetch(`http://localhost:5000/api/crops/${selectedCommodity}?agg=state`);
      const stateResult = await stateResponse.json();
      setStateData(stateResult.timeseries || []);
    } catch (error) {
      console.error('Failed to fetch crop data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCropData(commodity);
  }, [commodity]);

  const calculateTrend = () => {
    if (!data?.timeseries || data.timeseries.length < 2) return null;
    
    const recent = Number(data.timeseries[data.timeseries.length - 1]?.avg || 0);
    const previous = Number(data.timeseries[data.timeseries.length - 2]?.avg || 0);
    
    const change = recent - previous;
    const changePercent = previous > 0 ? (change / previous) * 100 : 0;
    
    return {
      change,
      changePercent,
      isPositive: change > 0
    };
  };

  const trend = calculateTrend();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{`Period: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {`${entry.dataKey === 'avg' ? 'Average' : entry.dataKey === 'min' ? 'Minimum' : 'Maximum'}: ₹${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    if (!data?.timeseries) return null;

    const chartData = data.timeseries.map(item => ({
      ...item,
      avg: Number(item.avg),
      min: Number(item.min),
      max: Number(item.max)
    }));

    switch (chartType) {
      case 'area':
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="period" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="avg" 
              stroke="hsl(var(--primary))" 
              fillOpacity={1} 
              fill="url(#colorAvg)" 
              strokeWidth={2}
            />
          </AreaChart>
        );
      
      case 'composed':
        return (
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="period" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="avg" fill="hsl(var(--primary))" opacity={0.3} />
            <Line type="monotone" dataKey="min" stroke="hsl(var(--destructive))" strokeWidth={2} />
            <Line type="monotone" dataKey="max" stroke="hsl(var(--success))" strokeWidth={2} />
          </ComposedChart>
        );
      
      default:
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="period" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="avg" 
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "hsl(var(--primary))", strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="min" 
              stroke="hsl(var(--destructive))" 
              strokeWidth={2}
              strokeDasharray="5 5"
            />
            <Line 
              type="monotone" 
              dataKey="max" 
              stroke="hsl(var(--success))" 
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          </LineChart>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center">
        <Select value={commodity} onValueChange={setCommodity}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select commodity" />
          </SelectTrigger>
          <SelectContent>
            {commodities.map((crop) => (
              <SelectItem key={crop} value={crop}>{crop}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={chartType} onValueChange={setChartType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Chart type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="line">Line Chart</SelectItem>
            <SelectItem value="area">Area Chart</SelectItem>
            <SelectItem value="composed">Composed Chart</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Price Trend Card */}
      <Card className="shadow-floating bg-gradient-to-br from-background to-muted/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              {commodity} Price Trends
            </CardTitle>
            {trend && (
              <Badge variant={trend.isPositive ? "destructive" : "default"} className="flex items-center gap-1">
                {trend.isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {trend.changePercent.toFixed(1)}%
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-80 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : data?.timeseries?.length ? (
            <ResponsiveContainer width="100%" height={350}>
              {renderChart()}
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-muted-foreground">
              No price data available for {commodity}
            </div>
          )}
        </CardContent>
      </Card>

      {/* State-wise Prices */}
      {stateData.length > 0 && (
        <Card className="shadow-floating">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              State-wise {commodity} Prices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stateData.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="state" 
                  className="text-xs" 
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis className="text-xs" />
                <Tooltip 
                  formatter={(value: any) => [`₹${value}`, 'Average Price']}
                  labelFormatter={(label) => `State: ${label}`}
                />
                <Bar 
                  dataKey="avg" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Market Data */}
      {data?.records && data.records.length > 0 && (
        <Card className="shadow-floating">
          <CardHeader>
            <CardTitle>Recent Market Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.records.slice(0, 6).map((record, index) => (
                <div key={index} className="p-4 border rounded-lg bg-muted/20">
                  <div className="text-sm font-medium mb-2">
                    {record.market}, {record.district}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {record.state} • {record.variety}
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span>₹{record.modal_price}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(record.arrival_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CropPriceChart;