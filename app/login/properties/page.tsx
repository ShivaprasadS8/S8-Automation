
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Property } from "@/types/database";

export default function PropertiesPage() {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [properties, setProperties] = useState<Property[]>([]);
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
    let cancelled = false;

    async function loadProperties() {
      if (!workspaceId) {
        setProperties([]);
        return;
      }

      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (!error && data) {
        setProperties(data as Property[]);
      } else if (error) {
        console.error("Failed to fetch properties:", error);
      }
    }

    void loadProperties();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  async function fetchProperties() {
    if (!workspaceId) {
      setProperties([]);
      return;
    }

    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setProperties(data as Property[]);
    } else if (error) {
      console.error("Failed to fetch properties:", error);
    }
  }

  function resetForm() {
    setPropertyName("");
    setLocation("");
    setType("");
    setPrice("");
    setBedrooms("");
    setArea("");
    setStatus("Available");
    setEditingId(null);
    setIsEditing(false);
  }

  async function saveProperty() {
    if (!workspaceId) {
      alert("Workspace is not available. Please try again.");
      return;
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      alert("Please login first");
      return;
    }

    if (isEditing && editingId !== null) {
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
        .eq("id", editingId)
        .eq("workspace_id", workspaceId);

      if (error) {
        console.error("Property update failed:", error);
        alert("Failed to update property");
        return;
      }

      alert("Property Updated!");

      resetForm();
      setShowForm(false);

      await fetchProperties();
      return;
    }

    const { error } = await supabase
      .from("properties")
      .insert([
        {
          user_id: user.id,
          workspace_id: workspaceId,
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
      console.error("Property save failed:", error);
      alert("Failed to save property");
      return;
    }

    alert("Property Saved Successfully!");

    resetForm();
    setShowForm(false);

    await fetchProperties();
  }

  async function deleteProperty(id: number) {
    if (!workspaceId) {
      alert("Workspace is not available. Please try again.");
      return;
    }

    const confirmDelete = confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("properties")
      .delete()
      .eq("id", id)
      .eq("workspace_id", workspaceId);

    if (error) {
      console.error("Property deletion failed:", error);
      alert("Failed to delete property");
      return;
    }

    await fetchProperties();
  }

  return (
    <div className="min-h-screen bg-[#081120] text-white">
      <main className="p-8">

        {showForm && (
          <div className="mb-6 rounded-xl bg-white/10 p-6">

            <h2 className="mb-4 text-2xl font-bold">
              {isEditing ? "Edit Property" : "New Property"}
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
              placeholder="Property Type"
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
              placeholder="Area (sq ft)"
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
                {isEditing ? "Update Property" : "Save Property"}
              </button>

              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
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
              Manage all your properties
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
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
            <p className="text-gray-400">Total Properties</p>
            <h2 className="mt-2 text-3xl font-bold">
              {properties.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Available</p>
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
            <p className="text-gray-400">Sold</p>
            <h2 className="mt-2 text-3xl font-bold text-red-400">
              {
                properties.filter(
                  (property) => property.Status === "Sold"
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
                  <th className="p-4">Type</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>

                {properties
                  .filter((property) =>
                    property.PropertyName
                      ?.toLowerCase()
                      .includes(search.toLowerCase())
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
                        {property.Type || "-"}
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

                              setPropertyName(property.PropertyName || "");
                              setLocation(property.Location || "");
                              setType(property.Type || "");
                              setPrice(property.Price || "");
                              setBedrooms(property.Bedrooms || "");
                              setArea(property.Area || "");
                              setStatus(property.Status || "Available");

                              setShowForm(true);
                            }}
                            className="rounded bg-yellow-500 px-3 py-1 text-black hover:bg-yellow-400"
                          >
                            ✏️ Edit
                          </button>

                          <button
                            onClick={() => deleteProperty(property.id)}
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
