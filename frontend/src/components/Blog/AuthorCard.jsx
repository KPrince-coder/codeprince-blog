import { Twitter, Github, Linkedin } from 'lucide-react';

export default function AuthorCard({ name, bio, avatarUrl, socialLinks }) {
  return (
    <div className="bg-gray-50 p-6 rounded-lg border border-gray-100 flex flex-col sm:flex-row items-center sm:items-start gap-6">
      <img 
        src={avatarUrl} 
        alt={name} 
        className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md"
      />
      <div className="text-center sm:text-left">
        <h3 className="text-lg font-bold text-primary mb-2">{name}</h3>
        <p className="text-gray-600 mb-4 text-sm leading-relaxed">{bio}</p>
        <div className="flex justify-center sm:justify-start gap-4">
          {socialLinks?.twitter && (
            <a href={socialLinks.twitter} className="text-gray-400 hover:text-[#1DA1F2] transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
          )}
          {socialLinks?.github && (
            <a href={socialLinks.github} className="text-gray-400 hover:text-black transition-colors">
              <Github className="w-5 h-5" />
            </a>
          )}
          {socialLinks?.linkedin && (
            <a href={socialLinks.linkedin} className="text-gray-400 hover:text-[#0A66C2] transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
