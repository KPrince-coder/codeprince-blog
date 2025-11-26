import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, Users, Eye, TrendingUp, Plus, Edit, Clock,
  BarChart3, Award
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import Spinner from '../../components/UI/Spinner';
import { useAuth, usePermissions } from '../../hooks/useAuth';
import { dashboardApi } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';

/**
 * Dashboard page component
 * Displays overview statistics and recent activity for admin users
 */
export default function Dashboard() {
  const { profile } = useAuth();
  const { canManageUsers, canViewAnalytics } = usePermissions();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  /**
   * Fetch dashboard statistics and recent posts from API
   */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Only fetch stats if user has analytics permission
      if (canViewAnalytics) {
        try {
          const statsData = await dashboardApi.getStats();
          setStats(statsData);
        } catch (statsError) {
          console.error('Error fetching stats:', statsError);
          // Don't show error for permission issues
          if (!statsError.message?.includes('administrators and editors')) {
            toast.error('Failed to load dashboard statistics');
          }
        }
      }

      // Fetch recent posts from backend
      const postsData = await dashboardApi.getRecentPosts(5);
      setRecentPosts(postsData || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
            <TrendingUp className="w-4 h-4" />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      <p className="text-sm text-gray-600 mt-1">{title}</p>
    </div>
  );

  const QuickAction = ({ title, description, icon: Icon, to, color }) => (
    <Link
      to={to}
      className="bg-white p-4 rounded-lg border border-gray-200 hover:border-primary hover:shadow-md transition-all group"
    >
      <div className="flex items-start gap-4">
        <div className={`p-2 rounded-lg ${color} group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
            {title}
          </h4>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
      </div>
    </Link>
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" text="Loading dashboard..." />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary to-accent rounded-xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                Welcome back, {profile?.full_name || 'Admin'}!
              </h2>
              <p className="text-gray-100">
                Here's what's happening with your blog today.
              </p>
            </div>
            <div className="hidden md:block">
              <Award className="w-24 h-24 opacity-20" />
            </div>
          </div>
        </div>

        {/* Stats Grid - Only show if user has analytics permission */}
        {canViewAnalytics && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Posts"
              value={stats?.total_posts || 0}
              icon={FileText}
              color="bg-blue-500"
              trend={stats?.posts_this_month ? `+${stats.posts_this_month} this month` : null}
            />
            <StatCard
              title="Published"
              value={stats?.published_posts || 0}
              icon={TrendingUp}
              color="bg-green-500"
            />
            <StatCard
              title="Total Views"
              value={stats?.total_views?.toLocaleString() || 0}
              icon={Eye}
              color="bg-purple-500"
            />
            <StatCard
              title="Total Users"
              value={stats?.total_users || 0}
              icon={Users}
              color="bg-orange-500"
              trend={stats?.users_this_month ? `+${stats.users_this_month} this month` : null}
            />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <QuickAction
                title="Create New Post"
                description="Start writing a new blog post"
                icon={Plus}
                to="/admin/posts/new"
                color="bg-primary"
              />
              <QuickAction
                title="Manage Posts"
                description="View and edit all posts"
                icon={Edit}
                to="/admin/posts"
                color="bg-accent"
              />
              {canManageUsers && (
                <QuickAction
                  title="Manage Users"
                  description="View and manage user roles"
                  icon={Users}
                  to="/admin/users"
                  color="bg-green-500"
                />
              )}
              {canViewAnalytics && (
                <QuickAction
                  title="View Analytics"
                  description="Check your blog performance"
                  icon={BarChart3}
                  to="/admin/analytics"
                  color="bg-purple-500"
                />
              )}
            </div>
          </div>

          {/* Recent Posts */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Recent Posts</h3>
              <Link to="/admin/posts" className="text-sm text-accent hover:underline font-medium">
                View all →
              </Link>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {recentPosts.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Author
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentPosts.map((post) => (
                      <tr key={post.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <Link 
                            to={`/admin/posts/edit/${post.id}`}
                            className="text-sm font-medium text-gray-900 hover:text-primary"
                          >
                            {post.title}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {post.author_name || 'Unknown'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            post.status === 'published'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {post.status === 'published' ? (
                              <>
                                <TrendingUp className="w-3 h-3" />
                                Published
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" />
                                Draft
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(post.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No posts yet. Create your first post!</p>
                  <Link 
                    to="/admin/posts/new"
                    className="inline-block mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                  >
                    Create Post
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
