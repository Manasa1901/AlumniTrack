"use client";

import { registerUser } from "../../actions/auth/register-action";
import { useState } from "react";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

export default function RegisterPage() {
  const [role, setRole] = useState("");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 py-10">
      <div className="w-full max-w-md px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
            <p className="text-slate-600 mt-2 text-sm">Join AlumniTrack today</p>
          </div>

          <form action={registerUser} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
              <input type="text" name="name" placeholder="John Doe" className={inputClass} required />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input type="email" name="email" placeholder="you@example.com" className={inputClass} required />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input type="password" name="password" placeholder="••••••••" className={inputClass} required />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Role</label>
              <select
                name="role"
                className={inputClass}
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="">Select your role</option>
                <option value="STUDENT">Student</option>
                <option value="ALUMNI">Alumni</option>
                <option value="OFFICER">Placement Officer</option>
              </select>
            </div>

            {role === "STUDENT" && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Department</label>
                  <input type="text" name="department" placeholder="e.g. Computer Science" className={inputClass} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Year</label>
                  <input type="number" name="year" placeholder="e.g. 3" className={inputClass} min={1} max={5} required />
                </div>
              </>
            )}

            {role === "ALUMNI" && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Current Company</label>
                  <input type="text" name="company" placeholder="e.g. Google" className={inputClass} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Job Role</label>
                  <input type="text" name="jobRole" placeholder="e.g. Software Engineer" className={inputClass} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Years of Experience</label>
                  <input type="number" name="experience" placeholder="e.g. 3" className={inputClass} min={0} required />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-white font-semibold hover:bg-blue-700 transition mt-2"
            >
              Create Account
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            Already have an account?{" "}
            <a href="/login" className="text-blue-600 font-semibold hover:underline">
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
