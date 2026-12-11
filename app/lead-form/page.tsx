"use client";

import { useState } from "react";

export default function LeadFormPage() {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    project: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);

    try {
      await fetch("/api/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      alert("Thank you. Our team will contact you shortly.");

      setFormData({
        name: "",
        phone: "",
        project: "",
      });
    } catch (err) {
      alert("Something went wrong.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-black flex items-center justify-center px-6">
      <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-white mb-4">
            Discover Your Dream Property
          </h1>

          <p className="text-gray-300 text-lg">
            Submit your details and our property advisor will contact you within
            minutes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full p-5 rounded-2xl bg-white/10 text-white border border-white/10 outline-none"
          />

          <input
            name="phone"
            placeholder="Mobile Number"
            value={formData.phone}
            onChange={handleChange}
            required
            className="w-full p-5 rounded-2xl bg-white/10 text-white border border-white/10 outline-none"
          />

          <select
            name="project"
            value={formData.project}
            onChange={handleChange}
            required
            className="w-full p-5 rounded-2xl bg-white/10 text-white border border-white/10 outline-none"
          >
            <option value="">Select Project Type</option>
            <option value="Luxury Villa">Luxury Villa</option>
            <option value="Premium Apartment">Premium Apartment</option>
            <option value="Farm House">Farm House</option>
            <option value="Commercial Property">Commercial Property</option>
          </select>

          <button
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-5 rounded-2xl font-bold text-lg hover:scale-105 transition-all duration-300"
          >
            {loading ? "Submitting..." : "Request Callback"}
          </button>
        </form>

        <div className="mt-8 text-center text-gray-400 text-sm">
          Trusted by property buyers for premium real estate experiences.
        </div>
      </div>
    </div>
  );
}