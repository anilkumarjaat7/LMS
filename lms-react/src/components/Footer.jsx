import { Link } from 'react-router';
import { BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <span className="font-display text-base font-bold text-slate-900">LearnFlow LMS</span>
              <p className="text-xs text-slate-500">
                Spring Boot + React Learning Management System
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <Link to="/" className="hover:text-indigo-600 transition-colors">
              Home
            </Link>
            <Link to="/signin" className="hover:text-indigo-600 transition-colors">
              Sign In
            </Link>
            <Link to="/signup" className="hover:text-indigo-600 transition-colors">
              Sign Up
            </Link>
            <Link to="/verify-email" className="hover:text-indigo-600 transition-colors">
              Verify Email
            </Link>
            <Link to="/profile" className="hover:text-indigo-600 transition-colors">
              Profile
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <p>Built with React, Tailwind CSS, Axios &amp; JWT + HttpOnly Cookie Auth.</p>
          <p>&copy; {new Date().getFullYear()} LearnFlow LMS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
