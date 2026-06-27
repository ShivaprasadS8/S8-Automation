"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function PropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [propertyName, setPropertyName] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [area, setArea] = useState("");
  const [status, setStatus] = useState("Available");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    const { data, error } = await supabase
      .from("properties")
      .select("*");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (!error && data) {
      setProperties(data);
    }
  }

  async function saveProperty() {

    if (isEditing && editingId) {

      const { error } = await supabase
        .from("properties")
        .update({
          PropertyName: propertyName,
          Location: location,
          Type: type,
          Price: price,
          Bedrooms: bedrooms,
          Area: area,
          Status: status,
        })
        .eq("id", editingId);

      if (error) {
        alert("Failed to update property");
        return;
      }

      alert("Property Updated!");

      setEditingId(null);
      setIsEditing(false);

      setPropertyName("");
      setLocation("");
      setType("");
      setPrice("");
      setBedrooms("");
      setArea("");
      setStatus("Available");

      setShowForm(false);

      fetchProperties();

      return;
    }

    const { error } = await supabase
      .from("properties")
      .insert([
        {
          PropertyName: propertyName,
          Location: location,
          Type: type,
          Price: price,
          Bedrooms: bedrooms,
          Area: area,
          Status: status,
        },
      ]);

    if (error) {
      alert("Failed to save property");
      console.log(error);
      return;
    }

    alert("Property Saved Successfully!");

    setPropertyName("");
    setLocation("");
    setType("");
    setPrice("");
    setBedrooms("");
    setArea("");
    setStatus("Available");

    setShowForm(false);

    fetchProperties();
  }

  async function deleteProperty(id: number) {

    const confirmDelete = confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("properties")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Failed to delete property");
      return;
    }

    fetchProperties();
  }
  return (
    <div className="min-h-screen bg-[#081120] text-white">
  
      <main className="p-8">

        {showForm && (
          <div className="mb-6 rounded-xl bg-white/10 p-6">

            <h2 className="mb-4 text-2xl font-bold">
              New Property
            </h2>

            <input
              value={propertyName}
              onChange={(e) => setPropertyName(e.target.value)}
              placeholder="Property Name"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={type}
              onChange={(e) => setType(e.target.value)}
              placeholder="Type"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              placeholder="Bedrooms"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Area"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mb-4 w-full rounded-lg bg-white/10 p-3"
            >
              <option value="Available">Available</option>
              <option value="Sold">Sold</option>
            </select>

            <div className="flex gap-3">

              <button
                onClick={saveProperty}
                className="rounded-lg bg-green-600 px-4 py-2"
              >
                Save Property
              </button>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-red-600 px-4 py-2"
              >
                Close
              </button>

            </div>

          </div>
        )}

        <div className="flex items-center justify-between">

          <div>
            <h1 className="text-4xl font-bold">
              Properties CRM
            </h1>

            <p className="mt-2 text-gray-400">
              Manage your real estate inventory
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold"
          >
            + Add Property
          </button>

        </div>

        <div className="mt-6 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Properties..."
            className="w-full rounded-xl bg-white/10 p-3"
          />
        </div>

        <div className="mb-6 flex gap-3">

          <button
            onClick={() => setStatusFilter("All")}
            className="rounded-lg bg-blue-600 px-4 py-2"
          >
            All
          </button>

          <button
            onClick={() => setStatusFilter("Available")}
            className="rounded-lg bg-green-600 px-4 py-2"
          >
            Available
          </button>

          <button
            onClick={() => setStatusFilter("Sold")}
            className="rounded-lg bg-red-600 px-4 py-2"
          >
            Sold
          </button>

        </div>

        <div className="grid gap-6 md:grid-cols-3">

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">
              Total Properties
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {properties.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">
              Available
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-400">
              {
                properties.filter(
                  (property) =>
                    (property.Status || "Available") === "Available"
                ).length
              }
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">
              Sold
            </p>

            <h2 className="mt-2 text-3xl font-bold text-red-400">
              {
                properties.filter(
                  (property) =>
                    property.Status === "Sold"
                ).length
              }
            </h2>
          </div>

        </div>
        <div className="mt-8 rounded-2xl bg-white/10 p-6">

<h2 className="mb-6 text-2xl font-bold">
  Properties List
</h2>

<div className="overflow-x-auto">

  <table className="w-full text-left">

    <thead>
      <tr className="border-b border-white/10">
        <th className="p-4">Property</th>
        <th className="p-4">Location</th>
        <th className="p-4">Price</th>
        <th className="p-4">Status</th>
        <th className="p-4">Actions</th>
      </tr>
    </thead>

    <tbody>

      {properties
        .filter((property) =>
          property.PropertyName?.toLowerCase().includes(
            search.toLowerCase()
          )
        )
        .filter((property) =>
          statusFilter === "All"
            ? true
            : (property.Status || "Available") === statusFilter
        )
        .map((property) => (

          <tr
            key={property.id}
            className="border-b border-white/10"
          >

            <td className="p-4">
              {property.PropertyName}
            </td>

            <td className="p-4">
              {property.Location || "-"}
            </td>

            <td className="p-4">
              {property.Price || "-"}
            </td>

            <td className="p-4">
              {property.Status || "Available"}
            </td>

            <td className="p-4">

              <div className="flex gap-2">

                <button
                  onClick={() => {

                    setIsEditing(true);
                    setEditingId(property.id);

                    setPropertyName(
                      property.PropertyName || ""
                    );

                    setLocation(
                      property.Location || ""
                    );

                    setType(
                      property.Type || ""
                    );

                    setPrice(
                      property.Price || ""
                    );

                    setBedrooms(
                      property.Bedrooms || ""
                    );

                    setArea(
                      property.Area || ""
                    );

                    setStatus(
                      property.Status || "Available"
                    );

                    setShowForm(true);

                  }}
                  className="rounded bg-yellow-500 px-3 py-1 text-black hover:bg-yellow-400"
                >
                  ✏️ Edit
                </button>

                <button
                  onClick={() =>
                    deleteProperty(property.id)
                  }
                  className="rounded bg-red-600 px-3 py-1 hover:bg-red-500"
                >
                  🗑 Delete
                </button>

              </div>

            </td>

          </tr>

        ))}

    </tbody>

  </table>

</div>

</div>

</main>

</div>
);
}