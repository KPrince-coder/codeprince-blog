import { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, Eye, BarChart3, Download, Calendar, Filter
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';
import AdminLayout from '../../layouts/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import AlertDialog from '../../components/UI/AlertDialog';

export default function Analytics() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days'); // '7days', '30days', '90days'
  const [viewsData, setViewsData] = useState([]);
  const [topPosts, setTopPosts] = useState([]);
  const [deviceStats, setDeviceStats] = useState([]);
  const [engagementStats, setEngagementStats] = useState({});
  const [alert, setAlert] = useState({ show: false, title: '', message: '', type: 'info' });

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const days = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 90;
      const startDate = startOfDay(subDays(new Date(), days));

      // Fetch daily views
      const { data: views } = await supabase
        .from('post_views')
        .select('viewed_at')
        .gte('viewed_at', startDate.toISOString());

      // Group by date
      const viewsByDate = {};
      views?.forEach(view => {
        const date = format(new Date(view.viewed_at), 'MMM dd');
        viewsByDate[date] = (viewsByDate[date] || 0) + 1;
      });

      const chartData = Object.keys(viewsByDate).map(date => ({
        date,
        views: viewsByDate[date]
      }));

      setViewsData(chartData);

      // Fetch top posts
      const { data: posts } = await supabase
        .from('posts')
        .select('id, title, view_count')
        .order('view_count', { ascending: false })
        .limit(5);

      setTopPosts(posts || []);

      // Fetch device stats
      const { data: devices } = await supabase
        .from('post_views')
        .select('device_type')
        .gte('viewed_at', startDate.toISOString());

      const deviceCounts = {};
      devices?.forEach(d => {
        const type = d.device_type || 'unknown';
        deviceCounts[type] = (deviceCounts[type] || 0) + 1;
      });

      const deviceData = Object.keys(deviceCounts).map(name => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: deviceCounts[name]
      }));

      setDeviceStats(deviceData);

      // Fetch engagement stats
      const { data: engagements } = await supabase
        .from('post_engagement')
        .select('engagement_type');

      const engagementCounts = {
        likes: 0,
        shares: 0,
        bookmarks: 0
      };

      engagements?.forEach(e => {
        if (engagementCounts.hasOwnProperty(e.engagement_type)) {
          engagementCounts[e.engagement_type]++;
        }
      });

      setEngagementStats(engagementCounts);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = (format) => {
    try {
      const data = {
        timeRange,
        generatedAt: new Date().toISOString(),
        views: viewsData,
        topPosts,
        deviceStats,
        engagementStats
      };

      let content, mimeType, filename;

      if (format === 'json') {
        content = JSON.stringify(data, null, 2);
        mimeType = 'application/json';
        filename = `analytics-${timeRange}-${Date.now()}.json`;
      } else {
        // CSV format
        const csvLines = [
          'Metric,Value',
          `Total Views,${viewsData.reduce((sum, d) => sum + d.views, 0)}`,
          `Top Post,${topPosts[0]?.title || 'N/A'}`,
          `Total Likes,${engagementStats.likes || 0}`,
          `Total Shares,${engagementStats.shares || 0}`,
          `Total Bookmarks,${engagementStats.bookmarks || 0}`,
          '',
          'Daily Views',
          'Date,Views',
          ...viewsData.map(d => `${d.date},${d.views}`)
        ];
        content = csvLines.join('\n');
        mimeType = 'text/csv';
        filename = `analytics-${timeRange}-${Date.now()}.csv`;
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setAlert({
        show: true,
        title: 'Export Successful',
        message: `Analytics data exported as ${format.toUpperCase()}`,
        type: 'success'
      });
    } catch (error) {
      console.error('Export error:', error);
      setAlert({
        show: true,
        title: 'Export Failed',
        message: 'Failed to export analytics data',
        type: 'error'
      });
    }
  };

  const COLORS = ['#1a202c', '#4299e1', '#48bb78', '#ed8936'];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Filters and Export */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
            <p className="text-gray-600 text-sm mt-1">Comprehensive insights into your blog's performance</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Time Range Filter */}
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1">
              {['7days', '30days', '90days'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {range === '7days' ? 'Last 7 Days' : range === '30days' ? 'Last 30 Days' : 'Last 90 Days'}
                </button>
              ))}
            </div>

            {/* Export Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">Export</span>
              </button>
              <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <button
                  onClick={() => exportData('json')}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm first:rounded-t-lg"
                >
                  Export as JSON
                </button>
                <button
                  onClick={() => exportData('csv')}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm last:rounded-b-lg border-t border-gray-100"
                >
                  Export as CSV
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-500">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {viewsData.reduce((sum, d) => sum + d.views, 0).toLocaleString()}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total Views</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-green-500">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {engagementStats.likes || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total Likes</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-purple-500">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {engagementStats.shares || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total Shares</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-yellow-500">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {engagementStats.bookmarks || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Bookmarks</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Views Over Time */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Views Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={viewsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="views" stroke="#1a202c" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Device Breakdown */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Device Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={deviceStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {deviceStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Top Posts */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Top Performing Posts</h3>
            <div className="space-y-3">
              {topPosts.map((post, index) => (
                <div key={post.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full font-bold text-sm">
                      {index + 1}
                    </span>
                    <span className="font-medium text-gray-900 text-sm">{post.title}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-600">
                    {post.view_count?.toLocaleString()} views
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Engagement Metrics */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Engagement Metrics</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { name: 'Likes', value: engagementStats.likes || 0 },
                { name: 'Shares', value: engagementStats.shares || 0 },
                { name: 'Bookmarks', value: engagementStats.bookmarks || 0 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#1a202c" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alert Dialog */}
      <AlertDialog
        isOpen={alert.show}
        onClose={() => setAlert({ ...alert, show: false })}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />
    </AdminLayout>
  );
}
