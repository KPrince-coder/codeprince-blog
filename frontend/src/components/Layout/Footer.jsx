export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} Antigravity Blog. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <a href="#" className="text-gray-400 hover:text-gray-500">
              Twitter
            </a>
            <a href="#" className="text-gray-400 hover:text-gray-500">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
