import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, Filter, Plus, Edit, Trash2, Eye, CheckSquare, Square,
  Clock, Check, X
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { useAuth, usePermissions } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import ConfirmDialog from '../../components/UI/ConfirmDialog';
import AlertDialog from '../../components/UI/AlertDialog';

export default function PostsManager() {
  const { user } = useAuth();
  const { canEdit, canDelete } = usePermissions();
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, published, draft
  const [sortBy, setSortBy] = useState('created_at'); // created_at, title, view_count
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [confirm, setConfirm] = useState({ show: false, title: '', message: '', onConfirm: null });
  const [alert, setAlert] = useState({ show: false, title: '', message: '', type: 'info' });

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    filterAndSortPosts();
  }, [posts, searchTerm, statusFilter, sortBy, sortOrder]);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          id,
          title,
          created_at,
          published,
          view_count,
          reading_time,
          profiles:author_id (full_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setAlert({
        show: true,
        title: 'Error',
        message: 'Failed to load posts',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPosts = () => {
    let filtered = [...posts];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(post => 
        statusFilter === 'published' ? post.published : !post.published
      );
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (sortBy === 'title') {
        return sortOrder === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });

    setFilteredPosts(filtered);
  };

  const toggleSelectPost = (postId) => {
    setSelectedPosts(prev =>
      prev.includes(postId)
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedPosts(
      selectedPosts.length === filteredPosts.length
        ? []
        : filteredPosts.map(p => p.id)
    );
  };

  const handleBulkDelete = () => {
    setConfirm({
      show: true,
      title: 'Delete Posts',
      message: `Are you sure you want to delete ${selectedPosts.length} post(s)? This cannot be undone.`,
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('posts')
            .delete()
            .in('id', selectedPosts);

          if (error) throw error;

          setAlert({
            show: true,
            title: 'Success',
            message: `${selectedPosts.length} post(s) deleted successfully`,
            type: 'success'
          });

          setSelectedPosts([]);
          fetchPosts();
        } catch (error) {
          console.error('Bulk delete error:', error);
          setAlert({
            show: true,
            title: 'Error',
            message: 'Failed to delete posts',
            type: 'error'
          });
        }
        setConfirm({ ...confirm, show: false });
      }
    });
  };

  const handleBulkPublish = async (publish) => {
    try {
      const { error } = await supabase
        .from('posts')
        .update({ published: publish })
        .in('id', selectedPosts);

      if (error) throw error;

      setAlert({
        show: true,
        title: 'Success',
        message: `${selectedPosts.length} post(s) ${publish ? 'published' : 'unpublished'}`,
        type: 'success'
      });

      setSelectedPosts([]);
      fetchPosts();
    } catch (error) {
      console.error('Bulk publish error:', error);
      setAlert({
        show: true,
        title: 'Error',
        message: 'Failed to update posts',
        type: 'error'
      });
    }
  };

  const handleDeletePost = (postId, postTitle) => {
    setConfirm({
      show: true,
      title: 'Delete Post',
      message: `Are you sure you want to delete "${postTitle}"?`,
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('posts')
            .delete()
            .eq('id', postId);

          if (error) throw error;

          setAlert({
            show: true,
            title: 'Success',
            message: 'Post deleted successfully',
            type: 'success'
          });

          fetchPosts();
        } catch (error) {
          console.error('Delete error:', error);
          setAlert({
            show: true,
            title: 'Error',
            message: 'Failed to delete post',
            type: 'error'
          });
        }
        setConfirm({ ...confirm, show: false });
      }
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading posts...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Posts Manager</h2>
            <p className="text-gray-600 text-sm mt-1">Manage all blog posts</p>
          </div>
          <Link
            to="/admin/posts/new"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Post
          </Link>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Posts</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="created_at">Date Created</option>
              <option value="title">Title</option>
              <option value="view_count">Views</option>
            </select>

            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>

          {/* Bulk Actions */}
          {selectedPosts.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">
                {selectedPosts.length} selected
              </span>
              <button
                onClick={() => handleBulkPublish(true)}
                className="text-sm px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
              >
                Publish
              </button>
              <button
                onClick={() => handleBulkPublish(false)}
                className="text-sm px-3 py-1 bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200 transition-colors"
              >
                Unpublish
              </button>
              {canDelete && (
                <button
                  onClick={handleBulkDelete}
                  className="text-sm px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        {/* Posts Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left">
                  <button onClick={toggleSelectAll}>
                    {selectedPosts.length === filteredPosts.length && filteredPosts.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-primary" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Views</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPosts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <button onClick={() => toggleSelectPost(post.id)}>
                      {selectedPosts.includes(post.id) ? (
                        <CheckSquare className="w-5 h-5 text-primary" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{post.title}</p>
                      {post.reading_time && (
                        <p className="text-xs text-gray-500 mt-1">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {post.reading_time} min read
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {post.profiles?.full_name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      post.published
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {post.published ? (
                        <><Check className="w-3 h-3 mr-1" /> Published</>
                      ) : (
                        <><Clock className="w-3 h-3 mr-1" /> Draft</>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <Eye className="w-4 h-4 inline mr-1" />
                    {post.view_count || 0}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(post.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/post/${post.id}`}
                        className="p-1 text-gray-600 hover:text-primary transition-colors"
                        title="View"
                      >
                        <Eye className="w-5 h-5" />
                      </Link>
                      {canEdit && (
                        <Link
                          to={`/admin/posts/edit/${post.id}`}
                          className="p-1 text-gray-600 hover:text-primary transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-5 h-5" />
                        </Link>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => handleDeletePost(post.id, post.title)}
                          className="p-1 text-gray-600 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPosts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p>No posts found</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirm.show}
        onClose={() => setConfirm({ ...confirm, show: false })}
        onConfirm={confirm.onConfirm}
        title={confirm.title}
        message={confirm.message}
        type="warning"
      />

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
