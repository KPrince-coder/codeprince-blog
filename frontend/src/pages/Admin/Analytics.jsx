import { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, Eye, BarChart3, Download, MessageCircle, Share2, Heart
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { subDays } from 'date-fns';
import AdminLayout from '../../layouts/AdminLayout';
import Spinner from '../../components/UI/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { analyticsApi } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';

/**
 * Analytics page component - displays comprehensive analytics and performance metrics
 */
export default function Analytics() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // days
  const [overview, setOverview] = useState(null);
  const [topPosts, setTopPosts] = useState([]);
  const [sortBy, setSortBy] = useState('views');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange, sortBy]);

  /**
   * Fetch analytics data from backend API
   */
  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const days = parseInt(timeRange);
      const dateFrom = subDays(new Date(), days).toISOString();
      const dateTo = new Date().toISOString();

      // Fetch overview from backend
      const overviewData = await analyticsApi.getOverview(dateFrom, dateTo);
      setOverview(overviewData);

      // Fetch top posts from backend
      const postsData = await analyticsApi.getTopPosts(10, sortBy);
      setTopPosts(postsData || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      showToast('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Export analytics data in specified format
   */
  const exportData = async (format) => {
    try {
      const days = parseInt(timeRange);
      const dateFrom = subDays(new Date(), days).toISOString();
      const dateTo = new Date().toISOString();

      const blob = await analyticsApi.exportData(format, dateFrom, dateTo);
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics_${format}_${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast(`Analytics exported as ${format.toUpperCase()}`, 'success');
    } catch (error) {
      console.error('Export error:', error);
      showToast(`Failed to export as ${format.toUpperCase()}`, 'error');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" text="Loading analytics..." />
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
              {[{ val: '7', label: 'Last 7 Days' }, { val: '30', label: 'Last 30 Days' }, { val: '90', label: 'Last 90 Days' }].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setTimeRange(val)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    timeRange === val
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {label}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-500">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {overview?.total_views?.toLocaleString() || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total Views</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-pink-500">
                <Heart className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {overview?.total_likes || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total Likes</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-purple-500">
                <Share2 className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {overview?.total_shares || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total Shares</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-green-500">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {overview?.total_comments || 0}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Comments</p>
          </div>
        </div>

        {/* Top Performing Posts */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Top Performing Posts</h3>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="views">Sort by Views</option>
                <option value="likes">Sort by Likes</option>
                <option value="shares">Sort by Shares</option>
                <option value="comments">Sort by Comments</option>
              </select>
            </div>
          </div>
          
          {topPosts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Likes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shares
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Comments
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {topPosts.map((post, index) => (
                    <tr key={post.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                          <span className="text-sm font-medium text-gray-900">{post.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{post.views.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{post.likes.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{post.shares.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{post.comments.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No analytics data available for the selected period</p>
            </div>
          )}
        </div>

        {/* Engagement Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Engagement Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Views', value: overview?.total_views || 0 },
              { name: 'Likes', value: overview?.total_likes || 0 },
              { name: 'Shares', value: overview?.total_shares || 0 },
              { name: 'Comments', value: overview?.total_comments || 0 }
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
    </AdminLayout>
  );
}
