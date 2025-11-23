import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import PostView from './pages/PostView';
import Editor from './pages/Admin/Editor';

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <h1 className="text-4xl font-serif font-bold text-primary mb-4">Welcome to the Future of Blogging</h1>
              <p className="text-lg text-gray-600">AI-powered content creation and consumption.</p>
            </div>
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/post/:id" element={<PostView />} />
          <Route path="/editor" element={<Editor />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App
